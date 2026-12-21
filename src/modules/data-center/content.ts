import type { Language } from '../../core/module-registry/translations'
import type { Lesson } from './topology'
import type { Event, Scenario, Stage } from './model'

type Pair = readonly [string, string]
const tr = (pair: Pair, lang: Language) => pair[lang === 'th' ? 1 : 0]
export const names = { overview: 'Data Center Overview', vpc: 'Nexus 9000 & vPC', vss: 'VSS', hsrp: 'HSRP', vxlan: 'VXLAN/EVPN' }
const scenarioNames: Record<Scenario, Pair> = {
  normal: ['Normal', 'ปกติ'],
  member: ['Server member link A down', 'สายสมาชิกฝั่ง A ล่ม'],
  'peer-down': ['N9K-A down', 'N9K-A ล่ม'],
  'peer-link': ['Peer-Link down · Keepalive up', 'Peer-Link ล่ม · Keepalive ยัง Up'],
  chassis: ['Active chassis down', 'Active Chassis ล่ม'],
  gateway: ['Active gateway down', 'Active Gateway ล่ม'],
  underlay: ['Leaf A–Spine 1 link down', 'Link Leaf A–Spine 1 ล่ม'],
  'route-target': ['EVPN Route Target mismatch', 'EVPN Route Target ไม่ตรงกัน'],
}
export const scenarioLabel = (scenario: Scenario, lang: Language) => tr(scenarioNames[scenario], lang)
const stageLabels: Record<Event, Pair> = {
  overview: ['Host enters its local leaf', 'Host ส่งเข้า Leaf ใกล้ตัว'],
  healthy: ['Normal forwarding', 'ส่ง Traffic ตามปกติ'],
  detect: ['Detect the failure', 'ตรวจพบเหตุขัดข้อง'],
  switch: ['Forward on the surviving path', 'ส่งผ่านเส้นทางที่ยังใช้งานได้'],
  recover: ['Recover and verify', 'ระบบกลับมาและตรวจผล'],
  learn: ['EVPN advertises the endpoint', 'EVPN ประกาศข้อมูลปลายทาง'],
  resolve: ['Import the remote MAC/IP route', 'นำ MAC/IP Route ปลายทางเข้า VNI'],
  encap: ['Ingress VTEP encapsulates the frame', 'VTEP ขาเข้าห่อ Ethernet Frame'],
  transit: ['Cross the IP fabric', 'ส่งข้าม IP Fabric'],
  decap: ['Deliver the Ethernet frame', 'ส่ง Ethernet Frame ถึงปลายทาง'],
  'no-import': ['Route is received but not imported', 'ได้รับ Route แต่ Import เข้า VNI ไม่ได้'],
  'no-encap': ['No usable remote entry', 'ไม่มี Remote Entry ที่ใช้ส่ง Frame'],
  'site-learn': ['Learn the destination MAC/IP', 'เรียนรู้ MAC/IP ของปลายทาง'],
  'site-withdraw': ['Remote route withdrawn after DCI failure', 'ถอน Route ข้าม Site หลัง DCI ล่ม'],
  'site-encap': ['Leaf A1 encapsulates the frame', 'Leaf A1 ห่อ Ethernet Frame'],
  'local-transit': ['Forward within Site A', 'ส่งต่อภายใน Site A'],
  'site-egress': ['Forward to Site A Border Gateway', 'ส่งไป Border Gateway ของ Site A'],
  'dci-transit': ['Cross the DCI', 'ส่งผ่าน DCI'],
  'site-decap': ['Deliver the frame at the destination', 'ส่ง Frame ถึงปลายทาง'],
  'site-drop': ['Cross-site flow stops at Leaf A1', 'Traffic ข้าม Site หยุดที่ Leaf A1'],
}
export const stageLabel = (event: Event, lang: Language) => tr(stageLabels[event], lang)
const variableCopy: Partial<Record<Scenario, Partial<Record<Event, Pair>>>> = {
  member: {
    detect: ['Host member link A goes down. The bundle removes that member while both N9Ks stay up.',
      'สายสมาชิกฝั่ง A ล่ม LACP เอาสายเส้นนั้นออกจาก Bundle ส่วน Nexus ทั้งสองตัวยังทำงาน'],
  },
  'peer-down': {
    detect: ['N9K-A loses its host and upstream links. Peer-Link and keepalive are unreachable from B in this chassis failure.',
      'N9K-A ล่ม ทำให้สาย Host และขาขึ้นของ A หาย B ติดต่อ A ผ่าน Peer-Link และ Keepalive ไม่ได้'],
    switch: ['N9K-B stays available and forwards along its own host and upstream links in this isolated peer outage.',
      'ในเคสจำลองที่ A ล่มทั้งเครื่อง N9K-B ยังส่ง Traffic ผ่านสาย Host และขาขึ้นของตัวเองได้'],
  },
  'peer-link': {
    detect: ['The peer link is down. Keepalive confirms A is alive, so secondary B suspends its vPC member to protect against dual-active forwarding.',
      'Peer-Link ล่ม แต่ Keepalive ยืนยันว่า A ยังทำงาน Secondary B จึง Suspend พอร์ตสมาชิก vPC เพื่อป้องกันการส่งต่อแบบ Dual-active'],
    switch: ['The illustrated flow moves from B to A. B’s member is suspended while the physical host cable is still connected.',
      'Flow ตัวอย่างย้ายจาก B ไป A พอร์ตสมาชิกฝั่ง B ถูก Suspend แม้สายฝั่ง Host ยังต่ออยู่'],
  },
  chassis: {
    detect: ['Chassis A, which holds the active supervisor role, fails. Chassis B takes over the shared control plane.',
      'Chassis A ที่ถือบทบาท Active Supervisor ล่ม Chassis B รับช่วง Control Plane ที่ใช้ร่วมกัน'],
    switch: ['The remaining MEC member carries the sample traffic through B. B also holds the active supervisor role now.',
      'สมาชิก MEC ที่เหลือส่ง Traffic ตัวอย่างผ่าน B และตอนนี้ B รับบท Active Supervisor ด้วย'],
    recover: ['The failed chassis recovers. The example keeps B as active; both MEC members can become available again.',
      'Chassis ที่ล่มกลับมา ตัวอย่างนี้ให้ B ยังเป็น Active และสมาชิก MEC ทั้งสองเส้นกลับมาใช้งานได้'],
  },
  gateway: {
    detect: ['Gateway A stops answering. After HSRP detects the fault, B takes over the virtual IP and MAC.',
      'Gateway A หยุดตอบ เมื่อ HSRP ตรวจพบปัญหา B จะรับช่วง Virtual IP และ Virtual MAC'],
    switch: ['The host still sends to the same gateway VIP. Gateway B routes the packet to the remote subnet.',
      'Host ยังส่งไป Default Gateway VIP เดิม แต่ Gateway B เป็นตัว Route Packet ไปปลายทาง'],
    recover: ['A returns as standby in this lab with preemption disabled. The host still uses the same gateway VIP.',
      'A กลับมาเป็น Standby ใน Lab นี้ที่ปิด Preempt ส่วน Host ยังใช้ Default Gateway VIP เดิม'],
  },
}
const healthy: Record<'vpc' | 'vss' | 'hsrp', Pair> = {
  vpc: ['The host sees one LACP Port-channel. Each Nexus retains its own control plane; hashing places this sample flow on one member.',
    'Host เห็น LACP Port-channel เดียว Nexus แต่ละตัวยังมี Control Plane ของตัวเอง และ Hash เลือกหนึ่งสายให้ Flow ตัวอย่าง'],
  vss: ['The two physical Catalyst chassis have one control plane and participate in distributed forwarding. The illustrated MEC flow starts on chassis A.',
    'Catalyst สอง Chassis ใช้ Control Plane เดียวและช่วยกันส่งต่อ Traffic ตัวอย่างนี้เริ่มผ่านสมาชิก MEC ฝั่ง A'],
  hsrp: ['The host sends off-subnet traffic to the gateway VIP in VLAN 10. Gateway A is active and Gateway B is standby.',
    'Host ส่ง Traffic ข้าม Subnet ไป Gateway VIP ใน VLAN 10 โดย Gateway A เป็น Active และ Gateway B เป็น Standby'],
}
export function stageText(lesson: Lesson, scenario: Scenario, stage: Stage, lang: Language) {
  const custom = variableCopy[scenario]?.[stage.event]
  if (custom) return tr(custom, lang)
  if (lesson === 'overview') {
    const text: Partial<Record<Event, Pair>> = {
      overview: ['Leaf switches connect servers and other endpoints. Host A uses its directly connected leaf.', 'Leaf เชื่อม Server และอุปกรณ์ปลายทาง Host A ส่ง Frame เข้า Leaf ที่ต่ออยู่'],
      transit: ['Each leaf connects to both spines. This sample crosses Spine 1 to reach the other leaf.', 'Leaf แต่ละตัวต่อทั้งสอง Spine ตัวอย่างนี้ผ่าน Spine 1 ไป Leaf อีกฝั่ง'],
      decap: ['Leaf B forwards out its local access port toward Host B.', 'Leaf B ส่งต่อออก Access Port ไปยัง Host B'],
    }
    return tr(text[stage.event]!, lang)
  }
  if (lesson === 'vxlan') {
    const text: Partial<Record<Event, Pair>> = {
      learn: ['Leaf B learns Host B’s MAC/IP and advertises an EVPN Type 2 route to the BGP Route Reflector on Spine 1.',
        'Leaf B เรียนรู้ MAC/IP ของ Host B แล้วประกาศ EVPN Type 2 Route ไปยัง BGP Route Reflector บน Spine 1'],
      resolve: ['The Route Reflector relays the EVPN route. Leaf A imports it into VNI 10010 and associates Host B with Leaf B’s VTEP IP.',
        'Route Reflector ส่ง Route ต่อ Leaf A Import เข้า VNI 10010 แล้วรู้ว่า MAC/IP ของ Host B อยู่หลัง VTEP ของ Leaf B'],
      encap: ['Leaf A maps local VLAN 10 to VNI 10010. It wraps the original Ethernet frame in VXLAN/UDP and an outer IP header addressed to Leaf B’s VTEP.',
        'Leaf A map VLAN 10 เป็น VNI 10010 แล้วห่อ Ethernet Frame เดิมด้วย VXLAN/UDP พร้อม Outer IP ปลายทางเป็น VTEP ของ Leaf B'],
      transit: scenario === 'underlay'
        ? ['The direct uplink to Spine 1 fails after route learning. The example uses the surviving routed path via Spine 2 to reach the same remote VTEP.',
          'หลังเรียนรู้ Route แล้ว Link ตรงไป Spine 1 ล่ม Underlay ใช้ทางที่เหลือผ่าน Spine 2 ไปยัง VTEP ปลายทางตัวเดิม']
        : ['The spine forwards using the outer IP header. The original Ethernet frame stays encapsulated until it reaches Leaf B.',
          'Spine ส่งต่อด้วย Outer IP ส่วน Ethernet Frame เดิมจะยังถูกห่ออยู่จนถึง Leaf B'],
      decap: ['Leaf B removes the outer headers and maps VNI 10010 back to its local VLAN 10 for delivery to Host B.',
        'Leaf B แกะ Header ชั้นนอกออก แล้ว map VNI 10010 กลับเป็น VLAN 10 เพื่อส่ง Frame ให้ Host B'],
      'no-encap': ['Host A’s frame reaches Leaf A. The EVPN Route Target mismatch left no usable remote entry, so this known-unicast flow is not encapsulated for Leaf B.',
        'Frame จาก Host A ถึง Leaf A แต่ Route Target ไม่ตรงจึงไม่มี Remote Entry ที่ใช้ได้ Lab นี้จึงไม่ห่อ Known Unicast Frame ไป Leaf B'],
      'no-import': ['The EVPN route reaches Leaf A, but its Route Target fails the import policy. This known-unicast example stops here. Unknown-unicast flooding is outside the lab.',
        'Leaf A ได้รับ EVPN Route แต่ Route Target ไม่ตรงกับ Import Policy Known Unicast ตัวอย่างนี้จึงไปต่อไม่ได้ Lab นี้ไม่จำลอง Unknown-unicast Flooding'],
    }
    return tr(text[stage.event]!, lang)
  }
  if (stage.event === 'healthy') return tr(healthy[lesson], lang)
  if (stage.event === 'recover') return tr(['The affected member returns after the peers pass their checks. The diagram follows one sample flow on a usable member.',
    'สมาชิกที่มีปัญหากลับมาหลัง Peer ตรวจสถานะเรียบร้อย รูปแสดง Flow ตัวอย่างบนสายที่ใช้งานได้หนึ่งเส้น'], lang)
  return tr(['The remaining member forwards the sample flow while the failed member is unavailable.',
    'สมาชิกที่เหลือส่ง Flow ตัวอย่างต่อได้ขณะที่สายฝั่งที่ล่มยังใช้งานไม่ได้'], lang)
}


export function multiSiteText(cross: boolean, event: Event, lang: Language) {
  const text: Partial<Record<Event, Pair>> = {
    'site-learn': cross
      ? ['Leaf B1 advertises Host B1’s MAC/IP. The site-local EVPN fabrics exchange its reachability through their Border Gateways over the DCI.',
        'Leaf B1 ประกาศ MAC/IP ของ Host B1 ข้อมูลปลายทางถูกแลกเปลี่ยนระหว่าง Fabric ทั้งสองผ่าน Border Gateway และ DCI']
      : ['Leaf A1 learns Host A2’s MAC/IP through Site A’s EVPN fabric. This route exchange stays inside Site A.',
        'Leaf A1 เรียนรู้ MAC/IP ของ Host A2 ผ่าน EVPN ภายใน Site A การแลก Route นี้อยู่ภายใน Site A'],
    'site-withdraw': ['The only DCI path in this lab goes down. After convergence, Site A no longer has a usable EVPN route for Host B1.',
      'DCI เส้นเดียวใน Lab นี้ล่ม หลัง Converge แล้ว Site A ไม่มี EVPN Route ที่ใช้ไปยัง Host B1'],
    'site-encap': cross
      ? ['Host A1 sends a frame in VLAN 10. Leaf A1 encapsulates it in VNI 10010 toward the Border Gateway for the remote site.',
        'Host A1 ส่ง Frame ใน VLAN 10 แล้ว Leaf A1 ห่อเป็น VNI 10010 ส่งไป Border Gateway เพื่อไปยัง Site ปลายทาง']
      : ['Leaf A1 wraps the VLAN 10 frame in VNI 10010 and sends it toward the local VTEP at Leaf A2.',
        'Leaf A1 ห่อ Frame จาก VLAN 10 เป็น VNI 10010 แล้วส่งไป VTEP ภายใน Site ที่ Leaf A2'],
    'local-transit': ['The Site A underlay forwards between its own leaf switches. This path does not use the DCI.',
      'Underlay ของ Site A ส่งเฟรมระหว่าง Leaf ภายใน Site เส้นทางนี้ไม่ผ่าน DCI'],
    'site-egress': ['BGW A receives the VXLAN frame from the Site A fabric and forwards toward BGW B over the inter-site VXLAN segment.',
      'BGW A รับเฟรม VXLAN จาก Fabric A แล้วส่งต่อไป BGW B ผ่านช่วง VXLAN ระหว่าง Site'],
    'dci-transit': ['The DCI carries encapsulated traffic between BGW A and BGW B. BGW B forwards into the Site B fabric.',
      'DCI พา Traffic ที่ถูกห่อไว้ระหว่าง BGW A และ BGW B จากนั้น BGW B ส่งต่อเข้า Fabric ของ Site B'],
    'site-decap': cross
      ? ['Leaf B1 removes the VXLAN headers, maps VNI 10010 to VLAN 10 and delivers the frame to Host B1.',
        'Leaf B1 แกะ VXLAN Header ออก map VNI 10010 เป็น VLAN 10 แล้วส่ง Frame ให้ Host B1']
      : ['Leaf A2 removes the VXLAN headers and delivers the VLAN 10 frame to Host A2. Connectivity inside Site A is intact.',
        'Leaf A2 แกะ VXLAN Header แล้วส่ง Frame ใน VLAN 10 ให้ Host A2 การสื่อสารใน Site A ยังทำงานได้'],
    'site-drop': ['Host A1’s frame reaches Leaf A1. With the remote entry gone after convergence, this known-unicast example stops before VXLAN encapsulation.',
      'Frame จาก Host A1 ถึง Leaf A1 แต่หลัง Converge ไม่มี Remote Entry แล้ว Known Unicast ตัวอย่างนี้จึงหยุดก่อนห่อ VXLAN'],
  }
  return tr(text[event]!, lang)
}
