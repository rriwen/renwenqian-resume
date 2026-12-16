import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

type MarkdownNode = { type: string; tagName?: string; children?: MarkdownNode[] }

function containsImage(node: MarkdownNode): boolean {
  return node.tagName === 'img' || Boolean(node.children?.some(containsImage))
}

function safeLink(href: string | undefined): string | undefined {
  if (!href || /[\u0000-\u0020\u007f\\]/.test(href)) return undefined
  return /^(?:https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href) ? href : undefined
}

const components: Components = {
  a: ({ href, children, node }) => {
    // A linked Markdown image already receives its own trusted preview button.
    const link = safeLink(href)
    if (!link || (node && containsImage(node))) return <>{children}</>
    const external = /^https?:\/\//i.test(link)
    return <a className="chatbot-link-button" href={link} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{children}</a>
  },
  img: ({ alt }) => <>{alt}</>,
  table: ({ children }) => (
    <div className="chatbot-table-scroll" role="region" tabIndex={0} aria-label={'表格，可横向滚动'}>
      <table>{children}</table>
    </div>
  ),
}

type Props = { content: string; image?: Components['img'] }

export const AssistantMarkdown = memo(function AssistantMarkdown({ content, image }: Props) {
  return (
    <div className="prose chatbot-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={image ? { ...components, img: image } : components} skipHtml>
        {content}
      </ReactMarkdown>
    </div>
  )
})
