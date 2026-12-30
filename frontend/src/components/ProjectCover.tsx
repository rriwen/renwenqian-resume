import { useId, type ReactNode } from 'react'
import { AsciiField } from './AsciiField'

export function ProjectCover({ children, marker = 'star' }: { children: ReactNode; marker?: 'star' | 'plus' }) {
  const markerId = useId()
  return <div className="project-cover" aria-hidden="true">
    <svg className="cover-grid" viewBox="0 0 800 450" preserveAspectRatio="none" fill="none">
      <defs>
        {marker === 'plus'
          ? <path id={markerId} d="M-8 0H8M0-8V8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
          : <path id={markerId} d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10" fill="currentColor"/>}
      </defs>
      <path d="M56 0V450M240 0V450M560 0V450M744 0V450M0 86H800M0 356H800" stroke="currentColor" opacity=".22"/>
      <use href={`#${markerId}`} x="56" y="356"/>
      <use href={`#${markerId}`} x="744" y="86"/>
    </svg>
    <AsciiField className="cover-dust"/>
    {children}
  </div>
}
