import type { LabId } from '../../data/playground'

// TokenHub's 3 × 3 grid. Each row uses X for foreground, B for blue and . for a gap.
const marks = {
  generative:  ['X.B', 'XX.', 'XXX'], // Building blocks
  context:     ['X.X', '.B.', 'X.X'], // Focus
  dna:         ['XX.', '.B.', '.XX'], // Interlocking strands
  token:       ['XXX', '.X.', '.XB'], // Original TokenHub mark
  editor:      ['XXX', 'XB.', 'XXX'], // E
  arena:       ['X.X', 'XBX', 'X.X'], // Two competitors
  inspector:   ['XX.', 'XX.', '..B'], // Magnifier
  canvas:      ['XXX', 'X..', 'X.B'], // Artboard and handle
  personality: ['X.X', '...', 'XBX'], // Face
  trace:       ['XX.', '.XX', '..B'], // Waterfall
  replay:      ['X..', 'XXB', 'X..'], // Play
  agents:      ['.B.', 'XXX', 'X.X'], // Team tree
  prompts:     ['X..', '.X.', 'X.B'], // Prompt and cursor
} as const satisfies Record<LabId, readonly [string, string, string]>

type Props = { id: string; project: LabId; children: string; embedded?: boolean }

export function LabTitle({ id, project, children, embedded }: Props) {
  if (embedded) return <h2 id={id}>{children}</h2>
  return <h2 id={id} className="lab-project-title">
    <svg className="lab-project-logo" width="20" height="20" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
      {marks[project].map((row, y) => [...row].map((cell, x) => cell === '.' ? null :
        <rect key={y * 3 + x} x={1 + 9 * x} y={1 + 9 * y} width="8" height="8" rx="1.2"
          fill={cell === 'B' ? '#4196f5' : undefined} />
      ))}
    </svg>
    {children}
  </h2>
}
