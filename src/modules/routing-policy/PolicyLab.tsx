import { useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { LessonTrace } from './LessonTrace'
import type { LessonStep } from './LessonTrace'
import { advertisedPrefixes, clientIp, directions, lookupExample, redistribute } from './policy'
import type { Advertisement, Direction, PolicyMode } from './policy'

export function PolicyLab({ language }: { language: Language }) {
  const [direction, setDirection] = useState<Direction>('OSPF → EIGRP')
  const [mode, setMode] = useState<PolicyMode>('selective')
  const [route, setRoute] = useState<Advertisement>(advertisedPrefixes[0])
  const [guard, setGuard] = useState(true)
  const th = language === 'th'
  const [from, to] = direction.split(' → ') as [string, string]
  const result = redistribute(direction, mode, route, guard)
  const acceptedLabel = th ? 'อนุญาต' : 'Permitted'
  const deniedLabel = th ? 'ถูกกรอง' : 'Filtered'
  const routeType = to === 'OSPF' ? 'O E2' : to === 'EIGRP' ? 'D EX' : 'B'
  const formatResult = (item: Advertisement, policy: PolicyMode) => {
    const evaluated = redistribute(direction, policy, item, guard)
    if (!evaluated.accepted) return deniedLabel
    return [routeType, evaluated.attributes?.metric, evaluated.attributes?.tag && 'Tag ' + evaluated.attributes.tag,
      evaluated.attributes?.origin && 'Origin ' + evaluated.attributes.origin].filter(Boolean).join(' · ')
  }
  const rule = result.checks[0]?.rule
  const ruleDescription = rule?.action === 'deny' ? 'route-map EXPORT deny 10'
    : 'route-map EXPORT permit 10' + (mode === 'selective' ? ' · match ip address prefix-list EXPORT-PREFIX' : '')
  const learning: LessonStep[] = [
    { title: th ? 'Route ที่ Boundary Router เรียนรู้' : 'Find the source route at the boundary',
      body: <p>{route.prefix} · {from}. {th ? 'Boundary Router มี Route นี้ใน Routing Table ฝั่งต้นทาง' : 'The boundary router has this source route installed.'}</p>, path: [from, 'Border'] },
    { title: th ? 'ตรวจ Prefix-list' : 'Evaluate the prefix list',
      body: <p>{mode === 'selective' ? 'ip prefix-list EXPORT-PREFIX permit 203.0.113.0/25 · ' +
        (result.checks[0]?.matched ? 'Match' : 'No match') : th ? 'Sequence นี้ใช้กับทุก Prefix' : 'This sequence applies to every prefix.'}</p> },
    { title: th ? 'ตัดสินด้วย Route-map' : 'Apply the route map',
      body: <p>{ruleDescription}. {result.accepted ? acceptedLabel : result.rule ? 'Explicit deny' : 'Implicit deny'}</p> },
    { title: th ? 'ส่งต่อและตรวจ Route ฝั่งปลายทาง' : 'Export and inspect the destination route',
      body: <p>{route.prefix} · {formatResult(route, mode)}. {result.accepted && direction === 'OSPF → EIGRP'
        ? th ? 'ค่า Seed Metric เรียงเป็น Bandwidth, Delay, Reliability, Load และ MTU' : 'Seed metric fields are bandwidth, delay, reliability, load and MTU.'
        : ''}</p>, path: result.accepted ? ['Border', to] : ['Border'] },
  ]
  if (result.returned) {
    learning.push({
      title: th ? 'ตรวจ Route Tag ที่ Boundary อีกจุด' : 'Check the return tag at a second boundary',
      body: <p>{!result.returned.accepted
        ? th ? 'Sequence 5 ตรงกับ Tag 100 จึง Deny การส่ง Route กลับเข้า OSPF' : 'Sequence 5 matches tag 100 and blocks the route from re-entering OSPF.'
        : th ? 'Sequence 20 อนุญาต Route กลับเข้า OSPF เกิดความเสี่ยง Route Feedback หาก Route นี้ถูกเลือก' : 'Sequence 20 allows the tagged route to be exported back into OSPF, creating a risk of route feedback if selected.'}</p>,
      path: result.returned.accepted ? ['EIGRP', 'Border 2', 'OSPF'] : ['EIGRP', 'Border 2'],
    })
  }
  const client = to + ' Client'
  const packet: LessonStep[] = result.accepted ? [
    { title: th ? 'Client Router หา Route ปลายทาง' : 'Look up the destination', body: <p>{route.ip} → {route.prefix} · {routeType}</p>, path: [client] },
    { title: th ? 'ส่งต่อข้าม Boundary' : 'Forward across the boundary', body: <p>{th ? 'Boundary ใช้ Route ฝั่งต้นทางส่งต่อ' : 'The boundary forwards using its installed source route.'}</p>, path: [client, 'Border'] },
    { title: th ? 'ถึงปลายทาง' : 'Reach the destination', body: <p>{route.ip}</p>, path: [client, 'Border', route.ip] },
  ] : [{ title: th ? 'ไม่มี Route ไปปลายทาง' : 'Drop at the receiving side', body: <p>{route.ip} · {deniedLabel}</p>, path: [client] }]

  return <>
    <div className="panel routing-toolbar">
      <label>{th ? 'ทิศทาง Redistribution' : 'Redistribution direction'}
        <select value={direction} onChange={event => {
          const selected = directions.find(item => item === event.target.value)
          if (selected) setDirection(selected)
        }}>{directions.map(item => <option key={item}>{item}</option>)}</select>
      </label>
      <label>Route-map
        <select value={mode} onChange={event => setMode(event.target.value as PolicyMode)}>
          <option value="selective">{th ? 'อนุญาตเฉพาะ Prefix แรก' : 'Permit first prefix only'}</option>
          <option value="all">{th ? 'อนุญาตทั้งสอง Prefix' : 'Permit both prefixes'}</option>
          <option value="deny">{th ? 'บล็อกทั้งสอง Prefix' : 'Deny both prefixes'}</option>
        </select>
      </label>
      <label>{th ? 'Prefix ที่จะไล่' : 'Prefix to trace'}
        <select value={route.prefix} onChange={event => {
          const selected = advertisedPrefixes.find(item => item.prefix === event.target.value)
          if (selected) setRoute(selected)
        }}>{advertisedPrefixes.map(item => <option key={item.prefix}>{item.prefix}</option>)}</select>
      </label>
      {direction === 'OSPF → EIGRP' && <label><input type="checkbox" checked={guard} onChange={event => setGuard(event.target.checked)} />
        {th ? 'บล็อก Tag 100 ที่ Boundary ที่สอง' : 'Block tag 100 at the second boundary'}
      </label>}
    </div>
    <div className="routing-grid">
      <section className="panel routing-table">
        <h2>{th ? 'เทียบ Route ก่อน / หลังกรอง' : 'Compare routes before / after filtering'}</h2>
        <p>{from} → Border → {to}</p>
        <table><thead><tr><th scope="col">Prefix</th><th scope="col">{th ? 'ก่อนกรอง' : 'Before · Permit both'}</th><th scope="col">{th ? 'หลังกำหนด Policy' : 'After · Current policy'}</th></tr></thead>
          <tbody>{advertisedPrefixes.map(item => <tr key={item.prefix} className={item === route ? 'routing-table-active' : undefined}>
            <th scope="row">{item.prefix}</th><td>{formatResult(item, 'all')}</td><td>{formatResult(item, mode)}</td>
          </tr>)}</tbody>
        </table>
      </section>
      <div><LessonTrace key={[direction, mode, route.prefix, guard].join(':')} language={language} learning={learning} packet={packet} /></div>
    </div>
    <p className="workspace-note">{th ? 'จำลองเฉพาะ Prefix ตัวอย่างที่ติดตั้งฝั่งต้นทาง BGP → OSPF ใช้ Route ที่เรียนจาก eBGP ส่วน OSPF → BGP ใช้ Route ภายใน OSPF' : 'The sample source routes are installed and eligible. BGP → OSPF uses eBGP-learned routes, and OSPF → BGP uses OSPF internal routes.'}</p>
  </>
}

export function LookupLab({ language }: { language: Language }) {
  const [destination, setDestination] = useState<string>(advertisedPrefixes[0].ip)
  const [hasReturn, setHasReturn] = useState(true)
  const th = language === 'th'
  const { forward, reverse } = lookupExample(destination, hasReturn)
  const best = forward[0]!
  const reply = reverse[0]
  const learning: LessonStep[] = [
    { title: 'Longest Prefix Match', body: <p>{destination} → {forward.map(route => route.prefix).join(' > ')}.
      {' '}{th ? 'เลือก Prefix ยาวที่สุดที่ตรงกับ IP ปลายทาง' : 'Choose the most specific matching installed prefix.'}</p> },
    { title: th ? 'ดู Next Hop จาก Route ที่ตรงที่สุด' : 'Resolve the selected next hop',
      body: <p>{best.prefix} → {best.nextHop}. {th ? 'AD ใช้เทียบแหล่งที่มาของ Route สำหรับ Prefix เดียวกัน ส่วนขั้นส่งต่อใช้ Longest Prefix Match' : 'Administrative distance compares route sources for the same prefix. Forwarding uses the longest matching installed prefix.'}</p> },
    { title: th ? 'ตรวจ Route ขากลับ' : 'Check the return route', body: <p>{clientIp} · {reply?.prefix ?? (th ? 'ไม่มี Route ขากลับ' : 'No return route')}</p> },
  ]
  const packet: LessonStep[] = [
    { title: th ? 'ส่ง Packet ขาไป' : 'Forward the request', body: <p>{best.prefix} · {best.nextHop}</p>, path: [clientIp, 'R1', best.nextHop] },
    { title: th ? 'คำขอถึงปลายทาง' : 'The request reaches its destination', body: <p>{destination}</p>, path: [clientIp, 'R1', best.nextHop, destination] },
    { title: reply ? th ? 'คำตอบกลับถึงต้นทาง' : 'The reply reaches the client' : th ? 'คำตอบถูกทิ้งที่ R4' : 'Drop the reply at R4',
      body: <p>{reply ? reply.prefix + ' → ' + reply.nextHop : (th ? 'R4 ไม่มี Route ไปยัง ' : 'R4 has no route to ') + clientIp}</p>,
      path: reply ? [destination, 'R4', reply.nextHop, clientIp] : [destination, 'R4'] },
  ]
  return <>
    <div className="panel routing-toolbar">
      <label>{th ? 'IP ปลายทาง' : 'Destination IP'}
        <select value={destination} onChange={event => setDestination(event.target.value)}>
          {advertisedPrefixes.map(item => <option key={item.ip}>{item.ip}</option>)}
          <option>198.51.100.10</option>
        </select>
      </label>
      <label><input type="checkbox" checked={hasReturn} onChange={event => setHasReturn(event.target.checked)} />
        {th ? 'ติดตั้ง Route ขากลับที่ R4' : 'Install the return route at R4'}
      </label>
    </div>
    <div className="routing-grid">
      <section className="panel routing-table">
        <h2>{th ? 'Route ขาไปที่ตรงกับ IP' : 'Matching forward routes'}</h2>
        <table><thead><tr><th scope="col">Prefix</th><th scope="col">Next Hop</th><th scope="col">AD</th></tr></thead>
          <tbody>{forward.map((route, index) => <tr key={route.prefix} className={index === 0 ? 'routing-table-active' : undefined}>
            <th scope="row">{route.prefix}</th><td>{route.nextHop}</td><td>{route.distance}</td>
          </tr>)}</tbody>
        </table>
        <p className="policy-margin">{th ? 'ขาไป' : 'Forward'} · {th ? 'ถึงปลายทาง' : 'Delivered'}</p>
        <p>{th ? 'ขากลับ' : 'Return'} · {reply ? th ? 'ถึงต้นทาง' : 'Delivered' : th ? 'Packet ถูกทิ้งที่ R4' : 'Dropped at R4'}</p>
      </section>
      <div><LessonTrace key={destination + ':' + hasReturn} language={language} learning={learning} packet={packet} /></div>
    </div>
  </>
}
