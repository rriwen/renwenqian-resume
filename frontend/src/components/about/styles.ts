import type { CSSProperties } from 'react'

/** 与 ProjectDetail 正文列同宽 */
export const proseColumn: CSSProperties = { maxWidth: 'var(--detail-prose-width)' }

export const bodyText: CSSProperties = {
  margin: '0 0 var(--paragraph-gap)',
  fontSize: 'var(--text-base)',
  lineHeight: 'var(--leading-body)',
  color: 'var(--project-body-text, var(--text))',
}

export const anchorTarget: CSSProperties = { scrollMarginTop: 'var(--header-clearance)' }

export const workArticleList: CSSProperties = {
  margin: 'var(--space-4) 0 0',
  paddingLeft: 'var(--space-5)',
  fontSize: 'var(--text-base)',
  lineHeight: 'var(--leading-body)',
  color: 'var(--project-body-text, var(--text))',
}

