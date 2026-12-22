import type { SVGProps } from 'react'
import type { IconName } from '../core/topology/types'

type InterfaceIcon = 'grid' | 'book' | 'diagram' | 'chevron' | 'up-right' | 'sun' | 'moon' | 'info' | 'close' | 'minus' | 'plus' | 'fit' | 'expand' | 'collapse' | 'menu' | 'search' | 'arrow' | 'link' | 'check' | 'pan' | 'sidebar' | 'play' | 'stop' | 'restart' | 'logout'
type Name = IconName | InterfaceIcon

const paths: Record<Name, React.ReactNode> = {
  logout: <path d="M10 4H5v16h5m4-12 4 4-4 4m-5-4h9"/>,
  route: <><circle cx="5" cy="6" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="18" cy="18" r="2"/><path d="M5 8v6a4 4 0 0 0 4 4h7M7 6h9"/></>,
  database: <><ellipse cx="12" cy="5" rx="7.5" ry="3"/><path d="M4.5 5v14c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V5M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/></>,
  gateway: <><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h10m-7-3-3 3 3 3m4-6 3 3-3 3"/></>,
  headset: <><path d="M4 13v-2a8 8 0 0 1 16 0v7a3 3 0 0 1-3 3h-4"/><rect x="3" y="12" width="4" height="5" rx="1"/><rect x="17" y="12" width="4" height="5" rx="1"/></>,
  phone: <path d="M5 3h3l2 5-2.5 2a13 13 0 0 0 6.5 6.5l2-2.5 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>,
  chart: <path d="M4 4v16h16M8 16v-3m5 3V9m5 7V5"/>,
  settings: <><path d="M4 6h16M4 12h16M4 18h16"/><path d="M9 4v4m6 2v4m-5 2v4" strokeWidth="3"/></>,
  desktop: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></>,
  server: <><rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4m-4 9h4"/></>,
  box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></>,
  network: <><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/></>,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
  book: <><path d="M12 6c-2-2-5-2.5-9-2v15c4-.5 7 0 9 2 2-2 5-2.5 9-2V4c-4-.5-7 0-9 2Zm0 0v15M6 8h2m-2 4h2m8-4h2m-2 4h2"/></>,
  diagram: <><rect x="8" y="3" width="8" height="6" rx="1.3"/><rect x="2" y="16" width="7" height="5" rx="1.2"/><rect x="15" y="16" width="7" height="5" rx="1.2"/><path d="M12 9v3m-6.5 4v-4h13v4"/></>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  'up-right': <path d="M7 17 17 7M7 7h10v10"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></>,
  moon: <path d="M20.6 14.5a8.9 8.9 0 0 1-11.1-11 9 9 0 1 0 11.1 11Z"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  minus: <path d="M5 12h14"/>,
  plus: <path d="M5 12h14m-7-7v14"/>,
  fit: <><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><rect x="9" y="9" width="6" height="6" rx="1"/></>,
  expand: <path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M4 4l5 5m6 6 5 5M4 20l5-5m6-6 5-5"/>,
  collapse: <path d="M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5M4 4l5 5m6 6 5 5M4 20l5-5m6-6 5-5"/>,
  sidebar: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14"/></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  search: <><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  link: <path d="m10 13 4-4m-5 7-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m3 0 1-1a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  play: <path d="m8 5 12 7-12 7V5Z"/>,
  stop: <rect x="6" y="6" width="12" height="12" rx="1.5"/>,
  restart: <path d="M4 11a8 8 0 1 1 1.6 6.1M4 5v6h6"/>,
  pan: <path d="M12 3v18M3 12h18m-12-6 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>,
}

export function Icon({ name, size = 20, ...props }: SVGProps<SVGSVGElement> & { name: Name; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {paths[name]}
    </svg>
  )
}
