import type { Language } from '../core/module-registry/translations'

export const languageStorageKey = 'network-atlas-language'

export function initialLanguage(): Language {
  try {
    return localStorage.getItem(languageStorageKey) === 'th' ? 'th' : 'en'
  } catch {
    return 'en'
  }
}

export const labels = {
  en: {
    preferences: {
      fontSize: 'Font size', sizes: { small: 'Small', medium: 'Medium', large: 'Large' },
      showSidebar: 'Show sidebar', hideSidebar: 'Hide sidebar',
    },
    overview: {
      title: 'Component Overview',
      intro: (name: string) => `Explore the application roles, deployment groups and infrastructure in ${name}.`,
      components: 'Components',
      search: 'Search components',
      empty: 'No components match your search.',
      inspect: 'Inspect',
      show: 'Show selected object in architecture',
    },
    inspector: {
      title: 'Component details', clear: 'Clear selection', viewConnections: 'View connections',
      responsibilities: 'Responsibilities', mapping: 'Cross-view mapping', connections: 'Connections',
      connectionsEmpty: 'Communication paths appear on the relevant application roles or network objects.',
      example: 'Educational example', reference: 'Cisco reference', redundancy: 'Redundancy',
      troubleshooting: 'Troubleshooting', references: 'Technical references',
      select: 'Select a component', selectHelp: 'Choose an object to see what it does, where it runs and what it communicates with.',
    },
    flow: {
      playback: 'Call flow playback', play: 'Play', stop: 'Stop', previous: 'Previous', next: 'Next', restart: 'Restart',
      current: 'Current call flow step', step: (index: number, count: number) => `Step ${index} of ${count}`,
      caller: 'What the caller experiences', traffic: 'Active traffic', reference: 'Cisco reference',
      steps: 'Call flow steps', diagram: 'Call flow diagram',
      enterFullscreen: 'Enter fullscreen', exitFullscreen: 'Exit fullscreen',
    },
  },
  th: {
    preferences: {
      fontSize: 'ขนาดตัวอักษร', sizes: { small: 'เล็ก', medium: 'กลาง', large: 'ใหญ่' },
      showSidebar: 'แสดงเมนูซ้าย', hideSidebar: 'ซ่อนเมนูซ้าย',
    },
    overview: {
      title: 'ภาพรวม Component',
      intro: (name: string) => `ดูหน้าที่ของ Application วิธีวาง Deployment และ Infrastructure ของ ${name}`,
      components: 'รายการ Component',
      search: 'ค้นหา Component',
      empty: 'ไม่พบ Component ที่ตรงกับคำค้น',
      inspect: 'ดูรายละเอียด',
      show: 'แสดง Component ที่เลือกในแผนภาพ',
    },
    inspector: {
      title: 'รายละเอียด Component', clear: 'ล้างรายการที่เลือก', viewConnections: 'ดูการเชื่อมต่อ',
      responsibilities: 'หน้าที่หลัก', mapping: 'ตำแหน่งในแต่ละ View', connections: 'การเชื่อมต่อ',
      connectionsEmpty: 'ดูเส้นทางสื่อสารได้จาก Application Role หรือ Network Object ที่เกี่ยวข้อง',
      example: 'ตัวอย่างเพื่อการเรียนรู้', reference: 'เอกสารอ้างอิง Cisco', redundancy: 'การทำงานสำรอง (Redundancy)',
      troubleshooting: 'แนวทาง Troubleshooting', references: 'เอกสารอ้างอิงทางเทคนิค',
      select: 'เลือก Component', selectHelp: 'เลือกอุปกรณ์เพื่อดูหน้าที่ ตำแหน่งที่รัน และระบบที่สื่อสารด้วย',
    },
    flow: {
      playback: 'ควบคุมการเล่น Call Flow', play: 'เล่น', stop: 'หยุด', previous: 'ก่อนหน้า', next: 'ถัดไป', restart: 'เริ่มใหม่',
      current: 'ขั้นปัจจุบันของ Call Flow', step: (index: number, count: number) => `ขั้นที่ ${index} จาก ${count}`,
      caller: 'สิ่งที่ผู้โทรได้รับ', traffic: 'Traffic ในขั้นนี้', reference: 'เอกสารอ้างอิง Cisco',
      steps: 'ขั้นตอน Call Flow', diagram: 'แผนภาพ Call Flow',
      enterFullscreen: 'เปิดเต็มจอ', exitFullscreen: 'ออกจากเต็มจอ',
    },
  },
} as const
