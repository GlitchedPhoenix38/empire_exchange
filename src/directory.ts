import type {Game} from './market'
import {rooms,roomIssue,buyRoom,visitRoom} from './rooms'
import {tiers,upgradeIssue,upgradeHQ,decorate} from './headquarters'

export function roomDirectory(dialog:HTMLDialogElement,state:()=>Game,money:(v:number)=>string,
  changed:(travel:boolean)=>void){
  const el=(id:string)=>document.getElementById(id)!
  const upgrade=el('hqUpgrade') as HTMLButtonElement
  let confirming=0
  const hex=(color:number)=>'#'+color.toString(16).padStart(6,'0')
  const swatches=tiers.map((tier,index)=>{
    const button=document.createElement('button'),swatch=document.createElement('i')
    button.id='finish'+index
    swatch.style.background=hex(tier.rug)
    swatch.style.borderColor=hex(tier.trim)
    button.append(swatch,tier.name)
    button.onclick=()=>{
      const g=state()
      if(!decorate(g,g.room,index))return
      confirming=0
      changed(false)
      refresh()
    }
    el('finishes').append(button)
    return button
  })
  function tab(hq:boolean){
    confirming=0
    el('floorPanel').hidden=hq
    el('hqPanel').hidden=!hq
    el('roomTab').setAttribute('aria-pressed',String(!hq))
    el('hqTab').setAttribute('aria-pressed',String(hq))
    el('roomTitle').textContent=hq?'Headquarters':'Rooms & floors'
    refresh()
    dialog.scrollTop=0
  }
  el('roomTab').onclick=()=>tab(false)
  el('hqTab').onclick=()=>tab(true)
  el('hqCancel').onclick=()=>{confirming=0;refresh()}
  upgrade.onclick=()=>{
    const g=state()
    if(!confirming){confirming=g.hq.tier;refresh();return}
    if(upgradeHQ(g,confirming))changed(false)
    confirming=0
    refresh()
    upgrade.blur()
  }
  function showHQ(g:Game){
    const {tier,finishes}=g.hq,current=tiers[tier-1],next=tiers[tier],issue=upgradeIssue(g)
    el('hqTier').textContent='Tier '+tier+' / '+tiers.length+' · '+money(current.rate)+' per tick'
    el('hqName').textContent=current.name
    el('hqRate').textContent=next?'Next · '+next.name+' adds '+money(next.rate-current.rate)+
      ' every 3s across the company and equips a new finish here.':'All room finishes unlocked.'
    el('hqCost').textContent=issue||(confirming?'Pay '+money(next.cost)+' now? ':'')+
      money(g.cash-next.cost)+' would remain.'
    el('hqCancel').hidden=!confirming
    upgrade.hidden=!next
    upgrade.disabled=!!issue
    upgrade.textContent=confirming?'Confirm':next?'Upgrade · '+money(next.cost):''
    el('finishTitle').textContent=rooms[g.room].name+' · Change the finish for free'
    swatches.forEach((button,i)=>{
      button.hidden=i>=tier
      button.setAttribute('aria-pressed',String(i===finishes[g.room]))
    })
  }
  const cards=rooms.map((room,index)=>{
    const card=document.createElement('section')
    const floor=document.createElement('small'),name=document.createElement('b')
    const detail=document.createElement('p'),action=document.createElement('button')
    floor.textContent='Floor '+room.floor
    name.textContent=room.name
    action.id='room'+index
    card.append(floor,name,detail,action)
    el('roomList').append(card)
    return {detail,action}
  })
  function refresh(){
    const g=state()
    el('address').textContent=rooms[g.room].name+' · Cash '+money(g.cash)
    if(!el('hqPanel').hidden){showHQ(g);return}
    cards.forEach(({detail,action},i)=>{
      const room=rooms[i],issue=roomIssue(g,i)
      const owned=i<=g.extensions.length
      action.disabled=!!issue
      action.className=owned?'':'green'
      action.textContent=owned?(i===g.room?'Here':'Enter'):'Buy · '+money(room.cost)
      detail.textContent=room.detail+(owned?'':issue?' '+issue:' After purchase '+money(g.cash-room.cost)+'.')
      action.onclick=()=>{
        if(state()!==g)return
        if(owned){
          if(!visitRoom(g,i))return
          dialog.close()
          changed(true)
        }else if(buyRoom(g,i)){
          changed(false)
          el('roomNote').textContent=room.name+' purchased. Choose Enter to visit.'
          refresh()
        }
      }
    })
  }
  return {
    open(){
      el('roomNote').textContent='Rooms keep their purchase value. Travel is free. Furnish each room separately.'
      tab(false)
      dialog.showModal()
      dialog.scrollTop=0
    },
    refresh(){if(dialog.open)refresh()}
  }
}
