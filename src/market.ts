import {validEmployee,type Employee} from './staff.ts'
import {newPayroll,validPayroll,payrollTick,forecast} from './payroll.ts'
import {newResearch,validResearch,researchTick} from './research.ts'
import {rooms,roomLayout,layouts,validRooms} from './rooms.ts'
import {licenseIncome,licenseValue,newHQ,validHQ} from './headquarters.ts'
import {validPlan,planIssue,type Placement,type Point,type Kind} from "./navigation.ts"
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
type Entry = {
  tick:number
  kind:"buy"|"sell"|"dividend"
  firm:number
  qty:number
  unit:number
  profit:number
}
function record(g:Game, entry:Entry){
  g.activity.push(entry)
  if(g.activity.length>40)g.activity.shift()
}
function validEntry(e:Entry,tick:number) {
  return natural(e?.tick) && e.tick<=tick && ["buy","sell","dividend"].includes(e.kind)
    && natural(e.firm) && e.firm<firms.length && natural(e.qty) && e.qty>0
    && natural(e.unit) && e.unit>0 && natural(e.qty*e.unit) && Number.isSafeInteger(e.profit)
}
export function start() {
  return {
    version: 1,
    marketVersion: 12,
    hq:newHQ(),
    room:0,
    extensions:[] as Placement[][],
    research:newResearch(),
    payroll: newPayroll(),
    employee: null as Employee|null,
    layout: [] as Placement[],
    guided: true,
    realized: 0,
    dividends: 0,
    activity: [] as Entry[],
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
export const furnishings = {
  planter:{name:"Planter",cost:0,detail:"Decorative greenery"},
  workstation:{name:"Workstation",cost:35000,detail:"One staff seat"},
  server:{name:"Server",cost:18000,detail:"Earns $3 per market tick"},
  cabinet:{name:"File cabinet",cost:9000,detail:"Office decoration"},
} satisfies Record<Kind,{name:string,cost:number,detail:string}>

export function income(g:Game){
  return (g.upgraded?1200:0)+licenseIncome(g)+layouts(g).filter(layout=>layout.some(i=>i.kind==="server")).length*300
}
// Only cash and shares can actually fund recovery or a monitor.
export const liquidValue = (g: Game) =>
  g.cash +
  g.positions.reduce((n, p, i) => n + p.qty * quote(g, i), 0)
export const worth = (g:Game) =>
  liquidValue(g) + licenseValue(g) + layouts(g).reduce((sum,layout,i)=>sum+rooms[i].cost+
    layout.reduce((n,item)=>n+furnishings[item.kind].cost,0),0) +
  (g.upgraded ? equipment : 0);
const natural = (v: number) => Number.isSafeInteger(v) && v >= 0;
export function restore(raw: string | null): Game {
  if (raw === null) return start();
  const s = JSON.parse(raw);
  if(s?.marketVersion>12)throw new RangeError("Newer market")
  if(s?.version===1 && s.marketVersion===undefined && Array.isArray(s.positions) && s.positions.length===3){
    s.positions.push(...start().positions.slice(3))
    s.marketVersion=2
  }
  if (s?.marketVersion===2) {
    s.event=null
    s.marketVersion=3
  }
  if (s?.marketVersion===3)
    Object.assign(s,{marketVersion:4,realized:0,dividends:0,activity:[]})
  if(s?.marketVersion===4)
    Object.assign(s,{marketVersion:5,guided:s.step===0})
  if(s?.marketVersion===5)
    Object.assign(s,{marketVersion:6,layout:[]})
  if(s?.marketVersion===6){
    if(!Array.isArray(s.layout)||s.layout.length>1||s.layout.some((item:Placement)=>item?.kind!=="planter"))
      throw Error("Invalid legacy layout")
    s.marketVersion=7
  }
  if(s?.marketVersion===7)Object.assign(s,{marketVersion:8,employee:null})
  if(s?.marketVersion===8)Object.assign(s,{marketVersion:9,payroll:newPayroll()})
  if(s?.marketVersion===9)Object.assign(s,{marketVersion:10,research:newResearch()})
  if(s?.marketVersion===10)Object.assign(s,{marketVersion:11,room:0,extensions:[]})
  if(s?.marketVersion===11)Object.assign(s,{marketVersion:12,hq:newHQ()})
  if (
    s?.version === 1 && s.marketVersion===12 && validPlan(s.layout) && validEmployee(s.employee,s.layout) &&
    validPayroll(s.payroll,s.employee,s.research?.breaks===true) && validResearch(s) && validRooms(s) && validHQ(s) && typeof s.guided==="boolean" &&
    Number.isSafeInteger(s.realized) && natural(s.dividends) &&
    Array.isArray(s.activity) && s.activity.length<=40 && s.activity.every((e:Entry)=>validEntry(e,s.tick)) &&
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
// Share the exact integer allocation between the Sell preview and the executed order.
export function saleBasis(p:Game["positions"][number],qty:number){
  return Number((BigInt(p.basis)*BigInt(qty)+BigInt(p.qty)/2n)/BigInt(p.qty))
}
// Read-only executable quote; shares the same checks as trade.
export function previewTrade(g: Game, i: number, qty: number, buy: boolean) {
  const p = g.positions[i];
  if (!p || !natural(qty) || !qty) return null;
  const cost = quote(g, i) * qty;
  if (!natural(cost) || (buy ? cost > g.cash : qty > p.qty)) return null;
  // Integer half-up allocation even when the intermediate product exceeds 2^53.
  const basis = buy ? cost : saleBasis(p,qty)
  const profit=buy?0:cost-basis
  if (!Number.isSafeInteger(g.realized+profit) || (buy && !natural(p.basis+cost))) return null
  const bonus = (buy && g.step === 0) || (!buy && g.step === 1) ? rewards[g.step] : 0;
  const cashAfter = g.cash + (buy ? -cost : cost) + bonus;
  return {cost,basis,profit,bonus,cashAfter,quantityAfter:p.qty+(buy?qty:-qty)};
}
export function trade(g: Game, i: number, qty: number, buy: boolean) {
  const preview=previewTrade(g,i,qty,buy);
  if(!preview)return null;
  const p=g.positions[i];
  const {cost,basis,profit}=preview;
  p.basis += buy ? basis : -basis;
  p.qty += buy ? qty : -qty;
  g.cash += buy ? -cost : cost;
  const bonus = (buy && g.step === 0) || (!buy && g.step === 1) ? reward(g) : 0;
  g.realized+=profit
  record(g,{tick:g.tick,kind:buy?"buy":"sell",firm:i,qty,unit:quote(g,i),profit})
  return {cost,profit,bonus}
}
// A small invoice-matching job restores buying power without resetting positions.
export function contract(g:Game){
  if(g.upgraded)return null
  const lowest=Math.min(...firms.map((_,i)=>quote(g,i)))
  const floor=g.step===2 ? equipment : Math.max(equipment,lowest)
  if(g.step<2 && (g.cash>=lowest || g.positions.some(p=>p.qty)))return null
  const due=floor-liquidValue(g)
  if(due<=0)return null
  return {due}
}
export function settle(g:Game, answer:number, row:number) {
  const job=contract(g)
  const invoice=invoices[row]
  if(!job || !invoice || invoice.qty*invoice.rate!==answer)return 0
  g.cash+=job.due
  return job.due
}
export const invoices=[
  {label:"Shipping crates",qty:4,rate:1250},
  {label:"Solar cells",qty:3,rate:1800},
  {label:"Network cables",qty:5,rate:750},
  {label:"Tool kits",qty:2,rate:2400}
]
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
    const close=Math.max(500,Math.min(250000,next))
    // Every shareholder receives the same cash per share removed from the quote.
    const unit=(g.tick+1)%40===0 ? Math.min(close-500,Math.floor(close/200)) : 0
    if(unit && p.qty){
      const payment=unit*p.qty
      g.dividends+=payment
      g.cash+=payment
      record(g,{tick:g.tick+1,kind:"dividend",firm:j,qty:p.qty,unit,profit:0})
    }
    p.history.push(close-unit)
    p.history.shift();
  });
  g.cash += income(g);
  payrollTick(g)
  researchTick(g)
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

// Quoting and confirming share the same validation. The preview never mutates the office.
type PlacementQuote={error:string}|{layout:Placement[],cost:number,owned:boolean}
export function quotePlacement(g:Game,item:Placement,player?:Point):PlacementQuote{
  if(g.room&&item.kind==='workstation')return {error:"Staff work in the starter suite"}
  const current=roomLayout(g)
  const owned=current.some(existing=>existing.kind===item.kind)
  const layout=[...current.filter(existing=>existing.kind!==item.kind),{...item}]
  const issue=planIssue(layout,player)
  if(issue)return {error:issue}
  const cost=owned?0:furnishings[item.kind].cost
  if(cost>g.cash)return {error:"Not enough cash"}
  if(cost&&!g.upgraded&&g.cash-cost<equipment)return {error:"Keep $350 for the monitor"}
  return {layout,cost,owned}
}

export function placeItem(g:Game,item:Placement,player?:Point){
  const quote=quotePlacement(g,item,player)
  if("error" in quote)return false
  g.cash-=quote.cost
  if(g.room)g.extensions[g.room-1]=quote.layout
  else g.layout=quote.layout
  return true
}

// Reports are informational. Only confirmed purchases and trades change the balance.
export function staffReport(g:Game,money:(cents:number)=>string){
  if(!g.employee?.assigned)return ''
  switch(g.employee.id){
    case 'leo': {
      const rising=g.positions.filter(p=>p.history.at(-1)!>p.history.at(-2)!).length
      return rising+' of '+firms.length+' companies rose on the latest move.'
    }
    case 'sara': {
      const values=g.positions.map((p,i)=>p.qty*quote(g,i))
      const largest=Math.max(...values)
      if(!largest)return 'No open holdings. Buy a share to track your largest position.'
      return firms[values.indexOf(largest)].code+' accounts for '+(100*largest/values.reduce((a,b)=>a+b,0)).toFixed(1)+'% of your holdings ('+money(largest)+').'
    }
    case 'dev':
      return money(forecast(g,income(g),20))+' projected next minute after scheduled wages, excluding trades and dividends.'
  }
}
