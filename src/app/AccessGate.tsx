import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Icon } from '../shared/Icon'
import { initialLanguage, languageStorageKey } from './language'
import { accessStorageKey, hasSavedAccess, saveAccess, verifyPassword } from './static-access'
import './access-gate.css'

const copy = {
  en: {
    heading: 'Enter the workspace', intro: 'Enter the shared password to open Network Atlas.',
    password: 'Password', submit: 'Continue', busy: 'Checking…', wrong: 'Incorrect password. Please try again.',
    unavailable: 'Password verification requires HTTPS or localhost in a supported browser.',
  },
  th: {
    heading: 'เข้าสู่พื้นที่เรียนรู้', intro: 'กรอกรหัสผ่านสำหรับทีมเพื่อเข้า Network Atlas',
    password: 'รหัสผ่าน', submit: 'เข้าสู่ระบบ', busy: 'กำลังตรวจสอบ…', wrong: 'รหัสผ่านไม่ถูกต้อง กรุณาลองอีกครั้ง',
    unavailable: 'การตรวจรหัสผ่านต้องใช้ HTTPS หรือ localhost บนเบราว์เซอร์ที่รองรับ',
  },
} as const

function Login({ onLogin }: { onLogin(): void }) {
  const [language, setLanguage] = useState(initialLanguage)
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<'wrong' | 'unavailable' | null>(null)
  const text = copy[language]

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(languageStorageKey, language)
      document.documentElement.dataset.theme = localStorage.getItem('network-atlas-theme') === 'dark' ? 'dark' : 'light'
    } catch { /* The login page also works with storage disabled. */ }
  }, [language])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!password || pending) return
    setPending(true)
    setError(null)
    try {
      if (await verifyPassword(password)) onLogin()
      else setError('wrong')
    } catch {
      setError('unavailable')
    } finally {
      setPassword('')
      setPending(false)
    }
  }

  return (
    <main className="access-page">
      <section className="access-card" aria-labelledby="access-title">
        <div className="access-brand"><span className="brand-icon"><Icon name="network" size={25} /></span>
          <strong>Network Atlas</strong>
        </div>
        <div className="language-picker access-language" role="group" aria-label="Language / ภาษา">
          <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
          <button type="button" lang="th" aria-pressed={language === 'th'} onClick={() => setLanguage('th')}>ไทย</button>
        </div>
        <h1 id="access-title">{text.heading}</h1>
        <p>{text.intro}</p>
        <form onSubmit={submit} className="access-form">
          <label htmlFor="access-password">{text.password}</label>
          <input id="access-password" type="password" autoComplete="current-password" autoFocus required value={password}
            disabled={pending} aria-invalid={error === 'wrong'} aria-describedby={error ? 'access-error' : undefined}
            onChange={event => { setPassword(event.target.value); setError(null) }} />
          {error && <p id="access-error" role="alert" className="access-error">{text[error]}</p>}
          <button type="submit" disabled={!password || pending}>{pending ? text.busy : text.submit}</button>
        </form>
      </section>
    </main>
  )
}

export function AccessGate({ children }: { children(onLogout: () => void): ReactNode }) {
  const [granted, setGranted] = useState(hasSavedAccess)

  useEffect(() => {
    function syncAccess(event: StorageEvent) {
      if (event.key === accessStorageKey || event.key === null) setGranted(hasSavedAccess())
    }
    window.addEventListener('storage', syncAccess)
    return () => window.removeEventListener('storage', syncAccess)
  }, [])

  function login() {
    saveAccess(true)
    setGranted(true)
  }

  function logout() {
    saveAccess(false)
    setGranted(false)
  }

  return granted ? children(logout) : <Login onLogin={login} />
}
