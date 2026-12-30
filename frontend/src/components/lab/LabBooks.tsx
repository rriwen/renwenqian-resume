import { lazy, Suspense, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { labPath, labProjects, type LabId } from '../../data/playground'
import { AsciiField, AsciiPattern, useAsciiHover } from '../AsciiField'
import { LabIllustration } from './LabIllustration'
import { TokenUsage } from './TokenUsage'

const LabExperiment = lazy(() => import('./LabExperiment'))

function gridItem<Id extends LabId>(id: Id) {
  const { title, description } = labProjects.find(project => project.id === id)!
  return { id, title, description }
}

// DOM order also determines card numbers and keyboard navigation.
const visibleProjects = [
  gridItem('trace'), gridItem('replay'), gridItem('canvas'),
  gridItem('editor'), gridItem('dna'),
  gridItem('token'),
]

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || !event.key.startsWith('Arrow')) return
  const grid = event.currentTarget
  const links = Array.from(grid.querySelectorAll('a'))
  const current = links.indexOf(event.target as HTMLAnchorElement)
  if (current < 0) return
  let link: HTMLAnchorElement | undefined
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    // A card may span several tracks. Follow the shared edge, including on mobile.
    const from = links[current].parentElement!.getBoundingClientRect()
    link = links.find(candidate => {
      const to = candidate.parentElement!.getBoundingClientRect()
      const gap = event.key === 'ArrowUp' ? from.top - to.bottom : to.top - from.bottom
      return Math.abs(gap) < 1 && to.left < from.right && to.right > from.left
    })
  } else {
    const step = event.key === 'ArrowLeft' ? -1 : 1
    link = links[(current + step + links.length) % links.length]
  }
  // At the upper and lower edges, let the page handle vertical navigation.
  if (!link) return
  event.preventDefault()
  link.focus({ preventScroll:true })
  const rect = link.getBoundingClientRect()
  if (rect.top < parseFloat(getComputedStyle(grid).getPropertyValue('--bar-size')) || rect.bottom > innerHeight) {
    link.scrollIntoView({ block:'center' })
  }
}

export function LabBooks() {
  const { hash, key } = useLocation()
  const opened = labProjects.find(project => hash === '#lab/' + project.id)
  const [hovered, hoverEvents] = useAsciiHover()

  return <>
    <AsciiPattern id="lab-symbols" shuffle={hovered && !opened}/>
    <div className="folio-experiments" role="group" aria-label="AI Lab 实验" onKeyDown={moveFocus} {...hoverEvents}>
      {visibleProjects.map(({ id, title, description }, i) =>
        <div key={id} className="lab-slide" data-lab={id}>
          <AsciiField className="lab-card-ascii" patternId="lab-symbols"/>
          <Link to={labPath(id)} state={{labFrom:key}} aria-haspopup="dialog" className="lab-open"
            aria-label={title} aria-describedby={'lab-description-'+id}>
            <span className="lab-card-heading">
              <span className="lab-number" aria-hidden="true">[{String(i+1).padStart(2,'0')}]</span>
              <span className="lab-caption">{title}</span>
            </span>
            {id !== 'token' && <span className="lab-art-clip"><LabIllustration id={id}/></span>}
            <span hidden id={'lab-description-'+id}>{description}</span>
          </Link>
          {id === 'token' && <TokenUsage/>}
        </div>
      )}
    </div>
    {opened && <Suspense fallback={<span role="status" className="lab-loading">正在加载…</span>}>
      <LabExperiment key={opened.id} project={opened}/>
    </Suspense>}
  </>
}
