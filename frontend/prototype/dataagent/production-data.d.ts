export const productionDates: string[]
export const productionHours: string[]

type ProductionTotals = {
  planned: number
  output: number
  qualified: number
  rate: number
  yield: number
}

type ProductionDay = ProductionTotals & {
  date: string
  lines: (ProductionTotals & { name: string })[]
  gap: number
  hourly: number[]
}

export function getProductionDay(date: string): ProductionDay | null
export function getProductionInsights(day: ProductionDay): { hourly: string; lines: string }
