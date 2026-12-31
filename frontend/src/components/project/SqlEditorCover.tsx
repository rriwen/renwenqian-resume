import { useRef } from 'react'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { useProjectOverlay } from '../../hooks/useProjectOverlay'
import { useLanguage } from '../../i18n/LanguageContext'
import { SqlSyntax } from '../sql-prototype/SqlSyntax'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import { LoadingImage } from './LoadingImage'
import { ProjectLightbox } from './ProjectLightbox'

// Match the date range and two series in the results chart.
const query = `-- 按用户统计每日成功执行的 SQL 次数
SELECT
    DATE_FORMAT(h.start_time, '%m/%d') AS \`date\`,
    u.username                         AS developer,
    COUNT(*)                           AS \`count\`

FROM sql_execution_history AS h
INNER JOIN workspace_users AS u
    ON  h.workspace_id = u.workspace_id
    AND h.user_id      = u.user_id
WHERE h.workspace_id =  1001
  AND h.start_time   >= '2024-09-02 00:00:00'
  AND h.start_time   <  '2024-09-08 00:00:00'
  AND h.status       =  'SUCCESS'
  AND u.username     IN ('zhangsan', 'lisi')

GROUP BY DATE_FORMAT(h.start_time, '%m/%d'), u.username
ORDER BY \`date\` ASC, \`count\` DESC;`

const lineNumbers = query.split('\n').map((_, i) => i + 1).join('\n')

export function SqlEditorCover({ image }: { image: ProjectGalleryItem }) {
  const { m } = useLanguage()
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useProjectOverlay('sql-cover')
  const screen = <span className="sql-cover-screen">
    <LoadingImage src={image.src} alt={image.caption} width={2246} height={1408} />
    <code className="sql-cover-query">
      <span aria-hidden="true">{lineNumbers}</span>
      <span><SqlSyntax code={query} /></span>
    </code>
  </span>
  return <CaseStudyMediaFrame item={image}>
    <button type="button" className="sql-cover-trigger" ref={trigger}
      aria-label={`${m.workDetail.galleryOpenFullscreenAria}: ${image.caption}`}
      onClick={() => setOpen(true)}>{screen}</button>
    {open && <ProjectLightbox items={[{ ...image, zoomable: true }]} index={0} onChange={() => {}} onClose={() => setOpen(false)}
      returnFocusTo={trigger.current} preview={screen}
      detail={{ label: '查看 SQL', content: <code className="sql-cover-query"><SqlSyntax code={query} /></code> }} />}
  </CaseStudyMediaFrame>
}
