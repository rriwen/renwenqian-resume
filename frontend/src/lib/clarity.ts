export type Choice = 'limited' | 'denied'
export const preferenceKey = 'as4x-clarity-consent'

const liveHosts = ['www.rriwen4x.me', 'rriwen4x.me', 'renwenqian-resume.vercel.app']

export function clarityProject(host: string, id?: string) {
  const project = id?.trim()
  return liveHosts.includes(host) && project && /^[a-z0-9]+$/i.test(project) ? project : null
}

export function readChoice(): Choice {
  try {
    // Keep existing opt-outs. Even a previous opt-in no longer enables cookies.
    return localStorage.getItem(preferenceKey) === 'denied' ? 'denied' : 'limited'
  } catch {
    // If the saved preference cannot be checked, stay off until explicitly enabled.
    return 'denied'
  }
}

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] }
declare global {
  interface Window { clarity?: Clarity }
}

let stopped = false
const noStorage = { analytics_Storage: 'denied', ad_Storage: 'denied' } as const

// The project's default Cookie switch is off. Also deny both storage types on every start.
export function applyChoice(project: string, choice: Choice) {
  if (choice === 'denied') {
    if (window.clarity && !stopped) {
      stopped = true
      window.clarity('consentv2', noStorage)
      window.clarity('stop')
    }
    return
  }
  if (window.clarity) {
    if (stopped) {
      stopped = false
      window.clarity('start')
      window.clarity('consentv2', noStorage)
    }
    return
  }
  stopped = false
  const pending: unknown[][] = []
  const queue: Clarity = (...args) => { pending.push(args) }
  queue.q = pending
  window.clarity = queue
  queue('consentv2', noStorage)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${project}`
  script.onerror = () => {
    if (window.clarity === queue) delete window.clarity
    script.remove()
  }
  document.head.appendChild(script)
}
