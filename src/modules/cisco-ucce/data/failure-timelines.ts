import type { FailureCheckpoint, FailureTimeline, LocalizedText } from '../../../core/simulation/failure'

const text = (en: string, th: string): LocalizedText => ({ en, th })
const calls = (incoming: LocalizedText, ivr: LocalizedText, connected: LocalizedText): FailureCheckpoint['callImpacts'] => ({ incoming, ivr, connected })
const checkpoint = (summary: LocalizedText, callImpacts: FailureCheckpoint['callImpacts'], nodeCaptions?: FailureCheckpoint['nodeCaptions']): FailureCheckpoint => ({
  summary, callImpacts, nodeCaptions,
})

const normalCalls = calls(
  text('SIP reaches CVP through ingress and the VRU PG requests a route from UCCE.', 'SIP ไปถึง CVP ผ่าน Ingress และ VRU PG ส่ง Route Request ให้ UCCE'),
  text('The Voice Browser handles IVR or queue treatment with an established audio leg.', 'Voice Browser ให้บริการ IVR หรือเสียงรอคิวบน Media Leg ที่เชื่อมแล้ว'),
  text('Two-way RTP continues between the gateway and the agent phone.', 'RTP สองทางเดินต่อระหว่าง Gateway กับโทรศัพท์ Agent'),
)
const ongoingAudio = text('The existing RTP leg stays up in this scenario.', 'เส้น RTP ของสายที่กำลังคุยยังเดินต่อในตัวอย่างนี้')
const before = (summary: LocalizedText, nodeCaptions?: FailureCheckpoint['nodeCaptions']) => checkpoint(summary, normalCalls, nodeCaptions)

export const failureTimelines = {
  'agent-pg-a': {
    before: before(text('Agent PG-A handles CTI; Agent PG-B is on standby.', 'Agent PG-A รับงาน CTI ส่วน Agent PG-B อยู่ในสถานะ Standby'), { 'agent-pg-a': 'Active CTI · Side A', 'agent-pg-b': 'Standby CTI · Side B' }),
    down: checkpoint(text('The Side A CTI connection drops. The B-side registration is still pending.', 'CTI ฝั่ง A หลุด ขณะนี้ฝั่ง B ยัง Register ไม่เสร็จ'), calls(
      text('SIP ingress can still reach CVP; delivery to an available agent may wait for valid agent state.', 'SIP ของสายใหม่ยังถึง CVP ได้ แต่การส่งถึง Agent อาจต้องรอให้สถานะ Agent พร้อม'),
      text('The VRU media leg can continue; delivery to an agent may be delayed.', 'เส้นเสียง VRU ยังเดินได้ ส่วนการส่งสายไป Agent อาจช้าลง'),
      text('Phone audio stays up. Finesse call controls can be unavailable during CTI loss.', 'เสียงบนโทรศัพท์ยังอยู่ แต่ปุ่มบน Finesse อาจใช้ไม่ได้ระหว่างที่ CTI หลุด'),
    ), { 'agent-pg-b': 'CTI registering' }),
    failover: checkpoint(text('Agent PG-B registers with CTI Manager. Finesse reconnects on the surviving CTI path.', 'Agent PG-B Register กับ CTI Manager แล้ว Finesse เชื่อมกลับผ่านเส้น CTI ฝั่งที่ยังทำงาน'), calls(
      text('Delivery resumes as agent state becomes available through Side B.', 'สายใหม่ส่งถึง Agent ได้เมื่อสถานะ Agent กลับมาผ่านฝั่ง B'),
      text('IVR audio stays on the same leg. The call can route to an eligible agent after CTI recovers.', 'เสียง IVR อยู่บนเส้นเดิม และสายไปถึง Agent ได้เมื่อ CTI กลับมาพร้อม'),
      text('Audio remains established. Agents may need to sign in again before using transfer or other controls.', 'สายยังมีเสียง แต่ Agent อาจต้อง Sign in ใหม่ก่อนใช้ Transfer หรือปุ่มควบคุมอื่น'),
    ), { 'agent-pg-b': 'Active CTI · Side B' }),
    recovery: checkpoint(text('Agent PG-A returns as standby. Side B stays active for CTI in this scenario.', 'Agent PG-A กลับมาเป็น Standby ส่วนฝั่ง B ยังรับงาน CTI ต่อในกรณีนี้'), calls(
      text('New calls use the available agents reported through Agent PG-B.', 'สายใหม่ใช้สถานะ Agent ที่รับมาจาก Agent PG-B'),
      text('IVR treatment continues and eligible calls reach an agent using the B-side CTI path.', 'IVR ทำงานต่อและสายที่เข้าเงื่อนไขส่งไป Agent โดยใช้ CTI ฝั่ง B'),
      text('The same RTP endpoints carry audio. Confirm that Finesse controls are available after reconnect.', 'เสียงยังใช้ RTP Endpoint เดิม ตรวจว่าปุ่มบน Finesse ใช้งานได้หลังเชื่อมต่อกลับ'),
    ), { 'agent-pg-a': 'Standby CTI · Side A', 'agent-pg-b': 'Active CTI · Side B' }),
    recoveryPath: 'takeover',
  },
  'vru-pg-a': {
    before: before(text('CVP exchanges routing messages through VRU PG-A. Side B is ready to take over.', 'CVP สื่อสาร Routing ผ่าน VRU PG-A โดยฝั่ง B พร้อมรับงานต่อ'), { pg: 'Active VRU PG', 'vru-pg-b': 'Standby VRU PG' }),
    down: checkpoint(text('CVP loses its active connection to VRU PG-A before the backup connects.', 'CVP เสียการเชื่อมต่อกับ VRU PG-A ก่อนที่ฝั่งสำรองจะเชื่อมขึ้น'), calls(
      text('Calls can reach CVP, but its routing request cannot use the failed VRU PG path.', 'สายใหม่เข้า CVP ได้ แต่ส่ง Route Request ผ่าน VRU PG ตัวเดิมไม่ได้'),
      text('The original IVR or queue leg becomes conditional. The gateway can redirect if a Survivability destination is configured.', 'เส้น IVR/คิวเดิมมีผลแบบมีเงื่อนไข Gateway อาจ Redirect ถ้าตั้งปลายทาง Survivability ไว้'),
      ongoingAudio,
    ), { 'vru-pg-b': 'Connecting to CVP' }),
    failover: checkpoint(text('VRU PG-B connects to CVP and takes over new routing requests.', 'VRU PG-B เชื่อมกับ CVP และรับ Route Request ของสายใหม่'), calls(
      text('New calls resume routing via VRU PG-B.', 'สายใหม่กลับมา Routing ผ่าน VRU PG-B'),
      text('An existing IVR or queued caller may have moved to a backup CVP or fallback destination. Check the gateway treatment.', 'สายใน IVR หรือคิวเดิมอาจถูกส่งไป CVP สำรองหรือปลายทาง Fallback ให้ตรวจว่า Gateway จัดการสายนั้นอย่างไร'),
      ongoingAudio,
    ), { 'vru-pg-b': 'Active VRU PG' }),
    recovery: checkpoint(text('VRU PG-A returns to standby. The active VRU PG-B keeps handling new work.', 'VRU PG-A กลับมาเป็น Standby ส่วน VRU PG-B ที่ Active ยังรับงานใหม่ต่อ'), calls(
      text('New requests still use VRU PG-B once the A-side returns.', 'คำขอใหม่ยังใช้ VRU PG-B หลังฝั่ง A กลับมา'),
      text('New IVR sessions can run normally. Previously redirected calls keep their treatment on the chosen fallback path.', 'IVR Session ใหม่กลับมาทำงานได้ ส่วนสายที่ Redirect ไปก่อนหน้ายังอยู่บนปลายทางสำรองที่ถูกเลือก'),
      ongoingAudio,
    ), { pg: 'Standby VRU PG', 'vru-pg-b': 'Active VRU PG' }),
    recoveryPath: 'takeover',
  },
  'router-a': {
    before: before(text('The two UCCE Routers are synchronized in duplex operation. The diagram highlights one representative request path.', 'UCCE Router ทั้งสองฝั่งซิงก์กันแบบ Duplex แผนภาพไฮไลต์เส้นคำขอตัวอย่างหนึ่งเส้น'), { router: 'Duplex · Side A', 'router-b': 'Duplex · Side B' }),
    down: checkpoint(text('Router-A stops. Requests may wait while the surviving Router reaches an enabled state.', 'Router-A หยุด Route Request อาจรอระหว่างที่ Router ที่เหลือเข้าสู่สถานะพร้อมรับงาน'), calls(
      text('Incoming SIP still arrives. The next routing decision can wait during the transition.', 'SIP ของสายใหม่ยังเข้าได้ แต่การตัดสินใจ Routing อาจรอช่วงเปลี่ยนสถานะ'),
      text('An established IVR leg can keep its audio. A new routing decision may wait.', 'เสียง IVR ที่เชื่อมแล้วเดินต่อได้ ส่วน Routing ขั้นถัดไปอาจต้องรอ'),
      ongoingAudio,
    ), { 'router-b': 'Transitioning' }),
    failover: checkpoint(text('Router-B is ready and handles the surviving routing path in the modeled topology.', 'Router-B พร้อมรับงานผ่านเส้น Routing ที่ยังใช้งานได้ในแบบจำลอง'), calls(
      text('VRU PG can send the Route Request to Router-B and receive a destination label.', 'VRU PG ส่ง Route Request ไปที่ Router-B และรับ Destination Label ได้'),
      text('IVR audio stays between the voice endpoints. Follow-on routing can be handled by Router-B.', 'เสียง IVR ยังอยู่ระหว่าง Voice Endpoint เดิม ส่วน Routing ขั้นต่อไปให้ Router-B ประมวลผล'),
      ongoingAudio,
    ), { 'router-b': 'Handling routing' }),
    recovery: checkpoint(text('Router-A is back and resynchronizes. The diagram keeps the surviving path highlighted during rejoin.', 'Router-A กลับมาและเริ่ม Resync ระหว่างกลับเข้าคู่ แผนภาพยังไฮไลต์เส้นที่ฝั่ง B ใช้รับงานอยู่'), calls(
      text('Router-B keeps routing during the modeled rejoin. Verify that the pair returns to duplex operation.', 'ระหว่าง Rejoin ตัวอย่างนี้ Router-B ยังรับงาน ตรวจว่าทั้งคู่กลับเป็น Duplex แล้ว'),
      text('Existing IVR audio stays on the same endpoints; new decisions continue through the available Router.', 'เสียง IVR เดิมยังอยู่บน Endpoint เดิม ส่วนการ Routing ครั้งใหม่ทำผ่าน Router ที่พร้อม'),
      ongoingAudio,
    ), { router: 'Resyncing', 'router-b': 'Handling routing' }),
    recoveryPath: 'takeover',
  },
  'logger-a': {
    before: before(text('Logger-A records call data and replicates historical records to HDS-A.', 'Logger-A บันทึกข้อมูลสายและ Replicate ข้อมูลย้อนหลังไปยัง HDS-A')),
    down: checkpoint(text('Logger-A stops. Its historical replication path stops advancing.', 'Logger-A หยุด และข้อมูลย้อนหลังบนเส้น Replication ฝั่ง A ไม่เดินต่อ'), normalCalls),
    failover: checkpoint(text('Logger-B continues receiving records from its local Router. Inbound call traffic stays on the usual path.', 'Logger-B ยังรับข้อมูลจาก Router ฝั่งตัวเอง ส่วน Traffic ของสายเข้ายังใช้เส้นเดิม'), normalCalls),
    recovery: checkpoint(text('Logger-A is back and can request missing transactions. Verify replication freshness before treating reports as current.', 'Logger-A กลับมาและขอ Transaction ที่ขาดได้ ให้ตรวจความสดของ Replication ก่อนใช้รายงานเป็นข้อมูลล่าสุด'), normalCalls, { 'logger-a': 'Catching up history' }),
    recoveryPath: 'normal',
  },
  'hds-a': {
    before: before(text('HDS-A serves historical queries for the configured CUIC reports.', 'HDS-A ตอบ Historical Query ให้รายงาน CUIC ที่ตั้งค่าให้ใช้ฐานข้อมูลนี้')),
    down: checkpoint(text('The HDS-A data service is unavailable. Reports using it can fail even while call handling continues.', 'บริการข้อมูล HDS-A ใช้ไม่ได้ รายงานที่ใช้แหล่งนี้อาจรันไม่ผ่านแม้ยังรับสายได้'), normalCalls),
    failover: checkpoint(text('This exercise keeps HDS-A unavailable; it assumes no automatic Data Source switch. Check backup configuration separately.', 'ตัวอย่างนี้ยังให้ HDS-A ใช้งานไม่ได้ และไม่ได้สมมติว่าสลับ Data Source อัตโนมัติ ให้ตรวจการตั้งค่าฝั่งสำรองแยกต่างหาก'), normalCalls),
    recovery: checkpoint(text('HDS-A accepts queries again. Verify connection, replication, and the latest historical interval.', 'HDS-A กลับมาตอบ Query แล้ว ให้ตรวจการเชื่อมต่อ Replication และช่วงข้อมูลย้อนหลังล่าสุด'), normalCalls, { 'hds-a': 'Data service back' }),
    recoveryPath: 'normal',
  },
  'cuic-a': {
    before: before(text('CUIC-A serves reports using the configured HDS-A data source.', 'CUIC-A ให้บริการรายงานผ่าน HDS-A ที่ตั้งค่าไว้')),
    down: checkpoint(text('The CUIC-A reporting service stops answering, while the data source and call components remain reachable.', 'Reporting Service ของ CUIC-A ไม่ตอบ แต่ Data Source และระบบรับสายยังเข้าถึงได้'), normalCalls),
    failover: checkpoint(text('In this exercise, users can reach CUIC-B using its available URL and query the same HDS-A source.', 'ในตัวอย่างนี้ ผู้ใช้เปิด URL ที่ยังเข้าถึงได้ของ CUIC-B และ Query HDS-A ตัวเดิมได้'), normalCalls, { 'cuic-b': 'Serving reports' }),
    recovery: checkpoint(text('CUIC-A is reachable again. Verify report execution on A; users on B can keep using the working node.', 'CUIC-A กลับมาเข้าถึงได้ ให้ลองรันรายงานบน A ส่วนผู้ใช้ที่อยู่ B ยังใช้ Node เดิมต่อได้'), normalCalls, { 'cuic-a': 'Reporting back' }),
    recoveryPath: 'normal',
  },
} satisfies Record<string, FailureTimeline>
