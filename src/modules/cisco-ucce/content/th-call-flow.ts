import type { ScenarioCopy } from '../../../core/module-registry/translations'

export const thaiCallFlow: ScenarioCopy = {
  title: 'สายจากภายนอก → IVR → Agent',
  description: 'ติดตามสายเข้า SIP หนึ่งสาย ผ่าน Unified CVP และ Unified CCE ไปถึงโทรศัพท์ของ Agent',
  scope: 'ตัวอย่าง Comprehensive Call Flow ของรุ่น 12.6(2) ใช้ SIP Trunk และ Voice Browser หนึ่งตัว เมื่อจบ IVR มี Agent ว่างรับสาย และ RTP วิ่งโดยตรงจาก Ingress Gateway ไปยังโทรศัพท์ Agent แผนภาพย่อ SIP Proxy และการสื่อสารกับ VXML Application ไว้',
  steps: {
    arrive: {
      title: 'สายเข้าถึง Voice Gateway',
      description: 'ผู้ให้บริการส่ง SIP INVITE มาที่ Ingress Voice Gateway หมายเลขที่ผู้โทรกดใช้ระบุบริการ Contact Center ที่ต้องการติดต่อ',
      callerExperience: 'ผู้โทรกดหมายเลขของ Contact Center',
      transmissions: { 'carrier-ingress': 'SIP INVITE ของสายเข้า' },
    },
    forward: {
      title: 'Ingress ส่ง SIP INVITE ไปยัง Unified CVP',
      description: 'Ingress Gateway ส่ง SIP INVITE ไปที่ Unified CVP Call Server ซึ่งเป็นจุดเริ่ม Call Control ในกรณีนี้',
      callerExperience: 'ผู้โทรรอให้ระบบรับสาย',
      transmissions: { 'ingress-cvp': 'ส่ง SIP INVITE ไปยัง Call Server' },
    },
    'route-request': {
      title: 'CVP ส่งคำขอ Routing',
      description: 'Unified CVP ส่งคำขอ Routing ผ่าน VRU PG ไปยัง UCCE Router จากนั้น Router รัน Routing Script ตามหมายเลขที่ผู้โทรกดและ Call Type เพื่อเลือกขั้นตอนถัดไปของสาย',
      callerExperience: 'Unified CCE กำลังเลือกว่าจะให้สายเข้าสู่ขั้นตอนใดก่อน',
      transmissions: { 'cvp-pg': 'ส่ง Route Request', 'pg-router': 'ขอให้ Router รัน Routing Script' },
    },
    'ivr-label': {
      title: 'UCCE ส่งปลายทาง IVR กลับ',
      description: 'ขั้น Send to VRU ใน Routing Script ส่ง Network VRU Label กลับผ่าน VRU PG แล้ว CVP ใช้ Label นั้นเพื่อสร้าง Call Leg ไปยัง Voice Browser',
      callerExperience: 'ระบบกำลังเตรียม IVR Session',
      transmissions: { 'pg-router': 'ส่ง Network VRU Label และ Correlation ID', 'cvp-pg': 'ส่ง VRU Label ให้ CVP' },
    },
    'ivr-signaling': {
      title: 'CVP เปิด Call Leg ไปยัง IVR',
      description: 'CVP ส่ง SIP INVITE ไปยัง Voice Browser จากนั้น Voice Browser และบริการ CVP VXML ประสานงานเพื่อเล่นข้อความและรับ Input จากผู้โทร',
      callerExperience: 'ระบบกำลังเตรียมเมนูต้อนรับ',
      transmissions: { 'cvp-ivr': 'ส่ง SIP INVITE ไปยัง Voice Browser' },
    },
    'ivr-media': {
      title: 'ผู้โทรได้ยินข้อความจาก IVR',
      description: 'Voice Browser เล่นข้อความ IVR โดยในตัวอย่างนี้เสียงวิ่งผ่าน RTP ระหว่าง Ingress Gateway กับ Voice Browser',
      callerExperience: 'ผู้โทรได้ยินข้อความต้อนรับและเลือกเมนู',
      transmissions: { 'ingress-ivr': 'เสียง IVR ระหว่าง Ingress Gateway กับ Voice Browser' },
    },
    'agent-label': {
      title: 'UCCE เลือก Agent ที่ว่าง',
      description: 'หลังจบ IVR ระบบใช้ Routing Script เลือก Agent ที่ว่างและส่ง Destination Label กลับไปยัง CVP ผ่าน VRU PG เมื่อส่งต่อสาย CVP จะปิด Call Leg ของ Voice Browser',
      callerExperience: 'สายออกจาก IVR และถูกส่งต่อไปยัง Agent',
      transmissions: { 'pg-router': 'ส่ง Label ของ Agent ที่เลือกกลับ', 'cvp-pg': 'ส่งปลายทาง Agent ให้ CVP' },
    },
    ring: {
      title: 'Unified CM ทำให้โทรศัพท์ Agent ดัง',
      description: 'CVP ใช้ Agent Label ส่ง SIP Signaling ไปทาง Unified CM จากนั้น Unified CM แจ้งสายเข้าไปยังโทรศัพท์ SIP ที่ลงทะเบียนไว้ในตัวอย่างนี้',
      callerExperience: 'ผู้โทรอาจได้ยินเสียง Ringback ระหว่างที่โทรศัพท์ Agent ดัง',
      transmissions: { 'cvp-cucm': 'ส่ง SIP Signaling ไปยัง Agent ที่เลือก', 'cucm-phone': 'แจ้งสายเข้าที่โทรศัพท์ SIP' },
    },
    connected: {
      title: 'Agent รับสายและเริ่มสนทนา',
      description: 'เมื่อ Agent รับสาย RTP ในตัวอย่างนี้วิ่งระหว่าง Ingress Gateway กับโทรศัพท์ Agent ส่วน CVP และ Unified CM ยังดูแล Call Signaling',
      callerExperience: 'ผู้โทรและ Agent สนทนากันได้ทั้งสองทาง',
      transmissions: { 'ingress-phone': 'เสียงสนทนาสองทางผ่าน RTP' },
    },
  },
}
