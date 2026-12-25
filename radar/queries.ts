/** What to look for in the news, by sector id. Every search also requires India and an investment word. */
export const QUERIES: Record<string, string> = {
  ai: '("data centre" OR "data center" OR "AI infrastructure" OR "subsea cable")',
  energy: '("green hydrogen" OR "green ammonia" OR electrolyser OR "battery storage" OR "wind turbine")',
  chips: '(semiconductor OR "chip packaging" OR "electronics manufacturing" OR "display fab")',
  ports: '("container terminal" OR shipbuilding OR "port terminal" OR "logistics park" OR "cold chain")',
  defence: '(aerospace OR "defence manufacturing" OR "drone maker" OR satellite OR "aircraft parts")',
  pharma: '("pharma plant" OR biotech OR "vaccine maker" OR "drug manufacturing" OR "medical devices")',
  food: '("food processing" OR agritech OR seafood OR "cold storage" OR irrigation)',
}
export const COMMON = 'India (invest OR investment OR expansion OR plant OR factory OR partnership) sourcelang:english'
