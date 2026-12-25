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
/** A headline must also say that someone is building, buying or partnering. */
export const MOVE = /\b(invest(s|ing|ment|ments|ed)?|expan(d|ds|ding|sion)|plants?|factory|factories|facility|facilities|partner(s|ed|ship)?|joint venture|jv|mou|to (build|set up|open|acquire)|sets? up|setting up|opens?|scouts?|tender|bids?|plans?|acquires?|raises?|funding|crore|manufactur\w+|sign(s|ed)|hub|launch(es)?)\b/i
