import { DropdownMenu } from '../DropdownMenu'
import type { DataPilotPart } from '../../data/projects/dataPilot'
type Props = { label: string; currentLabel?: string; value: DataPilotPart; options: {value: DataPilotPart; label: string}[]; onSelect: (value: DataPilotPart) => void }
export function DataPilotPartMenu(props: Props) { return <DropdownMenu {...props} /> }
