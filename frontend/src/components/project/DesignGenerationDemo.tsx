import { ArrowClockwise, CaretDown, MagnifyingGlass, Plus } from '@phosphor-icons/react'
import { generationExample as example } from '../../data/projects/designEngineering'
import '../../styles/components/design-generation-demo.css'

const { toolbar } = example
const { generated, standard } = toolbar
type Layout = typeof generated.layouts[number] | typeof standard.layout

function ToolbarPreview({ layout, isStandard = false }: { layout: Layout; isStandard?: boolean }) {
  const labels = {
    search: toolbar.search,
    status: toolbar.status,
    owner: example.owner,
    team: toolbar.team,
    refresh: toolbar.refresh,
    export: toolbar.export,
    create: isStandard ? standard.create : example.task,
  }
  const names = layout.flatMap(key => key === 'space' ? [] : [labels[key]])
  return (
    <div className="gen-strip" role="img" aria-label={names.join('、')}>
      {layout.map(key => {
        if (key === 'space') return <span key={key} className="gen-space" />
        const filter = key === 'status' || key === 'owner' || key === 'team'
        return (
          <span key={key} className="gen-control" data-item={key}>
            {key === 'search' && <MagnifyingGlass />}
            {key === 'create' && !isStandard && <Plus />}
            {key === 'refresh' ? <ArrowClockwise /> : labels[key]}
            {filter && <CaretDown />}
          </span>
        )
      })}
    </div>
  )
}

export function DesignGenerationDemo() {
  return (
    <figure className="gen-demo" aria-label={example.title}>
      <div className="gen-generated">
        <div className="gen-label">{generated.title}<span>{generated.description}</span></div>
        {generated.layouts.map(layout => (
          <ToolbarPreview key={layout.join('-')} layout={layout} />
        ))}
      </div>
      <div className="gen-standard">
        <div className="gen-label">{standard.title}<span>{standard.description}</span></div>
        <ToolbarPreview layout={standard.layout} isStandard />
      </div>
    </figure>
  )
}
