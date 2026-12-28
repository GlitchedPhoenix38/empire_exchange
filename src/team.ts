import {staffReport,firms,type Game} from './market'
import {projects,beginResearch,researchIssue,scan} from './research'
import {candidates,seatName,recruitmentQuote,hire,assign} from './staff'
import {shiftQuote,startShift,stopRepeating} from './payroll'

type Candidate=typeof candidates[number]
const color=(n:number)=>'#'+n.toString(16).padStart(6,'0')

// Only local, typed palette entries are interpolated into this original portrait.
function portrait(c:Candidate){
  const hair=color(c.hair),skin=color(c.skin),coat=color(c.coat)
  return `<svg viewBox="0 0 96 100" aria-hidden="true">
    <circle cx="48" cy="50" r="44" fill="#385474"/>
    ${c.id==='sara'?'<path d="M17 63Q14 5 48 6Q83 6 79 63Q48 78 17 63" fill="#30232a"/>':''}
    <path d="M5 100Q5 73 36 69H60Q91 73 91 100" fill="${coat}"/>
    <path d="M30 72L48 100L66 72L56 67H40" fill="#ffefd8"/>
    <path d="M39 60V72L48 79L57 72V60" fill="${skin}"/>
    <path d="M25 36Q16 33 20 47L25 51Q28 69 48 70Q68 69 71 51L76 47Q80 33 71 36V19H25" fill="${skin}"/>
    <path d="M23 42Q11 6 47 7Q78 5 73 41L65 26Q55 32 32 27Z" fill="${hair}"/>
    ${c.id==='leo'?'<path d="M24 28Q9 14 23 13Q21 1 43 5Q65 -3 70 17Q56 29 24 28" fill="#553526"/>':''}
    ${c.id==='dev'?'<path d="M25 47Q31 73 48 71Q67 70 71 47L58 56H38" fill="#33212a"/>':''}
    <g fill="none" stroke-linecap="round" stroke="#33212a" stroke-width="3">
      <path d="M31 36l8 -1m18 0l8 1M36 42v2m24 -2v2"/>
      ${c.id==='sara'?'<circle cx="36" cy="43" r="9"/><circle cx="60" cy="43" r="9"/><path d="M45 42h6"/>':''}
      <path d="M41 57q7 6 14 0" stroke="${c.id==='dev'?'#f2bb96':'#6d3631'}" stroke-width="2"/>
    </g></svg>`
}

export function teamPanel(state:()=>Game,money:(value:number)=>string,changed:()=>void,planDesk:()=>void){
  const el=(id:string)=>document.getElementById(id)!
  const button=(id:string)=>el(id) as HTMLButtonElement
  const panel=el('recruit') as HTMLDialogElement
  let selected:Candidate=candidates[0]
  const repeat=el('renew') as HTMLInputElement
  const breaks=el('breaks') as HTMLInputElement
  let studying=false
  button('researchTab').onclick=()=>{studying=true;render()}
  button('shiftsTab').onclick=()=>{studying=false;render()}
  repeat.onchange=()=>{breaks.checked=false;render()}
  function research(g:Game){
    const {level,remaining}=g.research,project=projects[level]
    const action=button('fundResearch'),bar=el('projectTime') as HTMLProgressElement
    el('projectName').textContent=project?.name??'Both projects complete'
    el('projectInfo').textContent=project?.description??'In Shifts choose Repeat, then Auto breaks before starting. Stop the schedule anytime.'
    action.hidden=!project||!!remaining
    bar.hidden=!remaining
    const issue=researchIssue(g)
    if(project){
      bar.max=project.ticks
      bar.value=project.ticks-remaining
      action.disabled=!!issue
      action.textContent='Fund · '+money(project.cost)
      action.onclick=()=>{
        if(!beginResearch(g,level))return
        changed()
        render()
      }
    }
    el('projectStatus').textContent=remaining?remaining+' ticks left':!project?'Shift planner ready':
      issue||project.ticks+' ticks · '+money(g.cash-project.cost)+' left. No refund.'
    const signal=scan(g)
    el('scanSummary').textContent=signal?'Largest move · '+firms[signal.firm].code+' '+
      (signal.change>0?'+':'')+(signal.change*100).toFixed(2)+'%. Open Market wire at the trading desk to inspect.':''
  }
  function shifts(g:Game){
    const q=shiftQuote(g),p=g.payroll
    el('teamTabs').hidden=!q
    el('payroll').hidden=!q||studying
    el('research').hidden=!q||!studying
    button('researchTab').setAttribute('aria-pressed',String(studying))
    button('shiftsTab').setAttribute('aria-pressed',String(!studying))
    if(!q)return
    if(studying){research(g);return}
    const resting=p.renew&&!p.remaining,active=p.remaining>0||resting
    el('shiftState').textContent=resting?'Automatic break':active?p.remaining+' ticks left · '+(p.renew?'Repeating':'One shift'):'Paid shift · 10 ticks'
    el('morale').textContent='Morale '+p.morale+'/100'
    ;(el('energy') as HTMLProgressElement).value=p.morale
    el('output').textContent=q.productivity+'% productivity · '+money(q.gross)+' sales − '+money(q.wage)+' wage = '+money(q.net)+' net'
    el('shiftAdvice').textContent=resting?'Resting until 100 morale. The next shift will cost '+money(q.wage)+'.':active?
      money(q.gross/10)+' per tick. '+(p.renew?'Next wage '+money(q.wage)+' unless funds or morale run low.':'Rest begins after this shift.'):
      q.issue||'Pay upfront. Each shift costs 10 morale. Rest restores '+(g.layout.some(i=>i.kind==='planter')?5:4)+' per tick (3s).'
    el('renewLabel').hidden=active
    el('breakLabel').hidden=active||g.research.level<2||!repeat.checked
    button('startShift').hidden=active
    button('startShift').disabled=!!q.issue
    button('startShift').textContent='Start · '+money(q.wage)
    button('stopShift').hidden=!p.renew
    button('stopShift').textContent=resting?'Cancel restart':'Stop after shift'
    el('payHistory').textContent=p.shifts?'Total sales '+money(p.earned)+' · Wages paid '+money(p.shifts*q.wage):''
  }
  button('startShift').onclick=()=>{
    if(!startShift(state(),repeat.checked,breaks.checked))return
    repeat.checked=breaks.checked=false
    changed()
    render()
  }
  button('stopShift').onclick=()=>{
    const p=state().payroll
    if(!p.renew)return
    stopRepeating(state())
    changed()
    render()
  }
  const cards=candidates.map(c=>{
    const card=document.createElement('button')
    card.innerHTML=portrait(c)
    const name=document.createElement('b'),cost=document.createElement('span')
    name.textContent=c.name.split(' ')[0]
    cost.textContent=money(c.fee)
    card.append(name,cost)
    card.setAttribute('aria-label',c.name+' · '+c.role+' · '+money(c.fee))
    card.onclick=()=>{selected=c;render()}
    el('roster').append(card)
    return card
  })
  function render(){
    const g=state(),seat=seatName(g.layout),person=g.employee
    const c=candidates.find(entry=>entry.id===person?.id)??selected
    const q=recruitmentQuote(g,c.id)!
    const issue=q.issue
    el('teamTitle').textContent=person?'Your team':'Recruitment'
    el('seatStatus').textContent=seat?'Starter suite · Desk '+seat:'Starter suite · No staff desk'
    el('roster').hidden=!!person
    el('candidateQuote').hidden=!!person
    el('candidateCash').textContent=q.issue?'Unavailable':money(q.cashAfterHire)
    el('candidateWage').textContent=money(q.wage)
    el('candidateNet').textContent='+'+money(q.net)
    el('candidateBudget').textContent=q.issue
      ? 'Full morale, 10-tick shift; requires hire and assignment.'
      : q.shiftIssue
        ? 'First shift blocked: '+q.shiftIssue
        : 'After hire and first wage: '+money(q.cashAfterWage)+' · 10 ticks at full morale.'
    el('candidateBudget').classList.toggle('down',!q.issue&&!!q.shiftIssue)
    cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(candidates[i]===c)))
    if(el('portrait').dataset.person!==c.id){
      el('portrait').innerHTML=portrait(c)
      el('portrait').dataset.person=c.id
    }
    el('staffName').textContent=c.name
    el('staffRole').textContent=c.role
    el('specialty').textContent=c.service
    el('reportText').textContent=person?.assigned?staffReport(g,money):c.detail
    el('hireInfo').textContent=person?
      (person.assigned?'Assigned to '+seat+' · Report updates every 3s.':'Hired · Assign the seat for free to activate the report.'):
      issue||'Permanent hire · One starter staff seat. Optional paid shifts.'
    shifts(g)
    button('addDesk').hidden=!!seat
    const recruit=button('hire'),place=button('assign')
    recruit.hidden=!!person||!seat
    recruit.disabled=!!issue
    recruit.textContent='Hire '+c.name.split(' ')[0]+' · '+money(c.fee)
    place.hidden=!person||person.assigned
    place.textContent='Assign desk '+seat
    recruit.onclick=()=>{
      if(!hire(g,c.id))return
      changed()
      render()
      place.focus()
    }
    place.onclick=()=>{
      if(!assign(g,c.id,seat))return
      changed()
      render()
      panel.querySelector<HTMLButtonElement>('.close')!.focus()
    }
  }
  button('addDesk').onclick=()=>{panel.close();planDesk()}
  return {
    open(){studying=repeat.checked=breaks.checked=false;render();panel.showModal();panel.scrollTop=0},
    refresh(){if(panel.open)render()}
  }
}
