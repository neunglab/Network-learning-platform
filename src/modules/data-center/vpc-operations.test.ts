import { describe, expect, it } from 'vitest'
import { buildSnapshot, checkOutput, faultSnapshot, sampleFlow } from './vpc-operations'

describe('Nexus vPC operations', () => {
  it('does not forward on the host bundle until configuration, adjacency and consistency are checked', () => {
    expect(buildSnapshot('member')).toMatchObject({ keepalive: true, peerLink: false, hostBundle: false })
    expect(buildSnapshot('discover')).toMatchObject({ adjacency: true, consistency: false, hostBundle: false })
    expect(buildSnapshot('consistency')).toMatchObject({ consistency: true, hostBundle: false })
    expect(buildSnapshot('lacp').hostBundle).toBe(true)
  })

  it('shows that unreachable keepalive blocks initial bring-up', () => {
    expect(checkOutput('keepalive', 'A', 'keepalive').join(' ')).toContain('Peer is not reachable')
    expect(faultSnapshot('keepalive', 'B').peerLink).toBe(false)
    expect(sampleFlow(10, 'keepalive').result).toBe('waiting')
  })

  it('shows directional VLAN findings and retains forwarding in consistent VLAN 20', () => {
    expect(checkOutput('vlan', 'A', 'consistency')[2]).toContain('10,20       20')
    expect(checkOutput('vlan', 'B', 'consistency')[2]).toContain('20          10,20')
    expect(faultSnapshot('vlan', 'B')).toMatchObject({ hostBundle: true, vlans: '20' })
    expect(sampleFlow(10, 'vlan')).toMatchObject({ result: 'blocked', path: [] })
    expect(sampleFlow(20, 'vlan').result).toBe('delivered')
  })

  it('suspends only the secondary member while keepalive stays up', () => {
    expect(faultSnapshot('peer-link', 'A')).toMatchObject({ keepalive: true, peerLink: false, hostBundle: true })
    expect(checkOutput('peer-link', 'B', 'bundle').join(' ')).toContain('suspended')
    expect(sampleFlow(10).edge).toBe('B')
    expect(sampleFlow(10, 'peer-link').edge).toBe('A')
  })
})
