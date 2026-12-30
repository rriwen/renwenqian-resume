import { AsciiField } from './AsciiField'
import { generationExample } from '../data/projects/designEngineering'

export function DesignEngineeringCover() {
  return <div className="project-cover engineering-cover" aria-hidden="true">
    <svg className="cover-grid" viewBox="0 0 800 450" fill="none" stroke="currentColor">
      {[0, 180].map(angle => (
        <g key={angle} transform={`rotate(${angle} 400 225) translate(756 36) scale(-1 1)`}>
          <path className="engineering-cross" d="M-8 0H8M0-8V8" strokeWidth="2" opacity=".85"/>
          <path d="M24 0H180M0 24V108" opacity=".25"/>
          <path d="M24 0H156M0 24V96" strokeWidth="5" strokeDasharray="1 11" opacity=".55"/>
        </g>
      ))}
    </svg>
    <AsciiField className="engineering-ascii"/>
    <div className="cover-visual">
      <div className="cover-panel component-canvas">
        <svg viewBox="0 0 640 276" width="100%" height="100%" fill="none">
          <defs>
            <linearGradient id="component-fill" x2=".3" y2="1">
              <stop stopColor="#449aff"/>
              <stop offset="1" stopColor="#124fed"/>
            </linearGradient>
            <rect id="component-handle" x="-5" y="-5" width="10" height="10" fill="white" stroke="var(--plot)" strokeWidth="2"/>
          </defs>
          <path d="M0 73H640M0 193H640M166 0V276M474 0V276" stroke="var(--plot)" strokeDasharray="5 5" opacity=".55"/>
          <g fill="var(--peak)">
            <path d="M189 30l6 6-6 6-6-6zM181 38l6 6-6 6-6-6zM197 38l6 6-6 6-6-6zM189 46l6 6-6 6-6-6z"/>
            <text x="212" y="52" fontSize="23" fontFamily="var(--font-mono)">Button</text>
          </g>
          <g className="component-button">
            <rect x="179" y="86" width="282" height="94" rx="18" fill="url(#component-fill)" stroke="#88caff" className="component-fill"/>
            <path className="component-plus" d="M229 133h30m-15-15v30" stroke="white" strokeWidth="4" strokeLinecap="round"/>
            <text x="277" y="145" fontSize="34" fontWeight="600" fill="white">{generationExample.task}</text>
          </g>
          <rect x="166" y="73" width="308" height="120" stroke="var(--plot)" strokeWidth="2"/>
          <use href="#component-handle" x="166" y="73"/>
          <use href="#component-handle" x="474" y="73"/>
          <use href="#component-handle" x="166" y="193"/>
          <use href="#component-handle" x="474" y="193"/>
          <path className="component-cursor" d="M431 152l52 22-22 7-9 23z" fill="var(--ink)" stroke="var(--panel)" strokeWidth="3.2" strokeLinejoin="round"/>
        </svg>
      </div>
      <div className="component-code">
        <AsciiField className="component-stream"/>
        <code><span>&lt;Button</span> icon={'{'}<b>Plus</b>{'}'}<span>&gt;</span>{generationExample.task}<span>&lt;/Button&gt;</span></code>
      </div>
    </div>
  </div>
}
