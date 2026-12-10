import { describe, expect, it } from 'vitest'
import { ciscoUcce } from '..'

const { thaiCopy, topology, callScenario } = ciscoUcce
const thaiCharacters = /[\u0e00-\u0e7f]/

describe('Thai learning content', () => {
  it('covers each component and relationship in the inspector', () => {
    expect(Object.keys(thaiCopy!.components).sort()).toEqual(topology.components.map(component => component.id).sort())
    expect(Object.keys(thaiCopy!.connections).sort()).toEqual(topology.links.map(link => link.id).sort())

    for (const component of topology.components) {
      const copy = thaiCopy!.components[component.id]!
      expect(copy.responsibilities).toHaveLength(component.responsibilities.length)
      for (const text of [copy.description, copy.deployment, copy.redundancy, copy.troubleshooting, ...copy.responsibilities]) {
        expect(text).toMatch(thaiCharacters)
      }
    }

    for (const copy of Object.values(thaiCopy!.connections)) expect(copy).toMatch(thaiCharacters)
  })

  it('covers each Call Flow step and transmission using the original scenario IDs', () => {
    const copy = thaiCopy!.callScenario!
    expect(Object.keys(copy.steps).sort()).toEqual(callScenario!.steps.map(step => step.id).sort())
    for (const step of callScenario!.steps) {
      const entry = copy.steps[step.id]!
      expect(entry.description).toMatch(thaiCharacters)
      expect(entry.callerExperience).toMatch(thaiCharacters)
      expect(Object.keys(entry.transmissions).sort()).toEqual(step.transmissions.map(transmission => transmission.routeId).sort())
    }
    expect(copy.steps['route-request']!.description).toContain('VRU PG')
    expect(copy.steps.connected!.description).toContain('RTP')
  })
})
