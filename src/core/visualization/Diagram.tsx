import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Icon } from '../../shared/Icon'
import type { DiagramHighlight } from '../topology/call-flow-mapping'
import type { TopologyGraph, TopologySelection } from '../topology/graph'
import type { ArchitectureView, DiagramNode, Point } from '../topology/types'
import { linkStyles } from './linkStyles'

type Camera = Point & { zoom: number }
const initialCamera: Camera = { x: 0, y: 0, zoom: 1 }

function clamp(value: number, low: number, high: number) {
  return Math.min(Math.max(low, value), high)
}

function DiagramObject({ node, graph, selection, onSelect, layer, trace }: {
  node: DiagramNode; graph: TopologyGraph; selection: TopologySelection; onSelect(id: string): void; layer: string; trace?: DiagramHighlight
}) {
  const object = graph.getObject(node.objectId)
  const component = graph.components.get(object.component)!
  const traced = trace?.objectIds.has(object.id) ?? false
  const selected = !trace && selection.exact?.id === object.id
  const mapped = !trace && selection.mapped.has(object.id)
  const related = !trace && (selection.related.has(object.id) || (layer !== 'logical' && selection.projected.has(object.id)))
  const state = traced ? 'traced' : selected ? 'selected' : mapped ? 'mapped' : related ? 'related' : trace || selection.exact ? 'muted' : 'normal'
  const compact = node.variant === 'compact'
  const boundary = node.variant === 'boundary'

  function onKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelect(object.id)
  }

  return (
    <g className={`diagram-node node-${node.variant ?? 'card'} node-${state} tone-${component.accent}`}
      transform={`translate(${node.x} ${node.y})`} role="button" tabIndex={0} aria-label={object.name}
      aria-pressed={selected} onClick={() => onSelect(object.id)} onKeyDown={onKeyDown} data-object={object.id} data-step-participant={traced || undefined}>
      <title>{object.name}{traced ? ' · call step participant' : mapped && !selected ? ' · mapped object' : related ? ' · communication peer' : ''}</title>
      <rect className="node-bg" width={node.width} height={node.height} rx={compact ? 5 : 9} />
      {compact ? (
        <text className="node-label" x={node.width / 2} y={14.5} textAnchor="middle">{node.label ?? component.name}</text>
      ) : (
        <>
          <rect className="node-icon-bg" x={10} y={boundary ? 11 : 10} width={29} height={29} rx={6} />
          <Icon name={component.icon} x={16.5} y={boundary ? 17.5 : 16.5} size={16} className="node-icon" />
          <text className="node-label" x={47} y={boundary ? 23 : 21}>{node.label ?? component.name}</text>
          <text className="node-caption" x={47} y={boundary ? 37 : 36}>{node.caption ?? component.role}</text>
        </>
      )}
      {(traced || selected || mapped || related) && !compact && (
        <g className="node-indicator" transform={`translate(${node.width - 8} ${boundary ? 9 : 7})`}>
          <circle r={selected || traced ? 5.5 : 4} />
          {(selected || traced) && <path d="m-2 0 1.3 1.3 2.8-2.8" />}
        </g>
      )}
    </g>
  )
}

export function Diagram({ view, graph, selection, onSelect, expanded, onToggleFullscreen, trace }: {
  view: ArchitectureView
  graph: TopologyGraph
  selection: TopologySelection
  onSelect(id: string | null): void
  expanded: boolean
  trace?: DiagramHighlight & { label: string; participantLabel: string }
  onToggleFullscreen(): void
}) {
  const svg = useRef<SVGSVGElement>(null)
  const cameraRef = useRef(initialCamera)
  const [camera, setCamera] = useState(initialCamera)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ id: number; start: Point; camera: Camera; moved: boolean } | null>(null)

  function moveCamera(next: Camera) {
    const bounded = {
      zoom: next.zoom,
      x: clamp(next.x, -view.width / next.zoom * 0.86, view.width * 0.86),
      y: clamp(next.y, -view.height / next.zoom * 0.86, view.height * 0.86),
    }
    cameraRef.current = bounded
    setCamera(bounded)
  }

  function coordinates(clientX: number, clientY: number) {
    const element = svg.current
    const matrix = element?.getScreenCTM()
    if (!element || !matrix) return null
    const point = element.createSVGPoint()
    point.x = clientX
    point.y = clientY
    return point.matrixTransform(matrix.inverse())
  }

  function zoomTo(factor: number, anchor?: Point) {
    const current = cameraRef.current
    const zoom = clamp(current.zoom * factor, 0.65, 3)
    const target = anchor ?? { x: current.x + view.width / current.zoom / 2, y: current.y + view.height / current.zoom / 2 }
    moveCamera({ zoom, x: target.x - (target.x - current.x) * current.zoom / zoom, y: target.y - (target.y - current.y) * current.zoom / zoom })
  }

  useEffect(() => {
    const element = svg.current
    if (!element) return
    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      zoomTo(event.deltaY < 0 ? 1.12 : 1 / 1.12, coordinates(event.clientX, event.clientY) ?? undefined)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [view.width, view.height])

  function startPan(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('[data-object]')) return
    drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, camera: cameraRef.current, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pan(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    const deltaX = event.clientX - start.start.x
    const deltaY = event.clientY - start.start.y
    if (!start.moved && Math.hypot(deltaX, deltaY) < 4) return
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return
    start.moved = true
    setDragging(true)
    moveCamera({ zoom: start.camera.zoom, x: start.camera.x - deltaX / matrix.a, y: start.camera.y - deltaY / matrix.d })
  }

  function endPan(event: PointerEvent<SVGSVGElement>) {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
    if (event.type === 'pointerup' && !current.moved) onSelect(null)
  }

  function onCanvasKey(event: KeyboardEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget) {
      if (event.key === 'Escape') onSelect(null)
      return
    }
    const keys: Record<string, Point> = { ArrowUp: { x: 0, y: -35 }, ArrowDown: { x: 0, y: 35 }, ArrowLeft: { x: -35, y: 0 }, ArrowRight: { x: 35, y: 0 } }
    const shift = keys[event.key]
    if (shift) moveCamera({ ...camera, x: camera.x + shift.x, y: camera.y + shift.y })
    else if (event.key === '+' || event.key === '=') zoomTo(1.25)
    else if (event.key === '-') zoomTo(0.8)
    else if (event.key === '0' || event.key === 'Home') moveCamera(initialCamera)
    else if (event.key === 'Escape') onSelect(null)
    else return
    event.preventDefault()
  }

  const visibleCategories = new Set(view.connections.map(connection => graph.links.get(connection.linkId)!.category))
  const boundaries = view.nodes.filter(node => node.variant === 'boundary')
  const cards = view.nodes.filter(node => node.variant !== 'boundary')

  return (
    <section className="diagram-panel panel" aria-labelledby="diagram-title">
      <header className="diagram-header">
        <div className="diagram-title">
          <div className="diagram-heading"><Icon name="diagram" size={17} /><h2 id="diagram-title">{view.name}</h2></div>
          <p>{trace?.label ?? view.description}</p>
        </div>
        <div className="diagram-controls" aria-label="Diagram controls">
          <button aria-label="Zoom out" title="Zoom out" onClick={() => zoomTo(0.8)} disabled={camera.zoom <= 0.65}><Icon name="minus" size={16} /></button>
          <span aria-label="Zoom level">{Math.round(camera.zoom * 100)}%</span>
          <button aria-label="Zoom in" title="Zoom in" onClick={() => zoomTo(1.25)} disabled={camera.zoom >= 3}><Icon name="plus" size={16} /></button>
          <button className="reset-view" aria-label="Reset diagram view" title="Reset diagram view" onClick={() => moveCamera(initialCamera)}><Icon name="fit" size={16} /></button>
          <button className="fullscreen-toggle" data-fullscreen-toggle aria-pressed={expanded}
            aria-label={expanded ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={expanded ? 'Exit fullscreen (Esc)' : 'Enter fullscreen'}
            onClick={() => {
              if (!expanded) moveCamera(initialCamera)
              onToggleFullscreen()
            }}><Icon name={expanded ? 'collapse' : 'expand'} size={16} /></button>
        </div>
      </header>
      <div className={`diagram-surface${dragging ? ' is-dragging' : ''}`}>
        <svg ref={svg} className="diagram-svg" width={view.width} height={view.height} tabIndex={0}
          viewBox={`${camera.x} ${camera.y} ${view.width / camera.zoom} ${view.height / camera.zoom}`}
          role="group" aria-label={`${view.name} topology. Use arrow keys to pan, plus and minus to zoom, and Home to reset.`}
          onPointerDown={startPan} onPointerMove={pan} onPointerUp={endPan} onPointerCancel={endPan}
          onLostPointerCapture={endPan} onKeyDown={onCanvasKey}>
          {view.zones.map(zone => (
            <g key={zone.id} className={`diagram-zone zone-${zone.tone}`}>
              <rect x={zone.x} y={zone.y} width={zone.width} height={zone.height} rx={12} />
              <circle cx={zone.x + 20} cy={zone.y + 19} r={4} />
              <text className="zone-label" x={zone.x + 32} y={zone.y + 24}>{zone.label}</text>
              <text className="zone-caption" textAnchor="end" x={zone.x + zone.width - 15} y={zone.y + 24}>{zone.caption}</text>
            </g>
          ))}
          {boundaries.map(node => <DiagramObject key={node.objectId} node={node} graph={graph} selection={selection} onSelect={onSelect} layer={view.id} trace={trace} />)}
          <g className="diagram-connections" aria-hidden="true">
            {view.connections.map(connection => {
              const link = graph.links.get(connection.linkId)!
              const active = trace ? trace.linkIds.has(link.id) : selection.linkIds.has(link.id)
              const className = `diagram-link link-${linkStyles[link.category]} ${active ? 'link-active' : trace || selection.exact ? 'link-muted' : ''}`
              return (
                <polyline key={link.id} data-link={link.id} data-step-link={trace && active || undefined} points={connection.points.map(point => `${point.x},${point.y}`).join(' ')}
                  className={className}><title>{link.category} · {link.description}</title></polyline>
              )
            })}
          </g>
          {view.annotations?.map(annotation => <text key={`${annotation.x}-${annotation.y}`} className="diagram-annotation" x={annotation.x} y={annotation.y} textAnchor="middle">{annotation.text}</text>)}
          {cards.map(node => <DiagramObject key={node.objectId} node={node} graph={graph} selection={selection} onSelect={onSelect} layer={view.id} trace={trace} />)}
        </svg>
      </div>
      <footer className="diagram-footer">
        <div className="diagram-legend" aria-label="Diagram legend">
          <span className="legend-title">Legend</span>
          {[...visibleCategories].map(category => (
            <span key={category} className="legend-item">
              <svg width="18" height="8" aria-hidden="true"><path className={`diagram-link link-${linkStyles[category]}`} d="M1 4h16" /></svg>
              {category}
            </span>
          ))}
          {trace ? (
            <span className="legend-item"><span className="legend-traced" />{trace.participantLabel}</span>
          ) : (
            <>
              <span className="legend-item"><span className="legend-mapped" />Mapped object</span>
              <span className="legend-item"><span className="legend-related" />Communication peer</span>
            </>
          )}
        </div>
        <div className="diagram-help"><Icon name="pan" size={14} /> Drag the canvas to pan</div>
      </footer>
    </section>
  )
}
