import { useRef } from 'react'
import type { DataPilotSection } from '../../data/projects/dataPilot'
import { ProjectLightbox } from './ProjectLightbox'
import { useProjectOverlay } from '../../hooks/useProjectOverlay'

export function DataPilotWorkflow({ workflow }: { workflow: NonNullable<DataPilotSection['workflow']> }) {
  const [open, setOpen] = useProjectOverlay(workflow.image.src)
  const linkRef = useRef<HTMLButtonElement>(null)
  return <>
    <p>{workflow.summary}（<button ref={linkRef} type="button" className="datapilot-workflow-link" onClick={() => setOpen(true)}>Agent 工作流</button>）</p>
    {open && <ProjectLightbox items={[workflow.image]} index={0} onChange={() => {}} onClose={() => setOpen(false)} returnFocusTo={linkRef.current} />}
  </>
}
