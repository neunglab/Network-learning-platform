import type { FailureCase, FailureLabDefinition, LocalizedText } from '../../../core/simulation/failure'
import type { FlowTransmission } from '../../../core/simulation/scenario'
import { failureDiagram } from './failure-layout'
import { createUccePractice } from './diagnostic-practice'
import { failureTimelines } from './failure-timelines'

const text = (en: string, th: string): LocalizedText => ({ en, th })
const traffic = (routeId: string, direction?: FlowTransmission['direction']): FlowTransmission => ({
  routeId, label: routeId, direction,
})
const check = (id: string, label: LocalizedText, finding: LocalizedText): FailureCase['checks'][number] => ({ id, label, finding })
const referenceId = 'availability'
const reporting = [traffic('logger-hds-a'), traffic('hds-a-cuic-a', 'both')]
const continues = (detail: LocalizedText): FailureCase['impacts'] => ({
  incoming: { status: 'continues', detail },
  ivr: { status: 'continues', detail },
  connected: { status: 'continues', detail },
})

const agentCtiBackup = [traffic('agent-pg-b-cucm', 'both'), traffic('finesse-cti-b', 'both')]
const agentPg: FailureCase = {
  timeline: failureTimelines['agent-pg-a'],
  id: 'agent-pg-a', title: 'Agent PG-A Down', downNode: 'agent-pg-a', referenceId,
  symptom: text('An agent can still talk to the caller, but desktop call controls temporarily stop responding.', 'Agent ยังสนทนากับผู้โทรได้ แต่ปุ่มควบคุมสายบน Desktop ใช้งานไม่ได้ชั่วคราว'),
  assumption: text('Only the active Agent PG service on Side A fails. Side B, Unified CM and the phone remain reachable. The diagram shows the CTI path after takeover.', 'จำลองเฉพาะบริการ Agent PG ฝั่ง A ที่กำลัง Active ฝั่ง B, Unified CM และโทรศัพท์ยังเข้าถึงได้ เส้น CTI แสดงหลัง B รับงานแล้ว'),
  normalRoutes: [traffic('agent-pg-a-cucm', 'both'), traffic('finesse-cti-a', 'both')],
  impacts: {
    incoming: { status: 'failover', addRoutes: agentCtiBackup, detail: text('Agent PG-B takes over CTI registration. New calls can continue when agent state and controls recover.', 'Agent PG-B รับงาน CTI Registration ต่อ สายใหม่เดินต่อได้เมื่อสถานะ Agent และระบบควบคุมสายกลับมาพร้อม') },
    ivr: { status: 'failover', addRoutes: agentCtiBackup, detail: text('Established IVR audio can continue. The transfer to an agent depends on the recovered CTI and agent state.', 'เสียง IVR ที่เริ่มแล้วเดินต่อได้ การส่งสายไป Agent ขึ้นอยู่กับการกู้คืน CTI และสถานะ Agent') },
    connected: { status: 'failover', addRoutes: agentCtiBackup, detail: text('The established RTP path stays on the gateway and agent phone. Desktop controls such as transfer can be temporarily unavailable.', 'RTP ของสายที่รับแล้วคงอยู่ระหว่าง Gateway กับโทรศัพท์ Agent ส่วนปุ่ม เช่น Transfer อาจใช้ไม่ได้ชั่วคราว') },
  },
  checks: [
    check('media', text('Compare phone audio with desktop controls', 'เทียบเสียงบนโทรศัพท์กับปุ่มบน Desktop'), text('Two-way audio continues. Finesse shows a temporary loss of call control.', 'เสียงยังคุยกันได้สองทาง ขณะที่ Finesse แจ้งว่าควบคุมสายไม่ได้ชั่วคราว')),
    check('cm', text('Check phone registration in Unified CM', 'ตรวจ Phone Registration ใน Unified CM'), text('The agent phone remains registered to Unified CM.', 'โทรศัพท์ Agent ยัง Register กับ Unified CM')),
    check('pg', text('Check Agent PG and CTI on both sides', 'ตรวจ Agent PG และ CTI ทั้งสองฝั่ง'), text('The active CTI path on Side A dropped. The standby Agent PG on Side B registered and took over.', 'เส้นทาง CTI ฝั่ง A ที่ Active หลุด และ Agent PG ฝั่ง B Register แล้วรับงานต่อ')),
  ],
}

const vruPg: FailureCase = {
  timeline: failureTimelines['vru-pg-a'],
  id: 'vru-pg-a', title: 'VRU PG-A Down', downNode: 'pg', referenceId,
  symptom: text('A caller in IVR suddenly gets different treatment. New calls recover after a short interruption in the exercise.', 'ผู้โทรที่อยู่ใน IVR ถูกเปลี่ยนไปใช้การจัดการสายอีกแบบ ส่วนสายใหม่ในแบบฝึกกลับมาได้หลังสะดุดช่วงหนึ่ง'),
  assumption: text('Only the active VRU PG on Side A fails. The peer can reconnect to CVP. In-progress IVR behavior depends on the gateway’s configured Survivability destination.', 'จำลองเฉพาะ VRU PG ฝั่ง A ที่ Active ฝั่ง B ยังเชื่อม CVP ได้ พฤติกรรมสายที่อยู่ใน IVR ขึ้นอยู่กับปลายทาง Survivability ที่ตั้งไว้บน Gateway'),
  impacts: {
    incoming: { status: 'failover', addRoutes: [traffic('cvp-vru-b', 'both'), traffic('vru-b-router-a', 'both')], detail: text('After VRU PG-B connects to CVP, new routing requests can use the surviving PG path.', 'เมื่อ VRU PG-B เชื่อมกับ CVP แล้ว Route Request ของสายใหม่ไปทาง PG ฝั่ง B ได้') },
    ivr: { status: 'conditional', uncertainRoutes: ['ingress-ivr'], detail: text('Gateway Survivability can redirect an IVR or queued caller to a configured backup CVP or SIP destination. The original IVR media leg is marked conditional because the alternate endpoint varies by configuration.', 'Gateway Survivability สามารถส่งสายที่อยู่ใน IVR หรือคิวไปยัง CVP สำรองหรือ SIP Destination ที่ตั้งค่าไว้ เส้นเสียง IVR เดิมแสดงเป็นผลแบบมีเงื่อนไข เพราะปลายทางสำรองขึ้นอยู่กับการตั้งค่า') },
    connected: { status: 'continues', detail: text('The selected call has already reached an agent. Its existing RTP path is independent of the VRU PG in this example.', 'สายตัวอย่างถึง Agent แล้ว เส้น RTP ที่ใช้อยู่ระหว่าง Gateway กับโทรศัพท์ Agent ยังเดินต่อได้') },
  },
  checks: [
    check('gateway', text('Trace the inbound SIP leg at ingress and CVP', 'ไล่ SIP Leg จาก Ingress ไป CVP'), text('The inbound SIP leg reached CVP. The symptom started after IVR treatment began.', 'SIP Leg ของสายเข้าไปถึง CVP อาการเริ่มหลังเข้าขั้น IVR')),
    check('vru', text('Check CVP’s VRU PG connection on both sides', 'ตรวจการเชื่อมต่อ CVP กับ VRU PG ทั้งสองฝั่ง'), text('CVP lost its VRU PG connection on Side A. The redundant VRU PG on Side B connected after takeover.', 'CVP เสียการเชื่อมต่อกับ VRU PG ฝั่ง A แล้ว VRU PG ฝั่ง B เชื่อมขึ้นหลังรับงาน')),
    check('survivability', text('Look for the configured Survivability destination', 'ตรวจปลายทาง Gateway Survivability'), text('The exercise gateway has a backup destination. The original IVR session and the fallback destination need separate verification.', 'Gateway ในแบบฝึกมีปลายทางสำรอง ให้ตรวจ IVR Session เดิมและปลายทางสำรองแยกกัน')),
  ],
}

const router: FailureCase = {
  timeline: failureTimelines['router-a'],
  id: 'router-a', title: 'Router-A Down', downNode: 'router', referenceId,
  symptom: text('New routing decisions briefly wait. Calls already at an agent continue to carry audio.', 'การตัดสินใจ Routing ของสายใหม่ช้าชั่วคราว ส่วนสายที่ Agent รับแล้วคุยได้ตามปกติ'),
  assumption: text('Only the Router-A process fails. Router-B is synchronized and has the required PG connectivity. Logger-A and the Rogger VM are separate fault targets outside this exercise.', 'จำลองเฉพาะ Process ของ Router-A โดย Router-B ซิงก์ข้อมูลแล้วและเชื่อมกับ PG ได้ตามเงื่อนไข Logger-A และ Rogger VM เป็นคนละเป้าหมายของการจำลอง'),
  impacts: {
    incoming: { status: 'failover', addRoutes: [traffic('pg-a-router-b', 'both')], detail: text('Route requests can wait during transition. Once Router-B can handle requests, the diagram shows routing control using Side B.', 'Route Request อาจต้องรอช่วงเปลี่ยนสถานะ เมื่อ Router-B รับงานได้ เส้น Routing Control จะเปลี่ยนไปทางฝั่ง B') },
    ivr: { status: 'continues', detail: text('Established IVR media stays on the voice endpoints. The next routing decision can wait until the surviving Router is ready.', 'เสียง IVR ที่เริ่มแล้วอยู่บน Voice Endpoint เดิม การตัดสินใจ Routing ขั้นถัดไปอาจรอให้ Router ฝั่งที่เหลือพร้อม') },
    connected: { status: 'continues', detail: text('The established gateway-to-phone RTP path stays in place. Subsequent routing requests depend on the surviving Router.', 'RTP ที่เชื่อม Gateway กับโทรศัพท์ Agent อยู่แล้วเดินต่อได้ ส่วนคำขอ Routing ถัดไปขึ้นกับ Router ฝั่งที่รับงานต่อ') },
  },
  checks: [
    check('media', text('Check an established call', 'ตรวจสายที่ Agent รับแล้ว'), text('The phone still has two-way RTP audio.', 'โทรศัพท์ยังมี RTP และเสียงสองทาง')),
    check('requests', text('Trace route requests and destination labels', 'ตาม Route Request และ Destination Label'), text('The requests paused briefly, then labels resumed through the surviving side.', 'Route Request รอช่วงสั้น ๆ แล้วฝั่งที่เหลือเริ่มตอบ Destination Label ได้')),
    check('router', text('Verify Router process and PG connectivity', 'ตรวจ Router Process และการเชื่อมต่อ PG'), text('The Router process on Side A is down. Router-B is reachable through the PG path and is processing requests.', 'Router Process ฝั่ง A หยุด ส่วน PG ยังถึง Router-B และเห็นว่ากำลังรับ Route Request')),
  ],
}

const logger: FailureCase = {
  timeline: failureTimelines['logger-a'],
  id: 'logger-a', title: 'Logger-A Down', downNode: 'logger-a', referenceId, normalRoutes: reporting,
  symptom: text('Calls are handled normally, but the historical data on one side stops advancing.', 'สายยังเข้าถึง Agent ได้ตามปกติ แต่ข้อมูลย้อนหลังฝั่งหนึ่งไม่อัปเดต'),
  assumption: text('Only the Logger-A process fails. Logger-B and both Routers remain healthy. This is an inbound voice exercise.', 'จำลองเฉพาะ Logger-A โดย Logger-B และ Router ทั้งสองยังทำงาน เป็นกรณีสายเข้าปกติ'),
  impacts: continues(text('Inbound call processing continues. The Logger-A replication path is interrupted; reports using HDS-A may show older data while Logger-B still records new data.', 'Call Flow สายเข้าดำเนินต่อ แต่เส้น Replication จาก Logger-A สะดุด รายงานที่ใช้ HDS-A อาจแสดงข้อมูลเก่า ขณะที่ Logger-B ยังรับข้อมูลใหม่')),
  checks: [
    check('calls', text('Verify inbound routing and phone audio', 'ตรวจ Routing ของสายเข้าและเสียงที่โทรศัพท์'), text('The test call reaches the agent and two-way audio works.', 'สายทดสอบถึง Agent และมีเสียงสองทาง')),
    check('hds', text('Check HDS connectivity and latest records', 'ตรวจการเชื่อมต่อ HDS และข้อมูลล่าสุด'), text('HDS-A answers queries, but its latest historical records are older than Side B.', 'HDS-A ยังตอบ Query ได้ แต่ข้อมูลย้อนหลังล่าสุดเก่ากว่าฝั่ง B')),
    check('logger', text('Check Logger and HDS replication on both sides', 'ตรวจ Logger และ HDS Replication ทั้งสองฝั่ง'), text('The Logger service on Side A is down. Logger-B still records current data.', 'บริการ Logger ฝั่ง A หยุด ส่วน Logger-B ยังเก็บข้อมูลปัจจุบัน')),
  ],
}

const hds: FailureCase = {
  timeline: failureTimelines['hds-a'],
  id: 'hds-a', title: 'HDS-A Down', downNode: 'hds-a', referenceId, normalRoutes: reporting,
  symptom: text('Agents receive calls and the reports portal opens, but a historical report fails to load.', 'Agent รับสายได้และเปิดหน้าเว็บ Report ได้ แต่รายงานย้อนหลังบางรายการรันไม่ผ่าน'),
  assumption: text('Only the HDS-A data service fails. The other roles on the Administration & Data Server remain available. No automatic Data Source switch is assumed.', 'จำลองเฉพาะบริการฐานข้อมูล HDS-A บริการอื่นบน Administration & Data Server ยังทำงาน ตัวอย่างนี้ไม่ได้สมมติว่า Data Source สลับเอง'),
  impacts: continues(text('SIP, routing and RTP continue normally in the illustrated call. Historical reports using HDS-A can fail. A backup data source is used only when configured and supported by the reported error.', 'SIP, Routing และ RTP ของสายตัวอย่างยังเดินตามปกติ แต่ Historical Report ที่ใช้ HDS-A อาจรันไม่ได้ จะสลับ Data Source ได้เมื่อมีการตั้งค่าและ Error ตรงเงื่อนไข')),
  checks: [
    check('portal', text('Open the reporting portal', 'ลองเปิดเว็บ Reporting'), text('The CUIC portal opens and users can sign in.', 'หน้าเว็บ CUIC เปิดได้และผู้ใช้ Sign in ได้')),
    check('report', text('Check which Data Source the report is using', 'ตรวจ Data Source ของรายงานที่รันไม่ได้'), text('Only reports pointing to the Side A historical database fail in this exercise.', 'ในแบบฝึกนี้ รายงานที่ชี้ไปฐานข้อมูลย้อนหลังฝั่ง A รันไม่ผ่าน ส่วนรายงานที่ใช้แหล่งอื่นยังทำงาน')),
    check('database', text('Verify the HDS database service and Logger', 'ตรวจบริการฐานข้อมูล HDS และสถานะ Logger'), text('The HDS-A database connection fails. Logger-A still records current data.', 'การเชื่อมต่อฐานข้อมูล HDS-A ล้มเหลว แต่ Logger-A ยังบันทึกข้อมูลปัจจุบัน')),
  ],
}

const cuic: FailureCase = {
  timeline: failureTimelines['cuic-a'],
  id: 'cuic-a', title: 'CUIC-A Down', downNode: 'cuic-a', referenceId, normalRoutes: reporting,
  symptom: text('The reporting address assigned to one group of users stops opening, but callers still reach agents.', 'ผู้ใช้กลุ่มหนึ่งเปิด URL รายงานที่ใช้อยู่ไม่ได้ แต่สายยังเข้าถึง Agent'),
  assumption: text('Only the CUIC-A reporting service fails. CUIC-B is reachable by its own URL and can query HDS-A in this example. Live Data and Identity Service remain available.', 'จำลองเฉพาะ Reporting Service ของ CUIC-A โดย CUIC-B ยังเปิดได้จาก URL ของตัวเองและอ่าน HDS-A ได้ในตัวอย่างนี้ ส่วน Live Data และ Identity Service ยังทำงาน'),
  impacts: {
    incoming: { status: 'continues', addRoutes: [traffic('hds-a-cuic-b', 'both')], detail: text('Call processing stays on its normal path. CUIC-A’s direct URL is unavailable; the peer reporting node can serve users who can reach it.', 'สายใหม่เดินตามปกติ ส่วน URL ตรงของ CUIC-A ใช้ไม่ได้ ผู้ใช้ที่เข้าถึง CUIC-B สามารถใช้รายงานผ่านฝั่ง B ได้') },
    ivr: { status: 'continues', addRoutes: [traffic('hds-a-cuic-b', 'both')], detail: text('IVR audio continues. The changed path is historical reporting through the reachable CUIC peer.', 'เสียง IVR ยังเดินต่อ เส้นที่เปลี่ยนคือ Historical Report ไปยัง CUIC Peer ที่ยังเข้าถึงได้') },
    connected: { status: 'continues', addRoutes: [traffic('hds-a-cuic-b', 'both')], detail: text('The agent’s RTP session stays on the same endpoints. Reports can be opened on the reachable CUIC-B node.', 'RTP ยังวิ่งระหว่าง Endpoint เดิม ขณะที่รายงานเปิดได้ผ่าน CUIC-B ที่ยังเข้าถึงได้') },
  },
  checks: [
    check('calls', text('Verify a test call and the agent phone', 'ตรวจสายทดสอบและโทรศัพท์ Agent'), text('A test call routes to an agent and carries audio both ways.', 'สายทดสอบไปถึง Agent และมีเสียงสองทาง')),
    check('urls', text('Compare the CUIC node URLs', 'เทียบ URL ของ CUIC ทั้งสองฝั่ง'), text('The direct Side A URL is unavailable. The direct Side B URL opens.', 'URL ตรงของฝั่ง A เปิดไม่ได้ แต่ URL ตรงของฝั่ง B ยังเปิดได้')),
    check('source', text('Run the same report from the reachable node', 'รันรายงานเดียวกันจาก Node ที่ยังเข้าได้'), text('CUIC-B can query the same HDS-A source. Historical data is available.', 'CUIC-B Query จาก HDS-A ตัวเดิมได้ และยังแสดงข้อมูลย้อนหลังได้')),
  ],
}

const failureCases = [agentPg, vruPg, router, logger, hds, cuic] as const

export const ucceFailureLab: FailureLabDefinition = {
  diagram: failureDiagram,
  baselineSteps: { incoming: 'failure-incoming', ivr: 'ivr-media', connected: 'connected' },
  cases: failureCases,
  practice: createUccePractice(failureCases),
}
