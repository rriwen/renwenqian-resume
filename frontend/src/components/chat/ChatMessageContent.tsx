import { memo, useCallback, useMemo, useRef, useState } from 'react'
import type { Components } from 'react-markdown'
import { AssistantMarkdown } from './AssistantMarkdown'
import type { Locale } from '../../i18n/translations'
import { getChatProjectImages, type ChatProjectImage } from '../../lib/chat/projectImages'

import { ProjectLightbox } from '../project/ProjectLightbox'

type ChatMessageContentProps = {
  content: string
  locale: Locale
}

function ProjectImage({ image, locale: _locale }: { image: ChatProjectImage; locale: Locale }) {
  const [failed, setFailed] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closePreview = useCallback(() => setExpanded(false), [])
  const caption = image.caption || image.projectTitle

  return (
    <span className="chatbot-project-image">
      {failed ? (
        <span className="chatbot-image-unavailable">
          {'图片暂时无法加载。'}
        </span>
      ) : (
        <button type="button" ref={triggerRef} onClick={() => setExpanded(true)} className="chatbot-project-image-link"
          aria-label={`放大查看：${caption}`}>
          <img src={image.src} alt={caption} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        </button>
      )}
      <span className="chatbot-project-image-caption">{caption}</span>
      {expanded && <ProjectLightbox items={[{ src: image.src, caption }]} index={0} onChange={() => {}} onClose={closePreview} returnFocusTo={triggerRef.current} />}
    </span>
  )
}

/** Render assistant replies without changing the message stored in conversation history. */
export const ChatMessageContent = memo(function ChatMessageContent({ content, locale }: ChatMessageContentProps) {
  const renderImage = useMemo<Components['img']>(() => {
    const images = new Map(getChatProjectImages(locale).map(image => [image.src, image]))
    return ({ src }) => {
      const image = src ? images.get(src) : undefined
      if (!image) return <span className="chatbot-image-unavailable">{'图片暂不可用。'}</span>
      return <ProjectImage key={image.src} image={image} locale={locale} />
    }
  }, [locale])

  return <AssistantMarkdown content={content} image={renderImage} />
})
