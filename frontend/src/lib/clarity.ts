export type Choice = 'granted' | 'denied'
export const preferenceKey = 'as4x-clarity-consent'

const liveHosts = ['www.rriwen4x.me', 'rriwen4x.me', 'renwenqian-resume.vercel.app']

export function clarityProject(host: string, id?: string) {
  const project = id?.trim()
  return liveHosts.includes(host) && project && /^[a-z0-9]+$/i.test(project) ? project : null
}

export function readChoice(): Choice | null {
  try {
    const choice = localStorage.getItem(preferenceKey)
    if (choice === 'granted' || choice === 'denied') return choice
  } catch { /* Private browsing may disable local storage. */ }
  return null
}

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] }
declare global {
  interface Window { clarity?: Clarity }
}

let stopped = false

// Do not load the tag until a visitor opts in. A stopped tag can restart in the same tab.
export function applyChoice(project: string, choice: Choice | null) {
  if (choice !== 'granted') {
    if (window.clarity && !stopped) {
      stopped = true
      window.clarity('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' })
      window.clarity('stop')
    }
    return
  }
  const consent = { analytics_Storage: 'granted', ad_Storage: 'denied' }
  if (window.clarity) {
    if (stopped) {
      stopped = false
      window.clarity('start')
      window.clarity('consentv2', consent)
    }
    return
  }
  stopped = false
  const pending: unknown[][] = []
  const queue: Clarity = (...args) => { pending.push(args) }
  queue.q = pending
  window.clarity = queue
  queue('consentv2', consent)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${project}`
  script.onerror = () => {
    if (window.clarity === queue) delete window.clarity
    script.remove()
  }
  document.head.appendChild(script)
}
