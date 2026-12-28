import {roomDirectory} from './directory'
import {licenseValue} from './headquarters'
import {roomLayout,layouts,rooms} from './rooms'
import {chapter,chapters,lessons} from './guide'
import {teamPanel} from './team'
import {marketReaction} from './staffMotion'
import {shiftQuote} from './payroll'
import {scan} from './research'
import {platform} from "./platform"
import { preferences } from "./preferences";
import {desk,route,type Point,inspectTile,footprintLabel,type Placement,type Kind,spans,clear,spawn,chairApproach} from "./navigation";
import { SaveSlot, key } from "./storage";
import { office } from "./office";
import {
  furnishings,quotePlacement,placeItem,income,saleBasis,
  candles,quantity,advance,outlook,contract,settle,invoices,
  equipment,
  firms,
  install,
  quote,
  rewards,
  targets,
  trade, previewTrade,
  worth,
} from "./market";

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const terminal = el("terminal") as HTMLDialogElement,
  menu = el("menu") as HTMLDialogElement;
const job=el("job") as HTMLDialogElement
const report=el("report") as HTMLDialogElement
const holdings=el("holdings") as HTMLDialogElement
const canvas = el("world") as HTMLCanvasElement;
const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: n % 100 ? 2 : 0,
  }).format(n / 100);
const compact=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:1})
function balance(id:string,n:number){
  const label=el(id)
  label.title=money(n)
  label.textContent=n>=1000000?compact.format(n/100):label.title
}
function storage(){
  try {return window.localStorage} catch {return null}
}
const directory=el('directory') as HTMLDialogElement
const recruit=el('recruit') as HTMLDialogElement
const manual=el('manual') as HTMLDialogElement
const catalog=el("catalog") as HTMLDialogElement
const slot=new SaveSlot(platform.progress)
const recovery=el("recovery") as HTMLDialogElement
let game=slot.game
function saveStatus(){
  const status=slot.status
  const message={
    ready:"Opening progress…", saved:platform.portal?"✓ Saved to CrazyGames":"✓ Saved on device",
    session:"Session only", conflict:"Another tab changed this office. Reload to use its latest progress.",
    future:"This office or its backup belongs to a newer game version. Open that version to continue saving.",
    damaged:"The current save could not be read. Your original data stays untouched unless you choose recovery.",
    unavailable:platform.portal?"CrazyGames progress is unavailable. Reload to retry or play without saving.":"Device storage failed. Check free space and browser settings. Reloading discards unsaved changes."
  }[status]
  el("saving").textContent=status==="saved"||status==="ready"?message:"Session only"
  const where=platform.portal?"CrazyGames manages progress. Sign in on the platform for cross-device saves.":"Progress saves in this browser on this device."
  el("storage").textContent=status==="saved"?where:message
  if(platform.portal)button("reload").textContent="Retry CrazyGames progress"
  if(status==="saved"||status==="session"||status==="ready")return
  el("problem").textContent=message
  const previous=slot.fallback
  button('restore').hidden=!previous
  if(previous)button('restore').textContent='Restore backup · '+money(worth(previous.game))
  if(!recovery.open){platform.play(false);manual.close();directory.close();recruit.close();catalog.close();job.close();report.close();holdings.close();terminal.close();menu.close();recovery.showModal()}
}
function save(recover=false){
  const commit=()=>{
    slot.write(recover)
    if(recover&&slot.status==='saved'){
      game=slot.game;hud();recovery.close()
    }
    saveStatus()
  }
  if(navigator.locks)void navigator.locks.request(key,commit).catch(()=>{
    slot.status="unavailable";saveStatus()
  })
  else commit()
}
recovery.oncancel=e=>e.preventDefault()
button('restore').onclick=()=>save(true)
button('reload').onclick=()=>location.reload()
button('session').onclick=()=>{slot.status="session";recovery.close();saveStatus()}
addEventListener('storage',e=>{
  if(e.key===key||e.key===null){slot.check();saveStatus()}
})
function portfolio(){
  const list=el('breakdown')
  list.replaceChildren()
  function line(name:string,amount:number,profit?:number){
    const item=document.createElement('div'),value=document.createElement('span')
    item.className='asset'
    value.textContent=money(amount)
    if(profit!==undefined){
      const gain=document.createElement('em')
      gain.className=profit<0?'down':'up'
      gain.textContent='Open P/L '+money(profit)
      value.append(gain)
    }
    item.append(name,value);list.append(item)
  }
  line('Cash',game.cash)
  const shift=shiftQuote(game)
  if(shift&&game.payroll.shifts){
    line('Staff sales to date',game.payroll.earned)
    line('Wages paid to date',-game.payroll.shifts*shift.wage)
  }
  game.positions.forEach((p,i)=>{
    if(p.qty){
      const value=p.qty*quote(game,i)
      line(firms[i].name+' × '+p.qty,value,value-p.basis)
    }
  })
  if(game.upgraded)line('Second monitor',equipment)
  if(licenseValue(game))line('Headquarters licenses',licenseValue(game))
  layouts(game).forEach((layout,i)=>{
    if(i)line(rooms[i].name,rooms[i].cost)
    for(const {kind} of layout){
      const item=furnishings[kind]
      if(item.cost)line(item.name+(i?' · '+rooms[i].name:''),item.cost)
    }
  })
  el("returns").textContent="Realized "+money(game.realized)+" · Dividends "+money(game.dividends)
  el("entries").replaceChildren(...game.activity.slice().reverse().map(e=>{
    const row=document.createElement("div")
    const name=document.createElement("b"),value=document.createElement("span")
    const sale=e.kind==="sell"
    name.textContent="Day "+(1+Math.floor((e.tick-Number(e.kind==="dividend"))/40))+" · "+e.kind.toUpperCase()+" "+firms[e.firm].code
    value.textContent=e.qty+" × "+money(e.unit)+" = "+money(e.unit*e.qty)+(sale?" · P/L "+money(e.profit):"")
    value.className=sale&&e.profit<0?"down":e.kind==="buy"?"":"up"
    row.append(name,value)
    return row
  }))
  if(!game.activity.length)el("entries").textContent="Your trades and daily dividends will appear here."
  el('balance').textContent='Net worth  '+money(worth(game))
}
function hud() {
  if(holdings.open)portfolio()
  const step=chapter(game)
  const guiding=game.guided&&step<chapters.length
  el("intro").hidden=!guiding
  button("guideOpen").textContent=guiding?"Guide "+(step+1)+"/"+chapters.length+" · "+chapters[step]:"Tutorial"
  button("resumeGuide").hidden=step===chapters.length
  button("resumeGuide").textContent=game.guided?"Hide guide":"Resume guide"
  const teamStep=[5,6,8,9].includes(step)
  for(const [id,on] of Object.entries({interact:step<4,manage:step===4||teamStep||step===10||step===11,
    rooms:step===10||step===11,hqTab:step===11,hqUpgrade:step===11,
    assets:step===7,furnish:step===4,workstation:step===4,team:teamStep,assign:step===6,startShift:step===8,
    researchTab:step===9,fundResearch:step===9&&!game.research.remaining})){
    button(id).classList.toggle("highlight",guiding&&on)
  }
  el('income').textContent=income(game)?'+'+money(income(game)/3)+'/s':'$0/s'
  el('level').textContent=game.step===4?'Founder':'Lv. '+(1+game.step)
  ;(el('xp') as HTMLProgressElement).value=game.step
  balance("cash",game.cash)
  balance("worth",worth(game))
  const {shock,remaining,cycle}=outlook(game)
  el("wire").textContent = shock ? shock.story+" · "+remaining+" moves left" : cycle.name+" · "+game.news
  el("chapter").textContent =
    game.step < 4
      ? "First steps  ·  " + (game.step + 1) + " / 4"
      : "First steps  ✓";
  el("objective").textContent = targets[game.step] ?? "Office established";
  el("reward").textContent =
    game.step < 4
      ? "Reward  +" + money(rewards[game.step])
      : game.payroll.remaining?"Shift · "+game.payroll.remaining+" ticks left":"Base income +"+money(income(game))+" / 3s";
}
let selected = 0,
  amount:number|null = 1;
const custom=el('quantity') as HTMLInputElement
custom.oninput=()=>{amount=quantity(custom.value);market()}
function setAmount(n:number){
  amount=n
  custom.value=n?String(n):''
  custom.placeholder=n?'':'Max'
}
let timer = 0;
function notice(message: string) {
  el("notice").textContent = message;
  el("notice").hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el("notice").hidden = true), 3100);
}
let stride=1
const periods=document.querySelectorAll<HTMLButtonElement>('[data-stride]')
periods.forEach(b=>b.onclick=()=>{
  stride=Number(b.dataset.stride)
  periods.forEach(p=>p.setAttribute('aria-pressed',String(p===b)))
  chart()
})
function chart() {
  const points = game.positions[selected].history;
  const ctx = (el("chart") as HTMLCanvasElement).getContext("2d")!;
  const low = Math.min(...points),
    high = Math.max(...points);
  const y = (v: number) => 214 - ((v - low) / Math.max(1, high - low)) * 184;
  ctx.clearRect(0, 0, 680, 240);
  ctx.fillStyle = "#254056";
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 19 + i * 40, 680, 2);
  const bars=candles(points,stride)
  const gap=680/bars.length,width=Math.min(66,gap*.64)
  bars.forEach(({open,close,low,high},i)=>{
    const a=y(open),b=y(close),x=gap*(i+.5)
    ctx.fillStyle=close>=open?'#61e7b0':'#ff8986'
    ctx.fillRect(x-2,y(high),4,Math.max(2,y(low)-y(high)))
    ctx.fillRect(x-width/2,Math.min(a,b),width,Math.max(3,Math.abs(a-b)))
  })
  el('chart').setAttribute('aria-label',bars.length+' candles, '+(stride*3)+' seconds each. Range '+money(low)+' to '+money(high))
}
const orderSize = (buy: boolean) =>
  amount===null?0:amount ||
  (buy
    ? Math.floor(game.cash / quote(game, selected))
    : game.positions[selected].qty);
function trend(node:HTMLCanvasElement,values:number[]){
  const c=node.getContext('2d')!
  const low=Math.min(...values),range=Math.max(1,Math.max(...values)-low)
  c.clearRect(0,0,node.width,node.height)
  c.beginPath()
  c.strokeStyle=values.at(-1)!>=values[0]?'#6ee8ba':'#ff968f'
  c.lineWidth=3.5
  c.lineJoin='round'
  values.forEach((value,i)=>c.lineTo(2+i*116/(values.length-1),36-(value-low)*31/range))
  c.stroke()
}
const rows = firms.map((f, i) => {
  const b = document.createElement("button");
  const spark=document.createElement('canvas')
  spark.width=120;spark.height=40
  b.append(f.name,spark,document.createElement("span"));
  b.onclick = () => {
    selected = i;
    setAmount(1);
    el("receipt").textContent = "";
    market();
  };
  el("list").append(b);
  return b;
});
const sizes = Array.from(
  document.querySelectorAll<HTMLButtonElement>(".qty button"),
);
sizes.forEach(
  (b, i) =>
    (b.onclick = () => {
      setAmount([1, 10, 100, 0][i]);
      market();
    }),
);
const affected=rows.map((row,i)=>{
  const b=document.createElement("button")
  b.onclick=()=>{
    report.close()
    row.click()
    row.scrollIntoView({block:"nearest"})
  }
  el("affected").append(b)
  return b
})
button("bulletin").onclick=()=>{report.showModal();risk()}
function risk(){
  const {cycle,moves,shock,remaining}=outlook(game)
  const direction=shock?.pressure??cycle.drift
  const sign=direction<0?"▼ ":direction>0?"▲ ":"◆ "
  const summary=shock ? shock.sector+" · "+remaining+" left" : cycle.name+" · "+moves+" left"
  el("signal").textContent=sign+summary+"  ›"
  button("bulletin").dataset.tone=direction<0?"loss":direction>0?"gain":"calm"
  const top=scan(game)
  el("headline").textContent=(top?.alert?'Alert · '+firms[top.firm].code+' · ':'')+(shock?.story??game.news)
  if(!report.open)return
  el("reportTitle").textContent=cycle.name+" · "+moves+" moves left"
  el("story").textContent=shock ? shock.story+" · "+remaining+" moves left" : "No active supply shock"
  const sector=shock?.sector??firms[selected].sector
  const bar=el("window") as HTMLProgressElement
  bar.hidden=!shock
  bar.value=remaining
  const broad=cycle.drift<0?"Selling pressure and wider price swings.":cycle.drift>0?"Buying pressure across the market.":"No broad market pressure."
  el("analysis").textContent=broad+(shock?" "+sector+" prices face "+(direction<0?"downward":"upward")+" pressure.":"")+" Prices can move either way. One move every 3s."
  el("companyNews").textContent=game.news
  const scanner=button('scanner')
  scanner.hidden=!top
  if(top){
    scanner.textContent=(top.alert?'Alert':'Largest move')+' · '+firms[top.firm].code+' '+
      (top.change>0?'+':'')+(top.change*100).toFixed(2)+'% · Inspect'
    scanner.onclick=()=>affected[top.firm].click()
  }
  el("scope").textContent=sector+" · select a stock"
  let exposure=0
  affected.forEach((b,i)=>{
    b.hidden=firms[i].sector!==sector
    if(b.hidden)return
    const qty=game.positions[i].qty
    exposure+=qty*quote(game,i)
    b.textContent=firms[i].code+" · "+qty+" held"
  })
  el("exposure").textContent=sector+" holdings · "+money(exposure)
}
function teach(){
  const enabled=game.guided && game.step<3
  el("coach").hidden=!enabled
  for(const id of ["buy","sell","upgrade"])button(id).classList.remove("highlight")
  if(!enabled)return
  const action=button("hintAction")
  const owned=game.positions.findIndex(p=>p.qty>0)
  if(contract(game)){
    action.hidden=true
    button("upgrade").classList.add("highlight")
    el("guideStep").textContent="Recovery"
    el("lesson").textContent="Choose Recovery contract. Multiply quantity by unit price. A wrong answer costs nothing."
    return
  }
  const needsCash=game.step===2 && button("upgrade").disabled
  const sell=game.step===1 || needsCash
  const focus=sell ? (game.positions[selected].qty ? selected : owned) :
    firms.findIndex((_,i)=>quote(game,i)<=game.cash)
  const target=sell?"sell":game.step===0?"buy":"upgrade"
  const ready=!button(target).disabled
  el("guideStep").textContent="Guide "+(chapter(game,true)+1)+"/"+chapters.length+" · "+chapters[chapter(game,true)]
  action.hidden=ready || focus<0
  action.textContent=focus>=0?"Select 1 "+firms[focus].code:""
  action.onclick=()=>rows[focus]?.click()
  if(ready)button(target).classList.add("highlight")
  const n=orderSize(!sell),unit=quote(game,selected),total=n*unit
  const order=n+" "+firms[selected].code+" × "+money(unit)+" = "+money(total)
  if(target==="upgrade"){
    el("lesson").textContent="Choose Second monitor for $350. Earn $12 every 3s. The goal adds $200."
  }else if(!ready){
    el("lesson").textContent=amount===null?"Enter a whole number above zero. Select 1 resets the order.":
      sell?"Choose a stock you own. Sell at most "+game.positions[selected].qty+" of this one.":
      "This order exceeds your cash. Select one affordable share."
  }else if(sell){
    const p=game.positions[selected]
    el("lesson").textContent=order+". "+(needsCash?"Sell to raise "+money(equipment-game.cash)+" for the monitor.":
      "Sell to realize "+money(total-saleBasis(p,n))+" P/L at this quote.")
  }else{
    el("lesson").textContent=order+". Buy leaves "+money(game.cash-total)+" before the $100 reward. Prices can fall."
  }
}
function market() {
  const p = game.positions[selected],
    price = quote(game, selected);
  const change = price - p.history[0];
  el("funds").textContent = money(game.cash);
  rows.forEach((b, i) => {
    b.classList.toggle("chosen", i === selected);
    b.setAttribute('aria-pressed',String(i===selected))
    trend(b.querySelector('canvas')!,game.positions[i].history)
    b.lastElementChild!.textContent =
      firms[i].code + "  ·  " + money(quote(game, i));
  });
  sizes.forEach((b, i) =>
    b.classList.toggle("chosen", [1, 10, 100, 0][i] === amount),
  );
  el("sessionClock").textContent='Aurelia · Day '+(1+Math.floor(game.tick/40))
  el("orderLabel").textContent='Order · '+firms[selected].code
  el("low").textContent='Low '+money(Math.min(...p.history))
  el("high").textContent='High '+money(Math.max(...p.history))
  el("price").textContent = money(price);
  el("ticker").textContent = firms[selected].name + " · "+firms[selected].sector;
  el("change").className = change < 0 ? "down" : "up";
  el("change").textContent =
    (change < 0 ? "▼ " : "▲ ") +
    ((100 * Math.abs(change)) / p.history[0]).toFixed(2) +
    "%";
  risk()
  el("owned").textContent =
    p.qty + (p.qty===1?" share":" shares")+" held · P/L " + money(p.qty * price - p.basis);
  el("positionValue").textContent="Position "+money(p.qty*price)+(p.qty?" · Avg "+money(Math.round(p.basis/p.qty))+" · Basis "+money(p.basis):"")
  const limit=Math.floor(game.cash/price)
  custom.setAttribute("aria-invalid",String(amount===null))
  const estimate=el('estimate')
  if(amount===null)estimate.textContent='Enter a positive whole number'
  else if(!amount)estimate.textContent='Max buy '+limit+' · Max sell '+p.qty
  else if(amount>limit&&amount>p.qty)estimate.textContent='Can buy '+limit+' · Can sell '+p.qty
  else estimate.textContent='Total '+money(amount*price)+' · Can buy '+limit
  for(const buy of [true,false]){
    const side=buy?'buy':'sell',n=orderSize(buy);
    const preview=previewTrade(game,selected,n,buy);
    button(side).disabled=!preview;
    el(side+'PreviewTotal').textContent=preview
      ? n+(n===1?' share · ':' shares · ')+money(preview.cost)
      : 'Unavailable';
    el(side+'PreviewDetail').textContent=preview
      ? (buy?'':'P/L '+money(preview.profit)+' · ')+
        'Cash after '+money(preview.cashAfter)+(preview.bonus?' (incl. '+money(preview.bonus)+' reward)':'')
      : (amount===null?'Enter a valid quantity':buy&&(!n||n>limit)?'Insufficient buying power':!buy&&(!n||n>p.qty)?'Not enough shares':'Order outside supported range');
  }
  const upgrade = button("upgrade");
  const recovery=contract(game)
  upgrade.hidden = game.step !== 2 && !recovery
  if(job.open){
    el("payment").textContent=recovery?"Current fee · "+money(recovery.due):"Shortfall covered"
    if(!recovery)job.close()
  }
  upgrade.disabled = !recovery && game.cash < equipment;
  upgrade.textContent = recovery
    ? "Recovery contract"
    : game.cash < equipment
      ? "Sell holdings for $350"
      : "Second monitor · " + money(equipment);
  teach();
  chart();
}
function complete(message: string) {
  save();
  hud();
  market();
  el("receipt").textContent = message;
}
for (const buy of [true, false]) {
  button(buy ? "buy" : "sell").onclick = () => {
    const n = orderSize(buy),
      result = trade(game, selected, n, buy);
    if (!result) return;
    complete(
      (buy ? "Bought " : "Sold ") +
        n +
        " " +
        firms[selected].code +
        " @ " + money(result.cost/n) + " · " +
        money(result.cost) +
        (buy ? "" : " · P/L " + money(result.profit)) +
        (result.bonus ? " · Bonus +" + money(result.bonus) : ""),
    );
  };
}
button("upgrade").onclick = () => {
  const offer=contract(game)
  if (offer) {
    const row=game.tick%invoices.length
    const {label,qty,rate}=invoices[row]
    el("invoice").textContent=label+" · "+qty+" × "+money(rate)
    el("jobStatus").textContent="Mistakes cost nothing. The fee tracks your current shortfall."
    el("payment").textContent="Current fee · "+money(offer.due)
    const correct=qty*rate
    const options=[correct-rate,correct+rate]
    options.splice(row%3,0,correct)
    el("answers").replaceChildren(...options.map(value=>{
      const b=document.createElement("button")
      b.textContent=money(value)
      b.onclick=()=>{
        if(!job.open)return
        const fee=settle(game,value,row)
        if(!fee){el("jobStatus").textContent="Try again. Multiply the number of items by the unit price.";return}
        job.close()
        complete("Invoice checked · +"+money(fee)+(game.step===2 && game.cash<equipment?" · Sell remaining shares for the monitor.":""))
      }
      return b
    }))
    job.showModal()
    return;
  }
  if (!install(game)) return;
  complete("Monitor installed");
  terminal.close();
  notice("Second monitor installed · +$12 every 3s");
};

function launch() {
  const view = office(canvas);
  preferences(storage(),view.quality)
  let feedHistory:number[]|undefined,feedTick=-1
  const keys = new Set<string>();
  let near = false,
    pendingOpen=false,auto = false,
    path:Point[]=[];
  button('camera').onclick=()=>{button('camera').textContent=view.toggle()?'Overview':'Follow'}
  let joyX = 0,
    joyY = 0,
    active: number | null = null;
  let managing=false
  let preview:Placement|undefined
  let shown=roomLayout(game)
  let inspected:Point|null=null
  const defaults:Record<Kind,Point>={
    planter:{x:1.5,z:1.5},workstation:{x:-1.5,z:1.5},
    server:{x:3.5,z:.5},cabinet:{x:3.5,z:2.5}
  }
  function renderPlan(item?:Placement){
    preview=item
    inspected=null
    const quote=item&&quotePlacement(game,item,view.pos)
    const valid=!!quote&&!("error" in quote)
    for(const id of ["turn","cancelPlan","place"])button(id).hidden=!item
    button("place").disabled=!valid
    button('workstation').hidden=game.room!==0
    const room=rooms[game.room]
    el('location').textContent=room.name+' · Floor '+room.floor
    el('catalogTitle').previousElementSibling!.textContent=room.name+' · One of each'
    view.roomStyle(game.room)
    view.decorate(game.hq.finishes[game.room],game.hq.tier)
    button("rooms").hidden=button("team").hidden=button("done").hidden=button("furnish").hidden=!!item
    view.inspect(null,false)
    view.furnish(roomLayout(game),item,valid,game.room?null:game.employee)
    el("cell").textContent=item?furnishings[item.kind].name+" · "+footprintLabel(item)+" · "+(item.turn*90)+"°":"Inspect floor"
    const info=el("cellInfo")
    info.classList.toggle("down",!!item&&!valid)
    if(!quote){
      const step=chapter(game)
      info.textContent=game.guided&&step===11?"Rooms → Headquarters":game.guided&&step===10?"Rooms → Expand":game.guided&&step===4?"Furnish → Workstation":
        game.guided&&[5,6,8,9].includes(step)?"Team → "+chapters[step]:"Select a tile or choose Furnish"
      return
    }
    info.textContent="error" in quote?quote.error:quote.owned?"Move · Free":quote.cost?
      "After purchase · "+money(game.cash-quote.cost):"Tap a tile · Free"
    button("place").textContent=!("error" in quote)&&quote.cost?"Place · "+money(quote.cost):"Place"
  }
  renderPlan()
  const choices=new Map<Kind,HTMLElement>()
  for(const kind of Object.keys(furnishings) as Kind[]){
    const item=furnishings[kind],choice=button(kind)
    const title=document.createElement("b"),detail=document.createElement("span"),price=document.createElement("strong")
    title.textContent=item.name
    detail.textContent=spans[kind]+" × 1 · "+item.detail
    choice.append(title,detail,price)
    choices.set(kind,price)
    choice.onclick=()=>{
      catalog.close()
      const owned=roomLayout(game).find(entry=>entry.kind===kind)
      const {x,z}=inspected??owned??defaults[kind]
      renderPlan({kind,x,z,turn:owned?.turn??0})
      button("turn").focus()
    }
  }
  button("furnish").onclick=()=>{
    for(const [kind,price] of choices){
      const owned=roomLayout(game).some(entry=>entry.kind===kind)
      price.textContent=owned?"Move":furnishings[kind].cost?money(furnishings[kind].cost):"Free"
      price.classList.toggle("up",owned)
    }
    catalog.showModal()
  }
  function cancelPlan(){
    renderPlan()
    button("furnish").focus()
  }
  button("cancelPlan").onclick=cancelPlan
  button("turn").onclick=()=>{if(preview)renderPlan({...preview,turn:(preview.turn+1)%4})}
  button("place").onclick=()=>{
    if(!preview||!placeItem(game,preview,view.pos))return
    const name=furnishings[preview.kind].name
    shown=roomLayout(game)
    renderPlan()
    el("cellInfo").textContent=name+" placed"+(game.guided&&chapter(game)===5?" · Open Team":"")
    button("furnish").focus()
    hud()
    save()
  }
  function manage(on:boolean){
    reset()
    managing=on
    document.body.classList.toggle("planning",on)
    button("manage").setAttribute("aria-pressed",String(on))
    el("plan").hidden=!on
    renderPlan()
    view.manage(on)
    if(on)button("done").focus()
  }
  const team=teamPanel(()=>game,money,()=>{
    renderPlan()
    hud()
    save()
  },()=>button("workstation").click())
  button("team").onclick=()=>team.open()
  const floors=roomDirectory(directory,()=>game,money,travel=>{
    if(travel){
      reset()
      view.pos.set(spawn.x,0,spawn.z)
      shown=roomLayout(game)
      renderPlan()
      el('cellInfo').textContent=rooms[game.room].name+' · Floor '+rooms[game.room].floor
      button('done').focus()
    }else renderPlan()
    hud()
    save()
  })
  button('rooms').onclick=()=>floors.open()
  button("manage").onclick=()=>manage(true)
  button("done").onclick=()=>manage(false)
  let sprint=false
  const run=button('run')
  run.onclick=()=>{
    sprint=!sprint
    run.setAttribute('aria-pressed',String(sprint))
  }
  const fold=button('fold')
  fold.onclick=()=>{
    const folded=fold.parentElement!.classList.toggle('folded')
    fold.setAttribute('aria-expanded',String(!folded))
  }
  const stick = el("stick");
  function reset() {
    pendingOpen=false;
    drag=undefined;
    keys.clear();
    path = [];
    auto = false;
    joyX = joyY = 0;
    active = null;
    (stick.firstElementChild as HTMLElement).style.transform = "";
  }
  function interact() {
    if (terminal.open || holdings.open || menu.open || recovery.open) return;
    reset();
    if (near) {
      el("receipt").textContent = targets[game.step] ?? "Office established";
      market();
      terminal.showModal();
    } else {
      path=route(view.pos,desk,roomLayout(game));
      auto = true;
    }
  }

  function guide(on:boolean){
    game.guided=on
    save();hud()
    if(terminal.open)teach()
    if(menu.open)menu.close()
  }
  button("skipDesk").onclick=button("skipOffice").onclick=()=>guide(false)
  button("resumeGuide").onclick=()=>guide(!game.guided)
  let page=0
  function showLesson(index:number){
    page=Math.max(0,Math.min(chapters.length-1,index))
    const content=lessons(game,selected,money)[page]
    el("pageCount").textContent="Tutorial · "+(page+1)+" / "+chapters.length+" · Market paused"
    el("lessonTitle").textContent=chapters[page]
    const progress=el("lessonProgress") as HTMLProgressElement
    progress.max=chapters.length
    progress.value=page+1
    el("instruction").textContent=content.action
    el("reason").textContent=content.why
    el("example").textContent=content.example
    el("helpTip").textContent=content.tip
    button("previous").disabled=page===0
    button("nextLesson").textContent=page===chapters.length-1?"Done":"Next"
    manual.scrollTop=0
  }
  function openGuide(){
    reset()
    platform.play(false)
    showLesson(chapter(game,terminal.open))
    manual.showModal()
  }
  button("guideOpen").onclick=button("deskHelp").onclick=button("reviewGuide").onclick=openGuide
  button("previous").onclick=()=>showLesson(page-1)
  button("currentLesson").onclick=()=>showLesson(chapter(game,terminal.open))
  button("nextLesson").onclick=()=>page===chapters.length-1?manual.close():showLesson(page+1)
  manual.onclose=()=>{if(!menu.open&&!recovery.open)platform.play(true)}
  button('assets').onclick=()=>{
    reset();portfolio();holdings.showModal()
  }
  button("history").onclick=()=>{
    portfolio()
    ;(el("ledger") as HTMLDetailsElement).open=true
    button("goDesk").hidden=true
    holdings.showModal()
    el("ledger").scrollIntoView({block:"nearest"})
  }
  holdings.onclose=()=>{button("goDesk").hidden=false}
  button('goDesk').onclick=()=>{holdings.close();interact();pendingOpen=auto}
  function pause() {
    if (!terminal.open && !menu.open) {
      reset();
      platform.play(false)
      menu.showModal();
    }
  }
  document
    .querySelectorAll("dialog .close")
    .forEach((b) =>
      b.addEventListener("click", () => b.closest("dialog")!.close()),
    );
  button("pause").onclick = pause;
  button("interact").onclick = ()=>{
    interact()
    if(game.guided && game.step<3)pendingOpen=auto
  }
  addEventListener("keydown", (e) => {
    if (manual.open || directory.open || recruit.open || catalog.open || terminal.open || holdings.open || menu.open || recovery.open || e.ctrlKey || e.metaKey || e.altKey)
      return;
    if(e.code==='KeyF'&&!e.repeat&&!preview){
      if(!managing)manage(true)
      floors.open()
      return
    }
    if(e.code==="KeyT"&&!e.repeat&&!preview){
      if(!managing)manage(true)
      team.open()
      return
    }
    if(e.code==="KeyB"&&!e.repeat){manage(!managing);return}
    if(managing){
      if(e.key==="Escape"){
        if(preview)cancelPlan()
        else manage(false)
      }
      if(preview&&e.key.startsWith("Arrow")){
        e.preventDefault()
        const x=preview.x+Number(e.key==="ArrowRight")-Number(e.key==="ArrowLeft")
        const z=preview.z+Number(e.key==="ArrowDown")-Number(e.key==="ArrowUp")
        if(inspectTile({x,z}))renderPlan({...preview,x,z})
      }
      if(e.code==="KeyR"&&preview&&!e.repeat)button("turn").click()
      return
    }
    if (e.key === "Escape") {
      e.preventDefault();
      pause();
      return;
    }
    if(e.code==='KeyP'&&!e.repeat)button('assets').click()
    if(e.code==='KeyC'&&!e.repeat)button('camera').click()
    if (e.code === "KeyE" && !e.repeat) interact();
    if (
      [
        "KeyW","ShiftLeft","ShiftRight",
        "KeyA",
        "KeyS",
        "KeyD",
        "ArrowUp",
        "ArrowLeft",
        "ArrowRight",
        "ArrowDown",
      ].includes(e.code)
    ) {
      e.preventDefault();
      keys.add(e.code);
    }
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", reset);
  document.addEventListener("visibilitychange", () => {
    last=performance.now()
    if (document.hidden) {
      reset();
      save();
    }
  });
  let drag:{id:number,x:number,start:number,y:number,moved:boolean}|undefined
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,start:e.clientX,x:e.clientX,y:e.clientY,moved:false}
  }
  canvas.onpointermove=e=>{
    if(managing){canvas.style.cursor="crosshair";return}
    if(!drag){canvas.style.cursor=view.computer(e.clientX,e.clientY)?"pointer":"";return}
    if(drag.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.start,e.clientY-drag.y)>7)drag.moved=true
    if(drag.moved)view.orbit((drag.x-e.clientX)*.005)
    drag.x=e.clientX
  }
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(managing){
      drag=undefined
      const p=view.ground(e.clientX,e.clientY)
      const selected=p&&inspectTile(p)
      if(preview){
        if(selected)renderPlan({...preview,x:selected.x,z:selected.z})
        return
      }
      inspected=selected
      if(selected){
        const reserved:Point[]=[spawn,view.pos]
        const station=roomLayout(game).find(item=>item.kind==="workstation")
        if(station)reserved.push(chairApproach(station))
        selected.free=selected.free&&clear(selected.x,selected.z,roomLayout(game))&&
          reserved.every(p=>Math.abs(selected.x-p.x)>=.65||Math.abs(selected.z-p.z)>=.65)
      }
      view.inspect(selected,!!selected?.free)
      el("cell").textContent=selected?"Tile "+selected.name:"Inspect floor"
      el("cellInfo").textContent=selected?(selected.free?"Open floor · 1 m²":"Reserved · keep clear"):"Select inside the suite"
      return
    }
    if(!drag.moved){
      if(view.computer(e.clientX,e.clientY)){
        drag=undefined;interact();pendingOpen=auto;return
      }
      const p=view.ground(e.clientX,e.clientY)
      if(p){path=route(view.pos,p,roomLayout(game));auto=false}
    }
    drag=undefined
  }
  canvas.onpointercancel=()=>drag=undefined
  stick.onpointerdown = (e) => {
    active = e.pointerId;
    stick.setPointerCapture(active);
    steer(e);
  };
  function steer(e: PointerEvent) {
    if (active !== e.pointerId) return;
    const r = stick.getBoundingClientRect();
    const x = e.clientX - r.x - r.width / 2,
      y = e.clientY - r.y - r.height / 2;
    const d = Math.max(32, Math.hypot(x, y));
    joyX = x / d;
    joyY = y / d;
    (stick.firstElementChild as HTMLElement).style.transform =
      "translate(" + joyX * 30 + "px," + joyY * 30 + "px)";
  }
  stick.onpointermove = steer;
  stick.onlostpointercapture = (e) => {
    if (active === e.pointerId) reset();
  };
  const down = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  let last = performance.now(),
    elapsed = 0;
  function draw(time: number) {
    const activeSeconds=Math.max(0,Math.min(1,(time-last)/1000))
    const dt = Math.min(0.1,activeSeconds);
    last = time;
    if (!manual.open && !menu.open && !recovery.open && !document.hidden) {
      elapsed += activeSeconds;
      if (elapsed >= 3) {
        elapsed -= 3;
        const previousDividends=game.dividends
        const bonus = advance(game);
        if(game.employee?.assigned)view.react(marketReaction(game,selected))
        const paid=game.dividends-previousDividends
        if(paid){
          const message="Dividend payment +"+money(paid)
          if(terminal.open)el("receipt").textContent=message
          else notice(message)
        }
        save();
        hud();
        if(preview)renderPlan(preview)
        team.refresh()
        floors.refresh()
        if (terminal.open) {
          market();
          if (bonus)
            el("receipt").textContent = "Office established! +" + money(bonus);
        } else if (bonus) notice("Office established! +" + money(bonus));
      }
      const sx = down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft") + joyX;
      const sy = down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + joyY;
      const a=view.angle()
      let dx=Math.cos(a)*sx+Math.sin(a)*sy,dz=Math.cos(a)*sy-Math.sin(a)*sx
      if (dx || dz) {
        path = [];
        auto = false;
      }
      const speed=(sprint||keys.has("ShiftLeft")||keys.has("ShiftRight"))?5.35:3.4
      const destination=path[0]
      if (destination) {
        dx = destination.x - view.pos.x;
        dz = destination.z - view.pos.z;
        const length = Math.hypot(dx, dz);
        if (length < 0.01) {
          path.shift();
          dx = dz = 0;
        } else {
          const divisor = Math.max(length, speed * dt);
          dx /= divisor;
          dz /= divisor;
        }
      }
      if (!terminal.open && !holdings.open) {
        const series=game.positions[selected].history
        if(feedHistory!==series||game.tick!==feedTick){
          view.updateFeed(series,firms[selected].code);feedHistory=series;feedTick=game.tick
        }
        const prev = near;
        if(shown!==roomLayout(game)){
          shown=roomLayout(game)
          renderPlan()
          if(!clear(view.pos.x,view.pos.z,roomLayout(game)))view.pos.set(.7,0,.5)
        }
        near = view.frame(dt, managing?0:dx, managing?0:dz, game.upgraded,speed,roomLayout(game),
          directory.open||recruit.open||catalog.open?0:activeSeconds);
        platform.play(true)
        if (prev !== near || !button("interact").textContent) {
          button("interact").textContent = near ? "Trade" : "Walk to desk";
          el("tip").textContent = near
            ? "E  ·  Use computer"
            : "WASD  ·  Move      /      E  ·  Approach";
        }
        if (near && auto) {
          if(pendingOpen)interact();else reset();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  save();
  hud();
  requestAnimationFrame(draw);
}
try {
  launch();
} catch (error) {
  el("notice").hidden = false;
  el("notice").textContent =
    "Could not load the 3D office. Enable WebGL 2 and reload.";
  console.error(error);
}
