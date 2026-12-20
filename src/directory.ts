import type {Game} from './market'
import {rooms,roomIssue,buyRoom,visitRoom} from './rooms'

export function roomDirectory(dialog:HTMLDialogElement,state:()=>Game,money:(v:number)=>string,
  changed:(travel:boolean)=>void){
  const el=(id:string)=>document.getElementById(id)!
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
      refresh()
      dialog.showModal()
      dialog.scrollTop=0
    },
    refresh(){if(dialog.open)refresh()}
  }
}
