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
export function start() {
  return {
    version: 1,
    marketVersion: 2,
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
  if(s?.marketVersion>2)throw new RangeError("Newer market")
  if(s?.version===1 && s.marketVersion===undefined && Array.isArray(s.positions) && s.positions.length===3){
    s.positions.push(...start().positions.slice(3))
    s.marketVersion=2
  }
  if (
    s?.version === 1 && s.marketVersion===2 &&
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
  const sectors=new Map<string,number>()
  for(const firm of firms){
    if(!sectors.has(firm.sector))sectors.set(firm.sector,(random()-.5)*.021)
  }
  g.positions.forEach((p, j) => {
    const spill=firms[i].sector===firms[j].sector ? .003:0
    const drift=(sectors.get(firms[j].sector)??0)+(positive?1:-1)*(i===j ? .012:spill)
    const next = Math.round(
      quote(g, j) * (1 + drift + (random() - 0.5) * 0.034),
    );
    p.history.push(Math.max(500, Math.min(250000, next)));
    p.history.shift();
  });
  g.cash += g.upgraded ? 1200 : 0;
  g.tick++;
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
