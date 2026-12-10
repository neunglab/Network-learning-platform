import type { LinkCategory } from '../topology/types'

export const linkStyles: Record<LinkCategory, string> = {
  'Routing control': 'routing',
  'Application signaling': 'signaling',
  'Data replication': 'replication',
  'Private synchronization': 'private',
  'Agent communication': 'agent',
  Reporting: 'reporting',
  Management: 'management',
  'Network connectivity': 'physical',
}
