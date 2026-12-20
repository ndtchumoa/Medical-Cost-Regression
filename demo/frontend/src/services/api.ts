export type Group = {
  count: number
  mean_charges: number
  median_charges: number
  std_charges: number
}
type ModelSummary = { n: number; r2: number; adjusted_r2: number; smoke: number }
export type CostBin = { lower: number; upper: number; smokers: number; non_smokers: number }
export type Summary = {
  total: number
  mean_bmi: number
  mean_charges: number
  median_charges: number
  distribution: CostBin[]
  smokers: Group
  non_smokers: Group
  confidence_interval: [number, number]
  z: number
  main: ModelSummary
  extended: ModelSummary
  deduplicated: ModelSummary
}

export async function fetchOverview(signal: AbortSignal): Promise<Summary> {
  const response = await fetch('/api/overview', { signal })
  if (!response.ok) throw new Error('Không tải được dữ liệu')
  return response.json()
}
