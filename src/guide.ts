import {contract, equipment, firms, furnishings, income, quote, worth, type Game} from './market.ts'
import {candidates, seatName, workstation} from './staff.ts'
import {shiftQuote} from './payroll.ts'
import {projects} from './research.ts'
import {rooms} from './rooms.ts'
import {tiers,licenseIncome} from './headquarters.ts'

export const chapters=['Find the desk','Buy a share','Sell a share','Add a monitor','Place a workstation','Hire a colleague','Assign the desk','Grow net worth','Run a paid shift','Research','Expand the office','Upgrade HQ']

// Use the actual office as the checkpoint. Reading ahead cannot pay rewards or finish tasks.
export function chapter(g:Game,atDesk=false){
  if(g.step===0)return atDesk?1:0
  if(g.step<3)return g.step+1
  if(!workstation(g.layout))return 4
  if(!g.employee)return 5
  if(!g.employee.assigned)return 6
  if(g.step<4)return 7
  if(!g.payroll.shifts)return 8
  if(g.research.level<projects.length)return 9
  if(g.extensions.length<rooms.length-1)return 10
  return g.hq.tier===1?11:chapters.length
}

export function lessons(g:Game,selected:number,money:(n:number)=>string){
  const unit=quote(g,selected),symbol=firms[selected].code,position=g.positions[selected]
  const current=worth(g),earnings=income(g),gap=Math.max(0,200000-current)
  const shortfall=contract(g)?.due
  const seat=seatName(g.layout)
  const shift=shiftQuote(g)
  const project=projects[g.research.level]
  const room=rooms[g.extensions.length+1]
  const next=tiers[g.hq.tier]
  const person=candidates.find(c=>c.id===g.employee?.id)
  const sale=g.activity.slice().reverse().find(e=>e.kind==='sell')
  return [
    {
      action:'Choose Walk to desk. If you are already beside the monitor, choose Trade.',
      why:'Tap the floor or use the left stick to walk. On a laptop, move with WASD or arrows. Drag the room to turn the camera. Selecting the monitor also opens trading.',
      example:'Cash '+money(g.cash)+' is available to spend. Net worth '+money(current)+' also includes your shares and equipment.',
      tip:'Lost behind furniture? Open Portfolio and choose Open trading desk for an automatic route.'
    },
    {
      action:'Pick a company in Market watch, choose 1, check Total, then press Buy.',
      why:'Read each candle from open to close. Green ends at or above the open. Red ends lower. The thin line marks the high and low. Select 3s, 9s or 18s to group moves.',
      example:'One '+symbol+' costs '+money(unit)+'. '+(g.cash>=unit?
        'That leaves '+money(g.cash-unit)+' before any first-buy reward.':'You need '+money(unit-g.cash)+' more. Choose a cheaper company or use recovery if offered.'),
      tip:'Prices change every three active seconds. Open the headline to check sector pressure. Max spends as much as possible on a buy.'
    },
    {
      action:'Select a company you own. Choose 1 to sell one share or Max to sell all its shares, then press Sell.',
      why:'Basis is what you paid for shares you still hold. Open P/L changes with the quote. Selling records profit or loss against the cost of just the shares sold.',
      example:position.qty?position.qty+' '+symbol+' × '+money(unit)+' = '+money(position.qty*unit)+'. Subtract basis '+money(position.basis)+' for '+money(position.qty*unit-position.basis)+' open P/L.':
        sale?'Last sale · '+sale.qty+' '+firms[sale.firm].code+' for '+money(sale.qty*sale.unit)+'. Realized P/L '+money(sale.profit)+'.':
        'Example · Buy two shares at $20 and sell one at $23. You realize $3 and keep one share with $20 basis.',
      tip:'Check Trading activity for receipts. A mission reward adds cash separately. It is never included in trade profit.'
    },
    {
      action:'After the first sale, choose Second monitor at the bottom of the trading desk.',
      why:'The monitor costs '+money(equipment)+' and earns $12 every three active seconds. Pausing, hiding or closing the game stops income.',
      example:g.upgraded?'Installed · Your office earns '+money(earnings)+' per tick, including any server.':
        shortfall?'Recovery contract · Current fee '+money(shortfall)+'. Multiply the item count by the unit price. Wrong answers cost nothing.':
        g.cash<equipment?'Sell enough holdings to raise '+money(equipment-g.cash)+' in cash.':'You can cover '+money(equipment)+' with '+money(g.cash)+' cash.',
      tip:'If cash and holdings fall short after the sale, open Recovery contract at the desk. You may still need to sell remaining shares.'
    },
    {
      action:'Close trading. Choose Office → Furnish → Workstation. Select a tile, then Place.',
      why:'The desk spans two tiles. Rotate or press R to turn it. Leave the gold ring clear for the chair. Red means blocked or unaffordable. Cancel discards the preview.',
      example:seat?'Your workstation starts at '+seat+'. Choose Move in Furnish to relocate it for free.':
        'Price '+money(furnishings.workstation.cost)+' · '+(g.cash>=35000?'After placement '+money(g.cash-35000)+' cash.':'Earn or sell shares for '+money(35000-g.cash)+' more.'),
      tip:'Use arrow keys or tap a different square. Paid items keep their value in Portfolio. A server adds $3 per tick.'
    },
    {
      action:'In Office, open Team. Compare the three reports and choose who to hire.',
      why:'The starter office has one seat. Hiring spends a one-time fee and lowers net worth. Select a candidate to review the cost before confirming. The choice is permanent in this suite.',
      example:person?person.name+' joined for '+money(person.fee)+'.':candidates.map(c=>c.name+' '+money(c.fee)).join(' · '),
      tip:'Install the second monitor first or keep $350 in reserve. If you are short, earn income or sell shares.'
    },
    {
      action:'Open Office → Team or press T. Choose Assign desk, then close Team to watch your hire walk to the gold ring.',
      why:'Assignment is free and activates a report in Team. Your colleague follows the desk if you move or rotate it. They type, check the chart and stand to stretch.',
      example:person?person.name+' · '+person.service+' · '+(g.employee?.assigned?'Assigned to ':'Waiting for ')+seat+'.':'A trader counts rising companies, an analyst checks concentration and a technician forecasts income.',
      tip:'Still waiting after reload? Reopen Team and assign the seat. A raised hand, slump or glance marks a sharp rise, drop or new supply event. No trade is placed.'
    },
    {
      action:'Open Portfolio to track the $2,000 net worth goal. Keep cash available for your next trade.',
      why:'Net worth adds cash, current share value and owned equipment. Every 40 moves, dividends pay cash and reduce the share quote by the same amount.',
      example:g.step===4?'Opening goals complete. Net worth '+money(current)+'.':money(current)+' now · '+money(gap)+' to go. '+(earnings?'At unchanged share values and no spending, about '+Math.ceil(gap/earnings)*3+' active seconds.':'Install income equipment to earn while playing.'),
      tip:'The goal is checked on a market tick after the monitor is installed. Review these lessons anytime from Pause.'
    },
    {
      action:'Open Office → Team or press T. Review the wage and net earnings, leave Repeat off and choose Start for one paid shift.',
      why:'Pay once upfront. Each of the next 10 market ticks earns sales. After a shift, morale falls by 10 and productivity drops. Rest between shifts to recover.',
      example:shift?'At '+g.payroll.morale+' morale, '+shift.productivity+'% productivity earns '+money(shift.gross)+' less '+money(shift.wage)+' wages = '+money(shift.net)+' net. Cash now '+money(g.cash)+'.':
        'Assign a desk first. At full morale Leo earns $36 in sales less $18 wages over 10 ticks.',
      tip:'Repeat prepays another shift every 10 ticks. Choose Stop after shift to rest. Below 30 morale or short of cash? Wait for recovery or sell shares. Pause freezes the clock.'
    },
    {
      action:'Choose Office → Team or press T. Open Research after starting a shift. Fund the scanner, wait six ticks, then fund the shift planner.',
      why:'The scanner flags moves of 2% or more. At the trading desk open the headline and choose Inspect to review a quote. Past moves cannot predict the next price.',
      example:!project?'Both tools are ready. Your cash is '+money(g.cash)+'.':g.research.remaining?
        project.name+' paid for · '+g.research.remaining+' ticks left. Close this guide to resume.':
        project.name+' costs '+money(project.cost)+' for '+project.ticks+' ticks of research. '+(g.cash>=project.cost?
          money(g.cash-project.cost)+' would remain.':'Earn '+money(project.cost-g.cash)+' more.'),
      tip:'Research is nonrefundable. In Shifts, select Repeat and Auto breaks. Rest begins at 70 morale or below. Cancel restart before 100 to avoid the next wage.'
    },
    {
      action:'Choose Office → Rooms or press F. Buy the annex first, then the upstairs studio. Select Enter to visit an owned room.',
      why:'Each room has a trading desk and its own furnishings. Add one $180 server per room for $3 more every tick. Your colleague stays in the starter suite.',
      example:room?room.name+' costs '+money(room.cost)+'. '+(g.cash>=room.cost?
        money(g.cash-room.cost)+' cash would remain.':'Earn or sell shares for '+money(room.cost-g.cash)+' more.'):
        'You own all three rooms. Base income is '+money(earnings)+' per tick across both floors.',
      tip:'Rooms retain their value, but you cannot resell them. Keep cash for payroll. Open Rooms again to return for free.'
    },
    {
      action:'Open Office → Rooms or press F. Choose Headquarters, review the next tier, then choose Upgrade and Confirm.',
      why:'Each license adds recurring company income and a finish for the current room. Keep the license value in Portfolio. Choose any unlocked finish for free.',
      example:next?next.name+' costs '+money(next.cost)+' and adds '+money(next.rate-licenseIncome(g))+' per tick. '+
        (g.cash>=next.cost?money(g.cash-next.cost)+' cash would remain.':'Earn '+money(next.cost-g.cash)+' more.'):
        'Tier 10 complete. Your licenses pay '+money(licenseIncome(g))+' every three active seconds.',
      tip:'Cancel leaves cash untouched. Licenses cannot be resold. Buy both expansion rooms first and leave enough for the next wage.'
    }
  ]
}
