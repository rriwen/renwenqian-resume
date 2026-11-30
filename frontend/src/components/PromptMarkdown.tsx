import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function PromptMarkdown({ content }: { content: string }) {
  return <div className="prompt-studio-detail-content">
    <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{
      table: ({ children }) => <div className="prompt-markdown-table" tabIndex={0} role="region" aria-label="表格，可横向滚动"><table>{children}</table></div>,
      img: ({ src, alt }) => <img src={src} alt={alt ?? ''} loading="lazy" />,
      a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
    }}>{content}</ReactMarkdown>
  </div>
}
