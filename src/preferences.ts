import {platform} from "./platform"

export function preferences(store:Storage|null, quality:(lite:boolean)=>void){
  const key="empire-exchange:options"
  const audio=document.querySelector<HTMLInputElement>("#effects")!
  const lite=document.querySelector<HTMLInputElement>("#lite")!
  try{
    const saved=JSON.parse(store?.getItem(key)??'{}')
    audio.checked=saved.sound!==false
    lite.checked=saved.lite===true
  }catch{ /* Ignore malformed preferences, separate from progress. */ }
  quality(lite.checked)
  let context:AudioContext|undefined
  // A short filtered noise burst, generated on user input.
  function click(){
    if(platform.muted||!audio.checked||document.hidden||!window.AudioContext)return
    try{
      context??=new AudioContext()
      const a=context
      if(a.state==='suspended')void a.resume().catch(()=>{})
      const buffer=a.createBuffer(1,Math.floor(a.sampleRate*.045),a.sampleRate)
      const data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.35*Math.exp(-7*i/data.length)
      const source=a.createBufferSource(),filter=a.createBiquadFilter()
      source.buffer=buffer
      filter.frequency.value=1800
      source.connect(filter).connect(a.destination)
      source.start()
    }catch{ /* Audio unavailable, keep controls usable. */ }
  }
  document.addEventListener("click",e=>{
    if(e.target instanceof Element&&e.target.closest("button"))click()
  },true)
  function update(){
    quality(lite.checked)
    click()
    try{
      if(!store)throw Error()
      store.setItem(key,JSON.stringify({sound:audio.checked,lite:lite.checked}))
      document.getElementById('optionStatus')!.textContent="Settings saved on device"
    }catch{document.getElementById('optionStatus')!.textContent="Settings apply for this session only"}
  }
  audio.onchange=lite.onchange=update
}
