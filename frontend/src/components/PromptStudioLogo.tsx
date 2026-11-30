/** Tile-built prompt symbol, paired with TokenHub's modular mark. */
export function PromptStudioLogo() {
  return <span className="prompt-studio-logo" role="img" aria-label="Prompt Studio Logo">
    <svg width="40" height="32" viewBox="0 0 40 32" fill="currentColor" aria-hidden="true">
      <rect x="4" y="3" width="7" height="7" rx=".6" transform="rotate(45 7.5 6.5)" />
      <rect x="10" y="9" width="7" height="7" rx=".6" transform="rotate(45 13.5 12.5)" />
      <rect x="4" y="15" width="7" height="7" rx=".6" transform="rotate(45 7.5 18.5)" />
      <rect x="20" y="19" width="7" height="7" rx=".6" fill="#4196f5" />
      <rect x="28" y="19" width="7" height="7" rx=".6" fill="#4196f5" />
    </svg>
    <span aria-hidden="true">Prompt</span>
  </span>
}
