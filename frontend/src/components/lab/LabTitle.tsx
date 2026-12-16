import type { LabId } from '../../data/playground'

type Props = { id: string; project: LabId; children: string; embedded?: boolean }

export function LabTitle({ id, project, children, embedded }: Props) {
  if (embedded || project !== 'token') return <h2 id={id}>{children}</h2>
  return <h2 id={id} className="lab-project-title">
    <svg className="lab-project-logo" width="20" height="20" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
      <rect x="1" y="1" width="8" height="8" rx="1.2" />
      <rect x="10" y="1" width="8" height="8" rx="1.2" />
      <rect x="19" y="1" width="8" height="8" rx="1.2" />
      <rect x="10" y="10" width="8" height="8" rx="1.2" />
      <rect x="10" y="19" width="8" height="8" rx="1.2" />
      <rect x="19" y="19" width="8" height="8" rx="1.2" fill="#4196f5" />
    </svg>
    {children}
  </h2>
}
