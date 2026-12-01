import { SqlSyntax } from '../sql-prototype/SqlSyntax'

export function ReplaySqlBlock({ code }: { code: string }) {
  return <div className="replay-sql">
    <div className="replay-sql-language">SQL</div>
    <pre aria-label="SQL 代码" tabIndex={0}><code><SqlSyntax code={code}/></code></pre>
  </div>
}
