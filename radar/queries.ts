/** What to look for in headlines, by sector id. */
export const QUERIES: Record<string, RegExp> = {
  ai: /\b(data ?cent(re|er)s?|ai infrastructure|artificial intelligence|ai (hub|factory|campus|cloud)|hyperscale\w*|subsea cable|cloud region|gpus?)\b/i,
  energy: /\b(green (hydrogen|ammonia|energy)|electroly[sz]ers?|battery (storage|plant|energy)|bess|wind (turbine|power|energy|farm)s?|solar|pumped (storage|hydro)|renewables?|clean energy)\b/i,
  chips: /\b(semiconductors?|chip(s|maker|makers| packaging| plant)?|osat|electronics|display fab|pcb|smartphone (plant|maker|manufacturing))\b/i,
  ports: /\b(container terminal|shipbuild\w*|shipyard|ports?|logistics|cold chain|warehous\w+|maritime)\b/i,
  defence: /\b(aerospace|defen[cs]e|drones?|satellites?|aircraft|aero ?engines?|missiles?|mro)\b/i,
  pharma: /\b(pharma\w*|biotech\w*|vaccines?|drug ?makers?|biologics|medical devices?|medtech|cdmo|bulk drugs?)\b/i,
  food: /\b(food (processing|park|processor)|agri ?tech|seafood|shrimp|aquaculture|dairy|cold storage|edible oil|agribusiness|beverages?)\b/i,
}
/** A headline must also say that someone is making a move, */
export const MOVE = /\b((to|will) (build|invest|open|set up|expand|acquire|construct|produce|manufacture|develop|buy)|plans?|planning|eyes|eyeing|seeks?|scouts?|considers?|weighs?|explores?|invests?|breaks ground|tender|bids?|raises?|secures?|selects?|picks?|signs?|partners?|teams up|expands?|acquires?|in talks|withdraws?|scraps?|shelves)\b/i
/** and name what it is about. */
export const THING = /\b(plants?|factory|factories|facility|facilities|hub|site|campus|data ?cent(re|er)s?|fabs?|terminal|shipyard|gigafactory|(billion|million|crore|bn)|\d+(bn|m|b)|investment|partnership|joint venture|stake|funding|series [a-e])\b/i
/** Market reports, share tips and the like. */
export const NOISE = /\b(market (size|share|report|forecast|outlook|to (reach|grow))|cagr|shares?|stocks?|ipo|dividend|earnings|quarter|q[1-4]|analysts?|price target|lawsuit|police|arrest\w*|killed|attack\w*|strike|opinion|podcast|how to|moratoriums?|council|county|residents?|zoning|ordinance|petition|gov\.?|governor|mayor)\b/i
