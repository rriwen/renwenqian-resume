import { lazy, Suspense, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { labPath, labProjects, type LabId } from '../../data/playground'
import { AsciiField, AsciiPattern, useAsciiHover } from '../AsciiField'
import { LabHorizon } from './LabHorizon'
import { LabIllustration } from './LabIllustration'

const LabExperiment = lazy(() => import('./LabExperiment'))

function gridItem<Id extends LabId>(id: Id) {
  const { title, description } = labProjects.find(project => project.id === id)!
  return { id, title, description }
}

// DOM order also determines card numbers and keyboard navigation.
const visibleProjects = [
  gridItem('token'), gridItem('trace'), gridItem('replay'),
  gridItem('editor'), gridItem('canvas'), gridItem('dna'),
  gridItem('generative'), gridItem('personality'), gridItem('agents'),
]

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || !event.key.startsWith('Arrow')) return
  const grid = event.currentTarget
  const links = Array.from(grid.querySelectorAll('a'))
  const current = links.indexOf(event.target as HTMLAnchorElement)
  const columns = Number(getComputedStyle(grid).getPropertyValue('--columns'))
  const step = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns, ArrowDown:columns }[event.key]
  if (!step || current < 0) return
  const next = current + step
  // At the upper and lower edges, let the page handle vertical navigation.
  if (Math.abs(step) === columns && !links[next]) return
  event.preventDefault()
  const link = links[(next + links.length) % links.length]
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
        <Link key={id} to={labPath(id)} state={{labFrom:key}} aria-haspopup="dialog" className="lab-slide"
          aria-label={title} aria-describedby={'lab-description-'+id}>
          <AsciiField className="lab-card-ascii" patternId="lab-symbols"/>
          <span className="lab-card-heading">
            <span className="lab-number" aria-hidden="true">[{String(i+1).padStart(2,'0')}]</span>
            <span className="lab-caption">{title}</span>
          </span>
          <span className="lab-art-clip"><LabIllustration id={id}/></span>
          <span hidden id={'lab-description-'+id}>{description}</span>
        </Link>
      )}
    </div>
    <LabHorizon/>
    {opened && <Suspense fallback={<span role="status" className="lab-loading">正在加载…</span>}>
      <LabExperiment key={opened.id} project={opened}/>
    </Suspense>}
  </>
}
