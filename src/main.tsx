import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { AccessGate } from './app/AccessGate'
import { createModuleRegistry } from './core/module-registry/registry'
import { createLocalModuleRepository } from './core/data-access/modules'
import { ciscoUcce } from './modules/cisco-ucce'
import { routingPolicy } from './modules/routing-policy'
import { switchingVlans } from './modules/switching-vlans'
import { dataCenter } from './modules/data-center'
import './shared/styles.css'

const App = lazy(() => import('./app/App').then(module => ({ default: module.App })))

const root = createRoot(document.getElementById('root')!)

async function start() {
  const registry = createModuleRegistry()
  registry.register(ciscoUcce)
  registry.register(routingPolicy)
  registry.register(switchingVlans)
  registry.register(dataCenter)
  const repository = createLocalModuleRepository(registry)
  const modules = await repository.list()
  const first = modules[0] && await repository.load(modules[0].id)
  if (!first) throw new Error('No learning module is available.')
  root.render(
    <AccessGate>{onLogout =>
      <Suspense fallback={<main className="startup-error" role="status">Loading Network Atlas…</main>}>
        <App repository={repository} modules={modules} initialModule={first} onLogout={onLogout} />
      </Suspense>
    }</AccessGate>,
  )
}

start().catch(error => {
  console.error(error)
  root.render(<main className="startup-error" role="alert"><h1>Network Atlas could not start</h1><p>Reload the page. If the error persists, check the local module definition and browser console.</p></main>)
})
