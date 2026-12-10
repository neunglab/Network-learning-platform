import type { DiagnosticIncident, DiagnosticPractice, DiagnosticProbe, DiagnosticTool } from '../../../core/simulation/diagnostics'
import type { FailureCase, LocalizedText } from '../../../core/simulation/failure'

const text = (en: string, th: string): LocalizedText => ({ en, th })
const probe = (toolId: string, lookFor: LocalizedText, result: LocalizedText, next: LocalizedText): DiagnosticProbe =>
  ({ toolId, lookFor, result, next })

const tools: readonly DiagnosticTool[] = [
  { id: 'portico', name: 'Diagnostic Framework Portico', referenceId: 'portico' },
  { id: 'opc', name: 'OPCTest', referenceId: 'opctest' },
  { id: 'service', name: 'Unified CCE Service Control', referenceId: 'services' },
  { id: 'data-source', name: 'CUIC · Data Sources', referenceId: 'cuic-data' },
  { id: 'report', name: 'CUIC · Reports', referenceId: 'cuic-data' },
  { id: 'configuration-manager', name: 'ICM Configuration Manager', referenceId: 'agent-config' },
  { id: 'computer-management', name: 'Windows Computer Management', referenceId: 'agent-config' },
  { id: 'desktop-layout', name: 'Finesse Administration · Desktop Layout', referenceId: 'desktop-layout' },
  { id: 'browser', name: 'Browser DevTools · Network', referenceId: 'cce-logs' },
  { id: 'team-performance', name: 'Finesse · Team Performance', referenceId: 'team-performance' },
  { id: 'rtmt', name: 'Unified CM RTMT', referenceId: 'rtmt' },
  { id: 'cvp', name: 'CVP · Call Server logs', referenceId: 'cce-logs' },
  { id: 'gateway', name: 'Ingress Gateway · Survivability', referenceId: 'availability' },
]

const healthyLogger = probe('service',
  text('On the affected Rogger, inspect the Cisco ICM Logger Node Manager service state on each side.',
    'บน Rogger ที่เกี่ยวข้อง ให้ดู State ของ Cisco ICM Logger Node Manager ทั้ง Side A และ Side B'),
  text('Both Logger Node Manager services show Running in this exercise.',
    'ในแบบฝึกนี้ Logger Node Manager ทั้งสองฝั่งขึ้น Running'),
  text('Review the application logs in Portico for the time of the symptom. The Node Manager service alone does not establish data or configuration health.',
    'เปิด Application Log ใน Portico ตามเวลาที่เกิดอาการ แล้วตรวจผลการทำงานของ Application เพิ่มจากสถานะ Node Manager'),
)

const healthyPg = probe('opc',
  text('Use the read-only status view to compare the Agent PG pair and the peripheral connection.',
    'ใช้มุมมอง status แบบอ่านอย่างเดียวเทียบ Agent PG สองฝั่งและการเชื่อมต่อ Peripheral'),
  text('Side A is active, Side B is standby, and the active PG remains connected in this exercise.',
    'ในแบบฝึกนี้ Side A เป็น Active, Side B เป็น Standby และ PG ฝั่ง Active ยังเชื่อมอยู่'),
  text('Follow the symptom-specific tool. Agent PG status does not establish the health of reporting, configuration permissions, or desktop layout.',
    'ไปตรวจต่อด้วย Tool ที่ตรงกับอาการ เช่น Data Source สำหรับรายงาน สิทธิ์สำหรับ Config หรือ Desktop Layout สำหรับ Gadget'),
)

const reports: DiagnosticIncident = {
  id: 'reports-not-running',
  title: text('Historical report fails', 'Reports ย้อนหลังไม่ออก'),
  symptom: text('The CUIC portal opens. A standard historical report fails, but a real-time report runs and calls still reach agents.',
    'เปิดเว็บ CUIC ได้ แต่ Historical Report แบบมาตรฐานรันไม่ผ่าน ส่วน Real-Time Report ยังออกและ Agent ยังรับสายได้'),
  probes: [
    probe('report',
      text('Run a standard historical report and a real-time report. Note filters, time range and the exact error.',
        'เทียบ Historical Report มาตรฐานกับ Real-Time Report แล้วดู Filter, ช่วงเวลา และข้อความ Error'),
      text('The historical report returns a Data Source error on two valid time ranges. The real-time report succeeds.',
        'Historical Report แจ้ง Data Source error แม้ลองสองช่วงเวลาที่ถูกต้อง ส่วน Real-Time Report รันผ่าน'),
      text('Open CUIC Data Sources and compare Test Connection on the Historical and Realtime entries.',
        'เปิด CUIC Data Sources แล้วเทียบ Test Connection ของ Historical กับ Realtime')),
    probe('data-source',
      text('Check which Data Source the report uses. In read-only troubleshooting, inspect Test Connection without saving changes.',
        'ดูว่า Report ใช้ Data Source ตัวไหน แล้วตรวจผล Test Connection โดยไม่กด Save'),
      text('Unified CCE Historical fails with “Login failed for user”. Unified CCE Realtime passes.',
        'Unified CCE Historical ขึ้น “Login failed for user” ส่วน Unified CCE Realtime ผ่าน'),
      text('Record the error and Data Source name. Have the authorized database owner verify the reporting account and its access to the expected HDS database.',
        'บันทึก Error และชื่อ Data Source ให้ผู้ดูแลฐานข้อมูลที่มีสิทธิ์ตรวจบัญชี Reporting และสิทธิ์เข้าฐานข้อมูล HDS ที่ตั้งค่าไว้')),
    healthyLogger,
    probe('portico',
      text('Inspect existing Logger and replication logs for Side A and Side B around the report error.',
        'ดู Logger และ Replication Log เดิมของ Side A และ Side B รอบเวลาที่ Report แจ้ง Error'),
      text('The exercise shows no Logger restart or replication interruption at that time.',
        'Log ตัวอย่างไม่พบ Logger Restart หรือ Replication ขาดช่วงในเวลานั้น'),
      text('Return to the CUIC Historical Data Source test to separate a report connection error from stale data.',
        'กลับไปดูผล Test Connection ของ CUIC Historical Data Source เพื่อแยกปัญหาเชื่อมต่อ Report ออกจากข้อมูลค้าง')),
    healthyPg,
  ],
  choices: [
    { id: 'historical-auth', label: text('Historical Data Source authentication failed', 'Historical Data Source ยืนยันตัวตนไม่ผ่าน') },
    { id: 'logger', label: text('Logger-A stopped replicating records', 'Logger-A หยุด Replication') },
    { id: 'filters', label: text('The report filters exclude the selected interval', 'Filter ตัดข้อมูลในช่วงเวลาที่เลือกออก') },
  ],
  answerId: 'historical-auth',
  explanation: text('The report points to the Historical Data Source, and its connection test returns an authentication error. Successful real-time reporting and current Logger logs help isolate the fault.',
    'Report ชี้ไปที่ Historical Data Source และ Test Connection แจ้งปัญหา Authentication ขณะที่ Real-Time Report และ Logger ยังทำงาน จึงแยกจุดขัดข้องได้ที่การเชื่อมต่อของ Historical Data Source'),
}

const agentConfig: DiagnosticIncident = {
  id: 'agent-config-denied',
  title: text('Agent configuration cannot be saved', 'แก้ Agent Config ไม่ได้'),
  symptom: text('A configuration operator can open Agent Explorer but gets an access error when saving an approved Agent Desk Settings change. Another configuration administrator can save through the same Distributor.',
    'ผู้ดูแล Configuration เปิด Agent Explorer ได้ แต่ขึ้น Access Error ตอนบันทึก Agent Desk Settings ที่ได้รับอนุมัติ ผู้ดูแลอีกคนบันทึกผ่าน Distributor ตัวเดียวกันได้'),
  probes: [
    probe('configuration-manager',
      text('Read the Save error in Agent Explorer. Compare affected users and confirm which Distributor each user reaches.',
        'อ่านข้อความตอน Save ใน Agent Explorer แล้วเทียบบัญชีที่พบปัญหาและ Distributor ที่แต่ละบัญชีใช้'),
      text('The affected operator gets “Access denied”. An authorized administrator can save using the same Distributor.',
        'บัญชีที่มีปัญหาขึ้น “Access denied” ส่วนผู้ดูแลที่มีสิทธิ์บันทึกผ่าน Distributor ตัวเดียวกันได้'),
      text('In Windows Computer Management, inspect the affected operator’s membership in the local UcceConfig group on the Distributor machines.',
        'เปิด Windows Computer Management แล้วตรวจว่าบัญชีที่มีปัญหาอยู่ในกลุ่ม UcceConfig บนเครื่อง Distributor หรือไม่')),
    probe('computer-management',
      text('View Local Users and Groups → Groups → UcceConfig on the relevant Distributors. Compare membership with an approved configuration operator.',
        'ดู Local Users and Groups → Groups → UcceConfig บน Distributor ที่เกี่ยวข้อง แล้วเทียบสมาชิกกับบัญชี Configuration ที่ได้รับอนุมัติ'),
      text('The affected operator is missing from the local UcceConfig group on the Distributor in this exercise.',
        'ในแบบฝึกนี้ บัญชีที่มีปัญหาไม่อยู่ในกลุ่ม UcceConfig บน Distributor'),
      text('Record the Distributor and the group comparison for the access owner. After an approved access correction, retest the original workflow.',
        'บันทึกชื่อ Distributor และผลเทียบกลุ่มให้ผู้ดูแลสิทธิ์ หลังแก้สิทธิ์ตามขั้นตอนที่อนุมัติแล้วค่อยทดสอบงานเดิม')),
    probe('portico',
      text('Inspect the application processes and existing Distributor logs during the failing Save.',
        'ดู Application Process และ Distributor Log เดิมในช่วงที่กด Save ไม่ผ่าน'),
      text('The Distributor process stays up. The access error affects one operator.',
        'Distributor Process ยังทำงาน และพบ Access Error กับบัญชีเดียว'),
      text('Compare operator group membership in Windows Computer Management with a working authorized account.',
        'ใช้ Windows Computer Management เทียบสมาชิกกลุ่มของบัญชีที่มีปัญหากับบัญชีที่มีสิทธิ์และใช้งานได้')),
    healthyLogger,
    healthyPg,
  ],
  choices: [
    { id: 'distributor', label: text('Distributor service unavailable to all users', 'Distributor ใช้งานไม่ได้กับทุกบัญชี') },
    { id: 'ucceconfig', label: text('Missing local UcceConfig membership', 'บัญชีไม่อยู่ในกลุ่ม UcceConfig บน Distributor') },
    { id: 'cti', label: text('Agent PG lost its CTI connection', 'Agent PG ขาดการเชื่อมต่อ CTI') },
  ],
  answerId: 'ucceconfig',
  explanation: text('An authorized operator can save through the same Distributor. The failing operator lacks the UcceConfig membership required for this configuration workflow.',
    'ผู้ดูแลที่มีสิทธิ์บันทึกผ่าน Distributor ตัวเดิมได้ และบัญชีที่มีอาการไม่อยู่ในกลุ่ม UcceConfig ที่ใช้สำหรับงานแก้ Configuration นี้'),
}

const finesseGadget: DiagnosticIncident = {
  id: 'finesse-gadget-missing',
  title: text('Finesse Live Data Gadget missing', 'Gadget ใน Finesse หาย'),
  symptom: text('Agents in one team lose the Live Data gadget after a team change. They can still sign in, answer calls, and use call controls. Other teams still see the gadget.',
    'Agent ทีมหนึ่งไม่เห็น Live Data Gadget หลังเปลี่ยน Team แต่ยัง Sign in รับสาย และกดควบคุมสายได้ ทีมอื่นยังเห็น Gadget'),
  probes: [
    probe('desktop-layout',
      text('Compare Default Desktop Layout with Team Resources → Desktop Layout for the affected team and Agent role.',
        'เทียบ Default Desktop Layout กับ Team Resources → Desktop Layout ของทีมที่พบอาการ โดยดูใน Role Agent'),
      text('The affected team uses Override System Default. Its Agent layout omits the Live Data gadget that appears in the default layout.',
        'ทีมที่มีอาการเปิด Override System Default และ Agent Layout ของทีมไม่มี Live Data Gadget ที่อยู่ใน Default Layout'),
      text('Use Browser DevTools to confirm the request difference. Give the layout owner the team, role, and exact missing gadget entry.',
        'ใช้ Browser DevTools เทียบ Request แล้วส่งชื่อ Team, Role และรายการ Gadget ที่ขาดให้ผู้ดูแล Layout')),
    probe('browser',
      text('Compare Network activity for the affected team and a working team while they sign in and open the same tab.',
        'เทียบ Network Request ของทีมที่มีอาการกับทีมปกติ ขณะ Sign in และเปิดแท็บเดียวกัน'),
      text('The working team requests the Live Data gadget. The affected team never requests it in this exercise.',
        'ทีมปกติส่ง Request ไปยัง Live Data Gadget ส่วนทีมที่มีอาการไม่มี Request ของ Gadget นี้'),
      text('Check the team-specific Desktop Layout and role before investigating a CUIC reachability error.',
        'ตรวจ Desktop Layout และ Role ของทีมนั้นก่อนตามปัญหาการเข้าถึง CUIC')),
    probe('team-performance',
      text('Check the Team Performance view and confirm that normal Agent state changes still arrive.',
        'ดู Team Performance แล้วตรวจว่าสถานะ Agent ยังเปลี่ยนตามปกติ'),
      text('Agent State and call events update for the affected team.',
        'Agent State และ Call Event ของทีมที่มีอาการยังอัปเดต'),
      text('Compare the Team Desktop Layout with a working team. The symptom is scoped to one gadget.',
        'เทียบ Team Desktop Layout กับทีมที่ใช้งานได้ อาการนี้เกิดเฉพาะ Gadget หนึ่งรายการ')),
    healthyPg,
    probe('portico',
      text('Check for PG process interruption in the existing UCCE logs at the time of the report.',
        'ดู Log ของ UCCE ที่มีอยู่แล้วว่ามี PG Process สะดุดในเวลาที่แจ้งอาการหรือไม่'),
      text('No PG process interruption appears in the exercise. The Finesse issue is limited to one team.',
        'ในแบบฝึกไม่พบ PG Process สะดุด และอาการ Finesse จำกัดอยู่ทีมเดียว'),
      text('Open Finesse Administration and compare the team’s effective layout for the Agent role.',
        'เปิด Finesse Administration แล้วเทียบ Layout ที่ทีมใช้งานจริงสำหรับ Role Agent')),
  ],
  choices: [
    { id: 'agent-pg', label: text('Active Agent PG failure', 'Agent PG ที่ Active ขัดข้อง') },
    { id: 'cuic', label: text('CUIC unavailable to all teams', 'ทุกทีมเข้า CUIC ไม่ได้') },
    { id: 'team-layout', label: text('Team layout override omits the Live Data gadget', 'Team Layout Override ไม่มี Live Data Gadget') },
  ],
  answerId: 'team-layout',
  explanation: text('The affected team’s Agent layout omits the gadget. The browser never requests it, while calls and agent state remain healthy.',
    'Agent Layout ของทีมไม่มี Gadget นี้ เบราว์เซอร์จึงไม่ส่ง Request ไปโหลด ขณะที่ Call Control และ Agent State ยังทำงาน'),
}

type FaultPlan = { title: LocalizedText; probes: readonly DiagnosticProbe[]; explanation: LocalizedText }

function faultProbe(fault: FailureCase, index: number, toolId: string, next: LocalizedText): DiagnosticProbe {
  const check = fault.checks[index]!
  return probe(toolId, check.label, check.finding, next)
}

function plans(fault: FailureCase): FaultPlan {
  const fromCheck = (index: number, toolId: string, next: LocalizedText) => faultProbe(fault, index, toolId, next)
  switch (fault.id) {
    case 'agent-pg-a':
      return {
        title: text('Phone audio works but desktop controls stop', 'คุยได้แต่ปุ่มควบคุมสายหยุด'),
        probes: [
          fromCheck(0, 'team-performance', text('Compare phone registration and CTI on Unified CM.', 'ตรวจ Phone Registration และ CTI บน Unified CM')),
          fromCheck(1, 'rtmt', text('Compare the PG pair with OPCTest status.', 'ใช้ OPCTest status เทียบ PG ทั้งสองฝั่ง')),
          fromCheck(2, 'opc', text('Compare the CTI reconnect time with the desktop error. Confirm call controls recover on Side B.', 'เทียบเวลา CTI เชื่อมกลับกับ Error บน Desktop แล้วตรวจว่าปุ่มกลับมาเมื่อฝั่ง B รับงาน')),
        ],
        explanation: fault.assumption,
      }
    case 'vru-pg-a':
      return {
        title: text('IVR treatment changes unexpectedly', 'ปลายทาง IVR เปลี่ยนกลางสาย'),
        probes: [
          fromCheck(0, 'cvp', text('Compare the VRU PG state with OPCTest.', 'ใช้ OPCTest เทียบสถานะ VRU PG')),
          fromCheck(1, 'opc', text('Correlate the failover time with existing CVP and Gateway Survivability evidence.', 'เทียบเวลา Failover กับหลักฐานจาก CVP และ Gateway Survivability ที่มีอยู่')),
          fromCheck(2, 'gateway', text('Check CVP and ingress records to confirm which configured fallback actually handled the interrupted caller.', 'ใช้ข้อมูลจาก CVP และ Ingress ยืนยันว่าสายเดิมไปถึงปลายทางสำรองตัวไหน')),
        ],
        explanation: fault.assumption,
      }
    case 'router-a':
      return {
        title: text('New route requests pause', 'Route Request ของสายใหม่รอ'),
        probes: [
          fromCheck(0, 'rtmt', text('Compare the route requests and returned labels during the same time window.', 'ตาม Route Request และ Destination Label ในช่วงเวลาเดียวกัน')),
          fromCheck(1, 'cvp', text('Use Portico to inspect Router processes and the corresponding PG path.', 'ใช้ Portico ตรวจ Router Process และเส้นทาง PG ที่เกี่ยวข้อง')),
          fromCheck(2, 'portico', text('Confirm successful labels after the takeover and preserve the timestamp for correlation.', 'ยืนยันว่าฝั่งสำรองเริ่มตอบ Label พร้อมเก็บเวลาไว้เทียบหลักฐาน')),
        ],
        explanation: fault.assumption,
      }
    case 'logger-a':
      return {
        title: text('Historical data becomes stale', 'ข้อมูลย้อนหลังไม่อัปเดต'),
        probes: [
          fromCheck(1, 'report', text('Check Logger Node Manager state on both sides in Service Control.', 'ตรวจ Node Manager ของ Logger ทั้งสองฝั่งใน Service Control')),
          probe('service',
            text('Compare Logger Node Manager service state on Side A and Side B.', 'เทียบ State ของ Logger Node Manager ฝั่ง A และ B'),
            text('Logger-A Node Manager is running, but the report is still stale.', 'Node Manager ของ Logger-A ยังขึ้น Running แต่ Report ยังไม่อัปเดต'),
            text('Use Portico to inspect the Logger process and correlate replication logs.', 'เปิด Portico ดู Logger Process และเทียบ Replication Log')),
          fromCheck(2, 'portico', text('After recovery, check the newest HDS reporting interval and verify that it advances.', 'หลังระบบกลับมาให้ตรวจว่าช่วงข้อมูลล่าสุดใน HDS เดินต่อ')),
        ],
        explanation: fault.assumption,
      }
    case 'hds-a':
      return {
        title: text('A historical database stops responding', 'Report อ้างฐานข้อมูลย้อนหลังไม่ได้'),
        probes: [
          fromCheck(0, 'report', text('Inspect the failed report’s Historical Data Source.', 'ดู Historical Data Source ของ Report ที่รันไม่ได้')),
          fromCheck(1, 'data-source', text('Use existing Distributor/Logger evidence to distinguish database connectivity from stalled incoming data.', 'เทียบกับหลักฐานเดิมของ Distributor/Logger เพื่อแยกปัญหาฐานข้อมูลออกจากข้อมูลใหม่ที่หยุดไหล')),
          probe('portico',
            text('Inspect existing Distributor and Logger logs for database connectivity errors and recent records.', 'ตรวจ Distributor และ Logger Log เดิมว่ามี Database Connection Error หรือยังได้รับข้อมูลใหม่หรือไม่'),
            fault.checks[2]!.finding,
            text('Ask the database owner to verify the HDS service in the affected interval, then retest the CUIC Data Source.', 'ให้ผู้ดูแลฐานข้อมูลตรวจ HDS Service ในช่วงเกิดอาการ แล้วทดสอบ CUIC Data Source อีกครั้ง')),
        ],
        explanation: fault.assumption,
      }
    case 'cuic-a':
      return {
        title: text('One reporting URL fails to open', 'เข้าเว็บ Reporting ฝั่งหนึ่งไม่ได้'),
        probes: [
          fromCheck(0, 'rtmt', text('Compare the reporting URLs of both CUIC nodes.', 'เทียบ URL Reporting ของ CUIC ทั้งสองฝั่ง')),
          fromCheck(1, 'browser', text('Run the same report from the reachable CUIC node.', 'ลองรัน Report เดียวกันจาก CUIC ที่ยังเข้าได้')),
          fromCheck(2, 'report', text('Review the unavailable node’s existing CUIC service logs and retest its direct URL after recovery.', 'ดู CUIC Service Log เดิมของ Node ที่เข้าไม่ได้ แล้วทดสอบ URL ตรงหลังระบบกลับมา')),
        ],
        explanation: fault.assumption,
      }
    default:
      throw new Error(`Missing diagnostic practice for failure "${fault.id}"`)
  }
}

export function createUccePractice(faults: readonly FailureCase[]): DiagnosticPractice {
  const choices = faults.map(fault => ({ id: fault.id, label: text(fault.title, fault.title) }))
  const faultIncidents = faults.map((fault): DiagnosticIncident => ({
    id: fault.id,
    ...plans(fault),
    symptom: fault.symptom,
    choices,
    answerId: fault.id,
    failureId: fault.id,
  }))

  return { tools, incidents: [reports, agentConfig, finesseGadget, ...faultIncidents] }
}
