import {platform} from "./platform"
import { preferences } from "./preferences";
import {desk,route,type Point,inspectTile,type Placement,validPlan,clear} from "./navigation";
import { SaveSlot, key } from "./storage";
import { office } from "./office";
import {
  candles,quantity,advance,outlook,contract,settle,invoices,
  equipment,
  firms,
  install,
  quote,
  rewards,
  targets,
  trade,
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
  if(!recovery.open){platform.play(false);job.close();report.close();holdings.close();terminal.close();menu.close();recovery.showModal()}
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
  game.positions.forEach((p,i)=>{
    if(p.qty){
      const value=p.qty*quote(game,i)
      line(firms[i].name+' × '+p.qty,value,value-p.basis)
    }
  })
  if(game.upgraded)line('Second monitor',equipment)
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
  el("intro").hidden=!game.guided||game.step>=3
  button("resumeGuide").hidden=game.guided||game.step>=3
  button("interact").classList.toggle("highlight",!el("intro").hidden)
  el('income').textContent=game.upgraded?'+$4/s':'$0/s'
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
      : "Desk income  +$12 / 3s";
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
  el("headline").textContent=shock?.story??game.news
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
    el("lesson").textContent="Check an invoice for free to cover the shortfall."
    return
  }
  const needsCash=game.step===2 && button("upgrade").disabled
  const sell=game.step===1 || needsCash
  const focus=sell ? (game.positions[selected].qty ? selected : owned) :
    firms.findIndex((_,i)=>quote(game,i)<=game.cash)
  const target=sell?"sell":game.step===0?"buy":"upgrade"
  const ready=!button(target).disabled
  el("guideStep").textContent="Desk guide · "+(game.step+1)+" / 3"
  action.hidden=ready || focus<0
  action.textContent=focus>=0?"Select 1 "+firms[focus].code:""
  action.onclick=()=>rows[focus]?.click()
  if(ready)button(target).classList.add("highlight")
  el("lesson").textContent=target==="buy"?
    (ready?"Check the total, then buy. Prices can fall.":"Choose a share you can afford."):
    sell ? (needsCash?"Sell shares to free up $350.":ready?"Sell to lock in a gain or loss. Check P/L first.":"Select a share you hold to sell it."):
    worth(game)<equipment?"Recover your shortfall to fund the monitor.":"Install a second screen for $12 every 3 seconds."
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
  button("buy").disabled =
    orderSize(true) * price > game.cash || !orderSize(true);
  button("sell").disabled = orderSize(false) > p.qty || !orderSize(false);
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
  let shown=game.layout
  function renderPlan(item?:Placement){
    preview=item
    const valid=!!item&&validPlan([item],view.pos)
    for(const id of ["turn","cancelPlan","place"])button(id).hidden=!item
    button("place").disabled=!valid
    button("done").hidden=button("planter").hidden=!!item
    button("planter").textContent=game.layout.length?"Move planter":"Planter · Free"
    el("planBar").classList.toggle("placing",!!item)
    view.inspect(null,false)
    view.furnish(item??game.layout[0],!!item,valid)
    el("cell").textContent=item?"Planter · "+inspectTile(item)?.name+" · "+(item.turn*90)+"°":"Inspect floor"
    el("cellInfo").textContent=!item?"Select a tile to check the space":valid?"Tap a tile · Free":"Blocked · select another tile"
  }
  renderPlan()
  button("planter").onclick=()=>renderPlan(game.layout[0]??{x:1.5,z:1.5,turn:0,kind:"planter"})
  button("cancelPlan").onclick=()=>renderPlan()
  button("turn").onclick=()=>{if(preview)renderPlan({...preview,turn:(preview.turn+1)%4})}
  button("place").onclick=()=>{
    if(!preview||!validPlan([preview],view.pos))return
    game.layout=[preview]
    shown=game.layout
    renderPlan()
    el("cellInfo").textContent="Planter placed"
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
      path=route(view.pos,desk,game.layout);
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
  button("resumeGuide").onclick=()=>guide(true)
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
    if (terminal.open || holdings.open || menu.open || recovery.open || e.ctrlKey || e.metaKey || e.altKey)
      return;
    if(e.code==="KeyB"&&!e.repeat){manage(!managing);return}
    if(managing){
      if(e.key==="Escape"){
        if(preview)renderPlan()
        else manage(false)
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
      if(selected)selected.free=selected.free&&clear(selected.x,selected.z,game.layout)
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
      if(p){path=route(view.pos,p,game.layout);auto=false}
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
    if (!menu.open && !recovery.open && !document.hidden) {
      elapsed += activeSeconds;
      if (elapsed >= 3) {
        elapsed -= 3;
        const previousDividends=game.dividends
        const bonus = advance(game);
        const paid=game.dividends-previousDividends
        if(paid){
          const message="Dividend payment +"+money(paid)
          if(terminal.open)el("receipt").textContent=message
          else notice(message)
        }
        save();
        hud();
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
        if(shown!==game.layout){
          shown=game.layout
          renderPlan()
          if(!clear(view.pos.x,view.pos.z,game.layout))view.pos.set(.7,0,.5)
        }
        near = view.frame(dt, managing?0:dx, managing?0:dz, game.upgraded,speed,game.layout);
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
