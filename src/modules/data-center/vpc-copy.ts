import type { BuildStep, Fault, Command } from './vpc-operations'

type Pair = readonly [string, string]
export const buildCopy: Record<BuildStep, { name: Pair; detail: Pair; risk?: Pair }> = {
  domain: { name: ['Set the vPC domain', 'ตั้ง vPC Domain'], detail: ['Configure domain 10 on both peers and set A to the lower role priority.', 'ตั้ง Domain 10 ให้ตรงกันทั้งสองฝั่ง และให้ A มี Role Priority ต่ำกว่า'], risk: ['A domain mismatch prevents the pair from forming.', 'Domain ID ไม่ตรงกันทำให้จับคู่ไม่ได้'] },
  keepalive: { name: ['Verify Peer-Keepalive', 'ตรวจ Peer-Keepalive'], detail: ['Send heartbeats between the peers over the separate VPC-KA VRF.', 'ให้ Peer ส่ง Heartbeat ผ่าน VPC-KA VRF ที่แยกไว้'], risk: ['Check IP reachability and the VRF before attempting initial bring-up.', 'ตรวจ IP Reachability และ VRF ก่อนเริ่ม bring-up'] },
  'peer-link': { name: ['Configure Peer-Link Po100', 'ตั้ง Peer-Link Po100'], detail: ['Prepare matching Layer 2 trunks using two links in the illustrative peer bundle.', 'เตรียม Trunk Layer 2 ให้ตรงกัน โดย Peer-Link ตัวอย่างใช้สองสายรวมเป็น Po100'] },
  member: { name: ['Bind the server bundle', 'ผูก Port-channel ฝั่ง Server'], detail: ['Bind Po10 to vPC 10 on A and B. The server uses one LACP bond and both peers allow VLANs 10 and 20.', 'ผูก Po10 กับ vPC 10 ทั้ง A และ B ให้ Server ใช้ LACP Bond เดียว และอนุญาต VLAN 10 กับ 20 ทั้งคู่'] },
  discover: { name: ['Form the peer adjacency', 'สร้าง Peer Adjacency'], detail: ['The Peer-Link comes up and the peers elect A Primary and B Secondary in this example.', 'Peer-Link ขึ้นและ Peer เลือก A เป็น Primary ส่วน B เป็น Secondary ในตัวอย่างนี้'] },
  consistency: { name: ['Check consistency', 'ตรวจ Consistency'], detail: ['The peers compare their settings. In this healthy example both VLAN 10 and VLAN 20 pass.', 'Peer เทียบการตั้งค่า ตัวอย่างปกตินี้ทั้ง VLAN 10 และ VLAN 20 ผ่าน'], risk: ['Check the active VLAN list even when the vPC says Up.', 'แม้ vPC ขึ้น Up ให้ตรวจ Active VLANs ด้วย'] },
  lacp: { name: ['Verify LACP members', 'ตรวจสมาชิก LACP'], detail: ['Po10 is ready and the server can use both bundled members.', 'Po10 พร้อมส่งข้อมูลและ Server ใช้สมาชิกใน Bundle ได้ทั้งสองเส้น'] },
  ingress: { name: ['Hash the sample flow', 'เลือกสายให้ Flow ตัวอย่าง'], detail: ['The server places this sample flow on one active member. Switch VLANs to compare the two examples.', 'Server เลือกสายที่ Active หนึ่งเส้นให้ Flow ตัวอย่าง ลองสลับ VLAN เพื่อเทียบสอง Flow'] },
  forward: { name: ['Forward to the destination', 'ส่งต่อไปปลายทาง'], detail: ['The receiving Nexus takes its local forwarding path in this known-unicast example.', 'Nexus ที่รับ Frame ส่งออกทาง Local ของตัวเองในตัวอย่าง Known Unicast นี้'] },
}

export const faultCopy: Record<Fault, { title: Pair; symptom: Pair; explanation: Pair }> = {
  keepalive: { title: ['Peer-Keepalive unreachable at bring-up', 'Peer-Keepalive ติดต่อไม่ได้ตอน Init'], symptom: ['The server never reaches forwarding after the initial build.', 'หลังตั้งค่าแล้ว Server ยังเริ่มส่ง Traffic ผ่าน vPC ไม่ได้'],
    explanation: ['The keepalive failed during initial bring-up. The Peer-Link does not establish and the example does not forward. Verify peer IP reachability in VPC-KA.', 'Keepalive ล้มระหว่าง Init ทำให้ Peer-Link ขึ้นไม่ได้ และตัวอย่างนี้ยังไม่ Forward ให้ตรวจ IP ของ Peer ใน VPC-KA'] },
  vlan: { title: ['VLAN 10 consistency mismatch', 'VLAN 10 ไม่ตรงกัน'], symptom: ['The server bundle is available. One workload fails while another works.', 'Bundle ฝั่ง Server ยังขึ้น แต่ Workload หนึ่งใช้ไม่ได้ อีกตัวใช้งานได้'],
    explanation: ['A allows VLANs 10 and 20, while B allows only VLAN 20. The lab suspends inconsistent VLAN 10, and VLAN 20 continues forwarding.', 'A อนุญาต VLAN 10 และ 20 ส่วน B อนุญาตเฉพาะ VLAN 20 ใน Lab นี้ VLAN 10 ถูก Suspend ส่วน VLAN 20 ยัง Forward ได้'] },
  'peer-link': { title: ['Peer-Link down with Keepalive up', 'Peer-Link ล่ม แต่ Keepalive ยัง Up'], symptom: ['Both switches respond, but one server member stops forwarding.', 'ทั้งสอง Switch ยังตอบได้ แต่สายสมาชิกฝั่ง Server เส้นหนึ่งหยุด Forward'],
    explanation: ['Keepalive confirms that Primary A is alive. Secondary B suspends its vPC member and traffic uses A after convergence.', 'Keepalive ยืนยันว่า Primary A ยังทำงาน Secondary B จึง Suspend สมาชิก vPC แล้ว Traffic เปลี่ยนไปใช้ A หลัง Converge'] },
}
export const checkCopy: Record<Command, Pair> = {
  brief: ['Compare peer adjacency, keepalive, Peer-Link and the active VLAN list.', 'เทียบ Peer Adjacency, Keepalive, Peer-Link และ Active VLANs'],
  keepalive: ['Check whether heartbeats arrive in the expected VRF.', 'ดูว่าได้รับ Heartbeat ใน VRF ที่กำหนดไว้หรือไม่'],
  consistency: ['Compare local and peer VLAN lists when adjacency is available.', 'เทียบ VLAN List ของ Local กับ Peer เมื่อ Adjacency ยังขึ้น'],
  bundle: ['Check whether the local member bundle is forwarding or suspended.', 'ดูว่า Bundle ฝั่งนี้ Forward ได้หรือถูก Suspend'],
}
