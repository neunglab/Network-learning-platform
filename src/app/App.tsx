import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { ModuleRepository } from '../core/data-access/modules'
import type { ModuleDefinition, ModuleMetadata } from '../core/module-registry/registry'
import { highlightCallStep, mapCallStep } from '../core/topology/call-flow-mapping'
import { createGraph } from '../core/topology/graph'
import type { ViewId } from '../core/topology/types'
import { Diagram } from '../core/visualization/Diagram'
import { Icon } from '../shared/Icon'
import { RoutingLab } from '../modules/routing-policy/RoutingLab'
import { CallFlow } from './CallFlow'
import { CallFlowMapping, MappingTracePanel } from './CallFlowMapping'
import { FailureLab } from './FailureLab'
import { Inspector } from './Inspector'
import { mappingLabels } from './mapping-labels'
import { FontSizePicker } from './FontSizePicker'
import { fontSizeStorageKey, initialFontSize, initialSidebarHidden, sidebarStorageKey } from './preferences'
import { initialLanguage, labels, languageStorageKey } from './language'

const SwitchingLab = lazy(() => import('../modules/switching-vlans/SwitchingLab'))
const DataCenterLab = lazy(() => import('../modules/data-center/DataCenterLab'))

type Page = 'dashboard' | 'components' | 'architecture' | 'about'
type Theme = 'light' | 'dark'

const pages: Record<Page, string> = {
  dashboard: 'Dashboard', components: 'Component Overview', architecture: 'Architecture Views', about: 'About',
}
const workspaceLabels = {
  'routing-lab': { icon: 'route', title: 'Routing Lab', link: 'Open Routing Lab', version: 'IPv4 · Routing & Redistribution' },
  'switching-lab': { icon: 'network', title: 'Switching Lab', link: 'Open Switching Lab', version: 'Ethernet · VLAN & Trunk Lab' },
  'data-center-lab': { icon: 'server', title: 'Data Center Lab', link: 'Open Data Center Lab', version: 'Fabric · High Availability' },
} as const
const viewIcons = { logical: 'diagram', deployment: 'layers', physical: 'server' } as const

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('network-atlas-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* Storage can be unavailable in private browsing. */ }
  return 'light'
}

function Sidebar({ modules, module, page, onPage, onModule, open }: {
  modules: readonly ModuleMetadata[]
  module: ModuleDefinition
  page: Page
  onPage(page: Page): void
  onModule(id: string): void
  open: boolean
}) {
  const categories = new Set(modules.map(item => item.category))

  return (
    <aside id="site-sidebar" className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <button className="brand" onClick={() => onPage('dashboard')} aria-label="Network Atlas dashboard">
        <span className="brand-icon"><Icon name="network" size={22} /></span>
        <span><strong>Network Atlas</strong><small>Technical learning platform</small></span>
      </button>

      <nav aria-label="Main navigation" className="side-navigation">
        <button className={`sidebar-link ${page === 'dashboard' ? 'active' : ''}`} onClick={() => onPage('dashboard')} aria-current={page === 'dashboard' ? 'page' : undefined}>
          <Icon name="grid" size={17} /> Dashboard
        </button>
        <div className="sidebar-divider" />
        {[...categories].map(category => (
          <div key={category} className="nav-category">
            <h2>{category}</h2>
            {modules.filter(item => item.category === category).map(item => (
              <div key={item.id}>
                <button className="module-link" onClick={() => onModule(item.id)}
                  aria-current={item.workspace && item.id === module.metadata.id && page === 'architecture' ? 'page' : undefined}>
                  <span className="module-icon"><Icon name={item.workspace ? workspaceLabels[item.workspace].icon : 'headset'} size={15} /></span>
                  <span>{item.name}</span>
                  {!item.workspace && <Icon name="chevron" size={14} className="module-arrow" />}
                </button>
                {item.id === module.metadata.id && !item.workspace && (
                  <div className="module-navigation">
                    <button className={`sidebar-link ${page === 'components' ? 'active' : ''}`} aria-current={page === 'components' ? 'page' : undefined} onClick={() => onPage('components')}>
                      <Icon name="book" size={16} /> Component Overview
                    </button>
                    <button className={`sidebar-link ${page === 'architecture' ? 'active' : ''}`} aria-current={page === 'architecture' ? 'page' : undefined} onClick={() => onPage('architecture')}>
                      <Icon name="diagram" size={16} /> Architecture Views
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button className={`sidebar-link ${page === 'about' ? 'active' : ''}`} onClick={() => onPage('about')} aria-current={page === 'about' ? 'page' : undefined}>
          <Icon name="info" size={17} /> About this project
        </button>
        <div className="sidebar-divider" />
        <span className="version"><span /> {module.metadata.workspace ? workspaceLabels[module.metadata.workspace].version : module.failureLab ? 'Milestone 3 · Failure Simulation' : module.callScenario ? 'Milestone 2 · Call Flow' : 'Milestone 1 · v0.1.0'}</span>
      </div>
    </aside>
  )
}

function ModuleNotes({ module }: { module: ModuleDefinition }) {
  return <div className="notes-grid">{module.notes.map(note => (
    <article key={note.title} className="panel note"><h3>{note.title}</h3><p>{note.text}</p></article>
  ))}</div>
}

export function App({ repository, modules, initialModule, onLogout }: {
  onLogout(): void; repository: ModuleRepository; modules: readonly ModuleMetadata[]; initialModule: ModuleDefinition
}) {
  const [module, setModule] = useState(initialModule)
  const [page, setPage] = useState<Page>('architecture')
  const [learningView, setLearningView] = useState<'architecture' | 'flow' | 'mapping' | 'failure'>('architecture')
  const [mappingIndex, setMappingIndex] = useState(0)
  const [traceActive, setTraceActive] = useState(false)
  const [viewId, setViewId] = useState<ViewId>(module.defaultView)
  const [selectedId, setSelectedId] = useState(module.defaultSelection)
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [language, setLanguage] = useState(initialLanguage)
  const [query, setQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarHidden, setSidebarHidden] = useState(initialSidebarHidden)
  const [fontSize, setFontSize] = useState(initialFontSize)
  const [expanded, setExpanded] = useState(false)
  const architectureWorkspace = useRef<HTMLDivElement>(null)
  const wasExpanded = useRef(false)
  const wantsFullscreen = useRef(false)
  const [error, setError] = useState('')
  const graph = useMemo(() => createGraph(module.topology), [module])
  const selection = useMemo(() => graph.selection(selectedId), [graph, selectedId])
  const view = module.views.find(item => item.id === viewId)!
  const { metadata, callScenario, failureLab } = module
  const activeScenario = learningView === 'flow' ? callScenario : undefined
  const activeMapping = learningView === 'mapping' ? callScenario : undefined
  const activeLab = learningView === 'failure' ? failureLab : undefined
  const architectureActive = !activeScenario && !activeMapping && !activeLab
  const translated = language === 'th' ? module.thaiCopy : undefined
  const tracedStep = architectureActive && traceActive ? callScenario?.steps[mappingIndex] : undefined
  const tracedMapping = callScenario && tracedStep ? mapCallStep(callScenario, tracedStep, graph) : undefined
  const trace = tracedMapping ? highlightCallStep(tracedMapping, view) : undefined
  const traceTitle = tracedStep ? translated?.callScenario?.steps[tracedStep.id]?.title ?? tracedStep.title : ''
  const overview = labels[language].overview
  const preferences = labels[language].preferences
  const sidebarLabel = sidebarHidden ? preferences.showSidebar : preferences.hideSidebar
  const searchTerm = query.trim().toLowerCase()
  const matchingComponents = module.topology.components.filter(component =>
    `${component.name} ${component.fullName} ${component.role} ${translated?.components[component.id]?.description ?? ''}`.toLowerCase().includes(searchTerm)
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('network-atlas-theme', theme)
    } catch { /* The current tab still keeps its theme. */ }
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(languageStorageKey, language)
    } catch { /* The preference still applies in this tab. */ }
  }, [language])

  useEffect(() => {
    try {
      localStorage.setItem(fontSizeStorageKey, fontSize)
      localStorage.setItem(sidebarStorageKey, String(sidebarHidden))
    } catch { /* Both preferences still apply in this tab. */ }
  }, [fontSize, sidebarHidden])

  useEffect(() => {
    function onFullscreenChange() {
      if (document.fullscreenElement === architectureWorkspace.current && document.fullscreenElement) {
        if (!wantsFullscreen.current) leaveFullscreen()
      } else if (document.fullscreenElement === null && nativeFullscreen) {
        wantsFullscreen.current = false
        setExpanded(false)
      }
      nativeFullscreen = document.fullscreenElement !== null && document.fullscreenElement === architectureWorkspace.current
    }

    let nativeFullscreen = false
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    if (expanded === wasExpanded.current) return
    wasExpanded.current = expanded
    architectureWorkspace.current?.querySelector<HTMLButtonElement>('[data-fullscreen-toggle]')?.focus({ preventScroll: true })
  }, [expanded])

  useEffect(() => {
    if (architectureActive && traceActive) {
      architectureWorkspace.current?.querySelector<SVGSVGElement>('.diagram-svg')?.focus({ preventScroll: true })
    }
  }, [architectureActive, traceActive, viewId])

  function leaveFullscreen() {
    wantsFullscreen.current = false
    setExpanded(false)
    if (document.fullscreenElement && document.fullscreenElement === architectureWorkspace.current) {
      void document.exitFullscreen().catch(() => {})
    }
  }

  function toggleFullscreen() {
    if (expanded) {
      leaveFullscreen()
      return
    }
    wantsFullscreen.current = true
    setExpanded(true)
    if (document.fullscreenEnabled) {
      // The browser may block native fullscreen in an embedded workspace.
      void architectureWorkspace.current?.requestFullscreen?.().catch(() => {})
    }
  }

  function go(page: Page) {
    setPage(page)
    setLearningView('architecture')
    setTraceActive(false)
    setSidebarOpen(false)
    setError('')
  }

  async function openModule(id: string) {
    if (id === metadata.id) {
      go('architecture')
      return
    }
    try {
      const next = await repository.load(id)
      if (!next) throw new Error('Module unavailable')
      setModule(next)
      setViewId(next.defaultView)
      setMappingIndex(0)
      setSelectedId(next.defaultSelection)
      setQuery('')
      go('architecture')
    } catch {
      setError('The module could not be loaded. Try opening it again.')
    }
  }

  function goToView(id: ViewId) {
    setViewId(id)
    go('architecture')
  }

  function showMapping() {
    setTraceActive(false)
    setLearningView('mapping')
  }

  function showMappingView(id: ViewId) {
    setViewId(id)
    setTraceActive(true)
    setLearningView('architecture')
  }

  function selectDiagramObject(id: string | null) {
    setTraceActive(false)
    setSelectedId(id)
  }

  function openMappedObject(id: string) {
    setSelectedId(id)
    if (page !== 'architecture' || view.nodes.some(node => node.objectId === id)) return
    const destination = module.views.find(item => item.nodes.some(node => node.objectId === id))
    if (destination) setViewId(destination.id)
  }

  const inspector = (
    <Inspector graph={graph} selection={selection} language={language} translated={translated} onSelect={openMappedObject} onClear={() => setSelectedId(null)} />
  )

  return (
    <div className={`app-shell${sidebarHidden ? ' sidebar-hidden' : ''}${expanded ? ' is-expanded' : ''}`} data-font-size={fontSize}>
      <a href="#main-workspace" className="skip-link">Skip to workspace</a>
      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
      <Sidebar modules={modules} module={module} page={page} onPage={go} onModule={openModule} open={sidebarOpen} />

      <div className="workspace">
        <header className="topbar">
          <button className="icon-button desktop-menu" aria-expanded={!sidebarHidden} aria-controls="site-sidebar"
            onClick={() => setSidebarHidden(!sidebarHidden)} aria-label={sidebarLabel} title={sidebarLabel}>
            <Icon name="sidebar" size={19} />
          </button>
          <button className="icon-button mobile-menu" aria-expanded={sidebarOpen} aria-controls="site-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle navigation"><Icon name="menu" size={21} /></button>
          <div className="breadcrumbs">
            <button onClick={() => go('dashboard')}>Workspace</button>
            <Icon name="chevron" size={13} />
            {(page === 'architecture' || page === 'components') && (
              <><button onClick={() => go('architecture')}>{metadata.name}</button><Icon name="chevron" size={13} /></>
            )}
            <span aria-current="page">{page === 'architecture' && metadata.workspace ? workspaceLabels[metadata.workspace].title : pages[page]}</span>
          </div>
          <div className="topbar-actions">
            <div className="language-picker" role="group" aria-label="Language / ภาษา">
              <button lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
              <button lang="th" aria-pressed={language === 'th'} onClick={() => setLanguage('th')}>ไทย</button>
            </div>
            <FontSizePicker language={language} value={fontSize} onChange={setFontSize} />
            <button className="theme-button" lang="en" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}>
              <Icon name={theme === 'light' ? 'sun' : 'moon'} size={17} /><span>{theme === 'light' ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <button className="theme-button" onClick={onLogout} aria-label={language === 'th' ? 'ออกจากระบบ' : 'Logout'} title={language === 'th' ? 'ออกจากระบบ' : 'Logout'}>
              <Icon name="logout" size={17} /><span>{language === 'th' ? 'ออกจากระบบ' : 'Logout'}</span>
            </button>
          </div>
        </header>

        <main id="main-workspace" className="main-workspace">
          {error && <p role="alert" className="error-message">{error}</p>}
          {page === 'architecture' && metadata.workspace === 'routing-lab' && <RoutingLab language={language} />}
          {page === 'architecture' && metadata.workspace === 'switching-lab' && (
            <Suspense fallback={<p role="status">{language === 'th' ? 'กำลังเปิด Switching Lab' : 'Opening Switching Lab'}</p>}>
              <SwitchingLab language={language} />
            </Suspense>
          )}
          {page === 'architecture' && metadata.workspace === 'data-center-lab' && (
            <Suspense fallback={<p role="status">{language === 'th' ? 'กำลังเปิด Data Center Lab' : 'Opening Data Center Lab'}</p>}>
              <DataCenterLab language={language} />
            </Suspense>
          )}
          {page === 'architecture' && !metadata.workspace && (
            <>
              <div className="page-intro">
                <div>
                  <h1>{metadata.name} {activeLab ? 'Failure Simulation' : activeMapping ? 'Call Flow Mapping' : activeScenario ? 'Call Flow' : 'Architecture'}</h1>
                  <p>{metadata.fullName}</p>
                </div>
                <div className="reference-badge"><Icon name="book" size={16} /><span>{metadata.referenceDesign}</span><span className="release">{metadata.release}</span></div>
              </div>
              <div ref={architectureWorkspace} className={`architecture-workspace${expanded ? ' architecture-expanded' : ''}`}
                onKeyDownCapture={event => {
                  if (event.key !== 'Escape' || !expanded) return
                  event.stopPropagation()
                  event.preventDefault()
                  leaveFullscreen()
                }}>
                <div className="architecture-toolbar">
                  <nav className="view-tabs" aria-label="Architecture views">
                    {module.views.map(item => (
                      <button key={item.id} className={architectureActive && item.id === view.id ? 'active' : ''} onClick={() => {
                        setLearningView('architecture')
                        setViewId(item.id)
                      }} aria-current={architectureActive && item.id === view.id ? 'page' : undefined}>
                        <Icon name={viewIcons[item.id]} size={17} />{item.name}
                      </button>
                    ))}
                    {callScenario && (
                      <button className={activeScenario ? 'active' : ''} aria-current={activeScenario ? 'page' : undefined}
                        onClick={() => {
                          setTraceActive(false)
                          setLearningView('flow')
                        }}><Icon name="phone" size={17} /> Call Flow</button>
                    )}
                    {callScenario && (
                      <button className={activeMapping ? 'active' : ''} aria-current={activeMapping ? 'page' : undefined}
                        onClick={showMapping}><Icon name="link" size={17} /> Call Flow Mapping</button>
                    )}
                    {failureLab && (
                      <button className={activeLab ? 'active' : ''} aria-current={activeLab ? 'page' : undefined}
                        onClick={() => {
                          setTraceActive(false)
                          setLearningView('failure')
                        }}><Icon name="info" size={17} /> Failure Simulation</button>
                    )}
                  </nav>
                  {expanded && <FontSizePicker language={language} value={fontSize} onChange={setFontSize} />}
                </div>
                {activeLab ? (
                  <FailureLab key={metadata.id} lab={activeLab} references={module.topology.references}
                    language={language} expanded={expanded} onToggleFullscreen={toggleFullscreen} />
                ) : activeMapping ? (
                  <CallFlowMapping scenario={activeMapping} graph={graph} index={mappingIndex} onChange={setMappingIndex}
                    onOpenView={showMappingView} language={language} translated={translated?.callScenario}
                    expanded={expanded} onToggleFullscreen={toggleFullscreen} />
                ) : activeScenario ? (
                  <CallFlow key={activeScenario.id} scenario={activeScenario} references={module.topology.references}
                    language={language} translated={translated?.callScenario} onStepChange={setMappingIndex}
                    expanded={expanded} onToggleFullscreen={toggleFullscreen} />
                ) : <div className="architecture-grid">
                  <Diagram key={view.id} view={view} graph={graph} selection={selection} onSelect={selectDiagramObject}
                      trace={trace ? { ...trace, label: `${mappingLabels[language].trace} ${mappingIndex + 1} · ${traceTitle}`, participantLabel: mappingLabels[language].participant } : undefined}
                      expanded={expanded} onToggleFullscreen={toggleFullscreen} />
                  {trace && tracedMapping ? (
                    <div className="diagram-inspector">
                      <MappingTracePanel graph={graph} mapping={tracedMapping} trace={trace} title={traceTitle}
                        language={language} onBack={showMapping} />
                    </div>
                  ) : <div className="diagram-inspector">{inspector}</div>}
                </div>}
              </div>
              {architectureActive && <><p className="workspace-note"><Icon name="info" size={16} />
                {view.id === 'physical'
                  ? 'Host placement and network links are fictional teaching examples.'
                  : 'Select a component to trace it across views and inspect its communication paths.'}
              </p>
              <ModuleNotes module={module} /></>}
            </>
          )}

          {page === 'components' && (
            <>
              <div className="page-intro"><div><h1>{overview.title}</h1><p>{overview.intro(metadata.name)}</p></div></div>
              <div className="architecture-grid catalog-grid">
                <section className="panel catalog" aria-labelledby="catalog-title">
                  <h2 id="catalog-title">{overview.components}</h2>
                  <label className="component-search"><Icon name="search" size={18} />
                    <input value={query} type="search" onChange={event => setQuery(event.target.value)} placeholder={overview.search} aria-label={overview.search} />
                  </label>
                  <div className="component-grid">
                    {matchingComponents.map(component => {
                      const instances = module.topology.objects.filter(object => object.component === component.id)
                      return (
                        <article key={component.id} className="catalog-card">
                          <div className={`catalog-icon tone-${component.accent}`}><Icon name={component.icon} size={19} /></div>
                          <h3>{component.name}</h3>
                          <p lang="en">{component.role}</p>
                          <p className="catalog-description">{translated?.components[component.id]?.description ?? component.description}</p>
                          <div className="catalog-actions">
                            {instances.map(instance => (
                              <button key={instance.id} className={selectedId === instance.id ? 'active' : ''} onClick={() => setSelectedId(instance.id)}
                                aria-pressed={selectedId === instance.id} aria-label={`${overview.inspect} ${instance.name}`}>
                                {instances.length <= 2 ? instance.side === 'shared' ? overview.inspect : `Side ${instance.side}` : instance.name}
                              </button>
                            ))}
                          </div>
                        </article>
                      )
                    })}
                  </div>
                  {matchingComponents.length === 0 && (
                    <p role="status">{overview.empty}</p>
                  )}
                  {selection.exact && <button className="action-button catalog-open" onClick={() => {
                    const id = selection.exact!.id
                    const destination = view.nodes.some(node => node.objectId === id) ? view : module.views.find(item => item.nodes.some(node => node.objectId === id))
                    if (destination) goToView(destination.id)
                  }}>{overview.show} <Icon name="arrow" size={16} /></button>}
                </section>
                {inspector}
              </div>
            </>
          )}

          {page === 'dashboard' && (
            <>
              <div className="page-intro"><div><h1>Learning Dashboard</h1><p>Explore technology architecture, deployment and component relationships.</p></div></div>
              <div className="dashboard-modules">{modules.map(item => (
                <article className="panel dashboard-card" key={item.id}>
                  <div className="object-symbol tone-violet"><Icon name={item.workspace ? workspaceLabels[item.workspace].icon : 'headset'} size={24} /></div>
                  <p className="dashboard-category">{item.category}</p>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <p className="dashboard-release">{item.referenceDesign} · {item.release}</p>
                  <button className="action-button" onClick={() => openModule(item.id)}>{item.workspace ? workspaceLabels[item.workspace].link : 'Explore architecture'} <Icon name="arrow" size={16} /></button>
                </article>
              ))}</div>
            </>
          )}

          {page === 'about' && (
            <>
              <div className="page-intro"><div><h1>About Network Atlas</h1><p>An interactive platform for network engineers and technical support teams.</p></div></div>
              <article className="panel about-content">
                <h2>Educational disclaimer</h2>
                <p>This independently developed project supports learning, technical visualization and demonstrations.</p>
                <p>The diagrams and architectures are original teaching examples based on generic reference designs and public information. The project uses public technical content and fictional placement data.</p>
                <p>The project has no affiliation with or endorsement from Cisco. Cisco and related product names are trademarks of their respective owners.</p>
                <p>The diagrams simplify technology behavior. Use official documentation, validated procedures and professional judgment for production decisions.</p>
                <h2>Technical references</h2>
                <p>{metadata.fullName} · {metadata.release}</p>
                <ul className="about-references">{module.topology.references.map(item => (
                  <li key={item.id}><a href={item.url} target="_blank" rel="noreferrer">{item.title}<Icon name="up-right" size={14} /></a><p>{item.description}</p></li>
                ))}</ul>
              </article>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
