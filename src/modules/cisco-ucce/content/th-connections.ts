const perSide = {
  'route-log': 'Router ส่งข้อมูลให้ Logger ของ Side เดียวกัน เส้นนี้แสดงการสื่อสารของ Application ภายใน Rogger Guest',
  'route-pg': 'Central Controller และ PG แลกเปลี่ยน Route Request, Destination Label และสถานะของอุปกรณ์ปลายทาง ตัวอย่างนี้แสดงการเชื่อมต่อภายใน Side เดียว',
  'pg-cvp': 'VRU PG แลกเปลี่ยนคำสั่ง Routing และ IVR Treatment กับ Unified CVP Call Server',
  'pg-cucm': 'Agent PG เชื่อมกับ Unified CM ผ่าน CTI Manager เพื่อติดตามและควบคุมการโทรของ Agent',
  'pg-finesse': 'Finesse ใช้ CTI Server ของ Agent PG เพื่อรับสถานะ Agent และ Call Event',
  'cvp-cucm': 'CVP และ Unified CM อยู่ในเส้นทาง SIP Call Control แผนภาพย่ออุปกรณ์ SIP Routing ที่อาจอยู่ระหว่างทางไว้',
  'logger-aw': 'Logger ส่ง Configuration และ Real-Time Data ไปยัง Administration & Data Server ผ่าน Message Delivery Subsystem (MDS)',
  'logger-hds': 'Logger ทำ Replication ข้อมูลรายงานย้อนหลังไปยัง HDS ที่จับคู่กัน',
  'finesse-aw': 'Finesse ใช้ฐานข้อมูล AW สำหรับ Authentication แผนภาพแสดงการเชื่อมต่อกับ AW ใน Side เดียวเป็นตัวอย่าง',
  'hds-cuic': 'CUIC ดึงข้อมูลรายงานย้อนหลังจาก Data Source ที่ตั้งค่าไว้ เส้นนี้แสดง HDS ใน Side เดียวเป็นตัวอย่าง',
  'host-visible': 'ตัวอย่าง Host Uplink ไปยังเครือข่ายองค์กรที่ใช้รับส่ง Traffic ของบริการทั่วไป',
  'host-private': 'ตัวอย่าง Core Uplink สำหรับซิงก์ข้อมูลผ่าน Private Network ของ Unified CCE Component ที่เกี่ยวข้อง',
}

export const thaiConnections: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(perSide).flatMap(([id, copy]) => [[`${id}-a`, copy], [`${id}-b`, copy]])),
  'router-sync': 'Router ทั้งสอง Side ซิงก์ข้อมูลผ่าน Private Network เพื่อให้ตัดสินใจ Routing สอดคล้องกันและรองรับ Recovery',
  'pg-sync': 'PG ทั้งสอง Side ใช้ Private Network ประสานการประมวลผลและสถานะ Standby',
  'ingress-cvp': 'Ingress ส่ง SIP Signaling ของสายเข้าไปยัง CVP Call Server ตัวอย่างจริงอาจมีอุปกรณ์ SIP Routing อยู่ระหว่างทาง',
  'agent-finesse': 'เบราว์เซอร์ของ Agent เชื่อมกับ Finesse Node เพื่อจัดการ Session และคำสั่งบน Desktop แผนภาพแสดงเส้นทางหนึ่ง Side เป็นตัวอย่าง',
  'ingress-visible': 'แสดงการเชื่อมต่อของ Voice Gateway เข้ากับเครือข่ายองค์กร',
  'agent-visible': 'Browser Endpoint เข้าถึงบริการ Finesse ผ่านเครือข่ายองค์กร',
}
