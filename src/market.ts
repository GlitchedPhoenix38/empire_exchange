export const firms = [
  {
    "name": "Solaris Energy",
    "code": "SOL",
    "sector": "Infrastructure",
    "price": 4200,
    "good": "wins a rooftop solar contract",
    "bad": "reports a panel shortage"
  },
  {
    "name": "Nova Robotics",
    "code": "NOVA",
    "sector": "Technology",
    "price": 6800,
    "good": "ships its first warehouse robots",
    "bad": "delays a factory opening"
  },
  {
    "name": "FreshCart",
    "code": "FRSH",
    "sector": "Consumer",
    "price": 2500,
    "good": "opens a waterfront store",
    "bad": "faces delivery delays"
  },
  {
    "name": "AeroLink",
    "code": "AERO",
    "sector": "Transport",
    "price": 8800,
    "good": "adds a direct route to Aurelia",
    "bad": "grounds planes for inspections"
  },
  {
    "name": "Titan Motors",
    "code": "TTN",
    "sector": "Transport",
    "price": 19540,
    "good": "sells out its electric coupe",
    "bad": "recalls its latest van"
  },
  {
    "name": "Oceanic Shipping",
    "code": "OCN",
    "sector": "Transport",
    "price": 6730,
    "good": "wins a freight tender",
    "bad": "warns of port delays"
  },
  {
    "name": "Vertex Systems",
    "code": "VRTX",
    "sector": "Technology",
    "price": 11250,
    "good": "opens a server campus",
    "bad": "reports a service outage"
  },
  {
    "name": "Evergreen Foods",
    "code": "EVG",
    "sector": "Consumer",
    "price": 1690,
    "good": "secures a supermarket deal",
    "bad": "reports a poor harvest"
  },
  {
    "name": "Apex Construction",
    "code": "APX",
    "sector": "Infrastructure",
    "price": 5030,
    "good": "wins the harbor project",
    "bad": "loses a bridge contract"
  },
  {
    "name": "Mediora Labs",
    "code": "MED",
    "sector": "Consumer",
    "price": 7350,
    "good": "launches a skin care line",
    "bad": "faces packaging costs"
  },
  {
    "name": "Horizon Telecom",
    "code": "HZT",
    "sector": "Infrastructure",
    "price": 3870,
    "good": "expands its fiber network",
    "bad": "delays island service"
  },
  {
    "name": "Quantum Works",
    "code": "QWK",
    "sector": "Technology",
    "price": 12100,
    "good": "unveils a new processor",
    "bad": "misses a chip delivery"
  }
];
export const targets = [
  "Buy your first share",
  "Sell a share",
  "Install a second monitor",
  "Reach $2,000 net worth",
];
export const rewards = [10000, 15000, 20000, 30000];
export const equipment = 35000;
const cycles = [
  {name: "Steady", drift: 0, noise: .034},
  {name: "Expansion", drift: .004, noise: .038},
  {name: "Sell-off", drift: -.008, noise: .054},
  {name: "Recovery", drift: .004, noise: .044},
]
const shocks = [
  {sector:"Technology", story:"Chip deliveries stall", pressure:-.011},
  {sector:"Consumer", story:"Cold stores reopen", pressure:.009},
  {sector:"Transport", story:"Fuel shortage at the port", pressure:-.011},
  {sector:"Infrastructure", story:"Copper imports resume", pressure:.009},
  {sector:"Consumer", story:"Crop losses hit suppliers", pressure:-.011},
  {sector:"Technology", story:"New chip foundry opens", pressure:.009},
  {sector:"Infrastructure", story:"Steel mills halt production", pressure:-.011},
  {sector:"Transport", story:"Harbor clears cargo backlog", pressure:.009},
]
export function outlook(g: Game) {
  const phase = g.tick % 20
  const cycle = cycles[Math.floor(g.tick / 20) % cycles.length]
  const shock = g.event === null ? null : shocks[g.event]
  return {cycle, moves:20-phase, shock, remaining:shock ? 13-phase : 0}
}
export function start() {
  return {
    version: 1,
    marketVersion: 3,
    event: null as number|null,
    cash: 100000,
    step: 0,
    upgraded: false,
    tick: 0,
    news: "Aurelia Exchange opens for trading",
    positions: firms.map((f,j) => ({
      qty: 0,
      basis: 0,
      history: Array.from(
        { length: 24 },
        (_, i) =>
          f.price +
          Math.round(
            (Math.sin(i * 1.3+j) + Math.cos(i * 0.5-j)) * 85 + (i - 24) * 14,
          ),
      ).concat(f.price),
    })),
  };
}
export type Game = ReturnType<typeof start>;
export const quote = (g: Game, i: number) => g.positions[i].history.at(-1)!;
export const worth = (g: Game) =>
  g.cash +
  g.positions.reduce((n, p, i) => n + p.qty * quote(g, i), 0) +
  (g.upgraded ? equipment : 0);
const natural = (v: number) => Number.isSafeInteger(v) && v >= 0;
export function restore(raw: string | null): Game {
  if (raw === null) return start();
  const s = JSON.parse(raw);
  if(s?.marketVersion>3)throw new RangeError("Newer market")
  if(s?.version===1 && s.marketVersion===undefined && Array.isArray(s.positions) && s.positions.length===3){
    s.positions.push(...start().positions.slice(3))
    s.marketVersion=2
  }
  if (s?.marketVersion===2) {
    s.event=null
    s.marketVersion=3
  }
  if (
    s?.version === 1 && s.marketVersion===3 &&
    (s.event===null || (natural(s.event) && s.event<shocks.length && s.tick%20>=7 && s.tick%20<13)) &&
    natural(s.cash) &&
    natural(s.tick) &&
    natural(s.step) &&
    s.step <= targets.length &&
    typeof s.upgraded === "boolean" &&
    s.upgraded === s.step >= 3 &&
    typeof s.news === "string" &&
    Array.isArray(s.positions) &&
    s.positions.length === firms.length &&
    s.positions.every(
      (p: Game["positions"][0]) =>
        natural(p?.qty) &&
        natural(p.basis) &&
        (p.qty === 0) === (p.basis === 0) &&
        Array.isArray(p.history) &&
        p.history.length === 25 &&
        p.history.every((v) => natural(v) && v >= 500),
    ) &&
    natural(worth(s))
  )
    return s;
  throw Error("Incompatible save");
}
function reward(g: Game) {
  const amount = rewards[g.step++];
  g.cash += amount;
  return amount;
}
export function trade(g: Game, i: number, qty: number, buy: boolean) {
  const p = g.positions[i];
  if (!p || !natural(qty) || !qty) return null;
  const cost = quote(g, i) * qty;
  if (!natural(cost) || (buy ? cost > g.cash : qty > p.qty)) return null;
  const basis = buy ? cost : Math.round(p.basis * (qty / p.qty));
  p.basis += buy ? basis : -basis;
  p.qty += buy ? qty : -qty;
  g.cash += buy ? -cost : cost;
  const bonus = (buy && g.step === 0) || (!buy && g.step === 1) ? reward(g) : 0;
  return { cost, profit: buy ? 0 : cost - basis, bonus };
}
export function install(g: Game) {
  if (g.step !== 2 || g.upgraded || g.cash < equipment) return false;
  g.cash -= equipment;
  g.upgraded = true;
  reward(g);
  return true;
}
export function advance(g: Game, random=Math.random) {
  const i = Math.floor(g.tick / 4) % firms.length;
  const positive = Math.floor(g.tick / 4) % 5 < 3;
  if (g.tick % 4 === 0)
    g.news = firms[i].name + " " + (positive ? firms[i].good : firms[i].bad);
  const {cycle,shock}=outlook(g)
  const sectors=new Map<string,number>()
  for(const firm of firms){
    if(!sectors.has(firm.sector))sectors.set(firm.sector,(random()-.5)*.021)
  }
  g.positions.forEach((p, j) => {
    const spill=firms[i].sector===firms[j].sector ? .003:0
    const pressure=shock?.sector===firms[j].sector ? shock.pressure : 0
    const drift=pressure+cycle.drift+(sectors.get(firms[j].sector)??0)+(positive?1:-1)*(i===j ? .012:spill)
    const next = Math.round(
      quote(g, j) * (1 + drift + (random() - 0.5) * cycle.noise),
    );
    p.history.push(Math.max(500, Math.min(250000, next)));
    p.history.shift();
  });
  g.cash += g.upgraded ? 1200 : 0;
  g.tick++;
  // Announce before the first affected quote. A reload keeps the original draw.
  if (g.tick%20===7) g.event=Math.floor(random()*shocks.length)
  if (g.tick%20===13) g.event=null
  return g.step === 3 && worth(g) >= 200000 ? reward(g) : 0;
}

export function quantity(text:string){
  if(!/^\d{1,12}$/.test(text))return null
  return Number(text)||null
}

export function candles(points:number[],stride:number){
  if(![1,3,6].includes(stride))throw Error("Unsupported candle interval")
  const bars=[]
  for(let i=0;i<points.length-1;i+=stride){
    const slice=points.slice(i,i+stride+1)
    bars.push({open:slice[0],close:slice.at(-1)!,low:Math.min(...slice),high:Math.max(...slice)})
  }
  return bars
}
