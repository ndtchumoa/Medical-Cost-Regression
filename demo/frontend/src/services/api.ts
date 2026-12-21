export type Group = {
  count: number
  mean_charges: number
  median_charges: number
  std_charges: number
}
export type Observation = { age: number; bmi: number; smoke: number; children: number; charges: number }
type Coefficient = { beta: number; se: number; t: number; p_value: number; lower: number; upper: number }
export type ModelSummary = {
  coefficients: Record<string, Coefficient>
  f: number
  p_f: number
  n: number; r2: number; adjusted_r2: number; smoke: number }
export type CostBin = { lower: number; upper: number; smokers: number; non_smokers: number }
export type Summary = {
  observations: Observation[]
  duplicate_ids: number[]
  upper_fence: number
  se: number
  p_value: number
  tests: { alpha: number; critical: number; ci: [number, number] }[]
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
  const endpoint = import.meta.env.MODE === 'pages' ? './overview.json' : '/api/overview'
  const response = await fetch(endpoint, { signal })
  if (!response.ok) throw new Error('Không tải được dữ liệu')
  return response.json()
}
