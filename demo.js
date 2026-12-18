const statusNode=document.querySelector('#status')
const initial=statusNode.textContent
const en=document.documentElement.lang==='en'
const send=document.querySelector('#send')
const seen=new Set()
send.onclick=()=>{
const key='DEMO–042'
statusNode.textContent=seen.has(key)?(en?'Duplicate skipped. Total executions: 1.':'Duplicidade ignorada. Total de execuções: 1.'):(en?'Request processed. Reply simulated. Send the same request again.':'Pedido processado. Resposta simulada. Envie o mesmo pedido outra vez.')
seen.add(key)
send.textContent=en?'Send again':'Reenviar pedido'
}
document.querySelector('#reset').onclick=()=>{
seen.clear()
statusNode.textContent=initial
send.textContent=en?'Send request':'Enviar pedido'
}
const infer=document.querySelector('#infer')
if(infer){
 const answer=document.querySelector('#answer'),stop=document.querySelector('#stop')
 const label=infer.textContent
 let worker,timer,busy=false,attempts=0
 const fallback=en?'Local AI unavailable. Continue with the simulation.':'IA local indisponível. Continue com a simulação.'
 function sync(){
  infer.disabled=!attempts||busy||!navigator.gpu
  stop.hidden=!busy
 }
 function cancel(message=''){
  clearTimeout(timer)
  worker?.terminate()
  worker=null
  busy=false
  infer.textContent=label
  answer.textContent=navigator.gpu?message:fallback
  sync()
 }
 send.addEventListener('click',()=>{
  attempts++
  if(busy)cancel()
  answer.textContent=navigator.gpu?'':fallback
  sync()
 })
 document.querySelector('#reset').addEventListener('click',()=>{attempts=0;cancel()})
 stop.onclick=()=>cancel()
 infer.onclick=()=>{
  busy=true
  sync()
  answer.textContent=en?'Starting WebGPU…':'Iniciando WebGPU…'
  const fail=()=>cancel(fallback)
  function watchdog(){clearTimeout(timer);timer=setTimeout(fail,120000)}
  watchdog()
  try{
   worker??=new Worker('./inference.js',{type:'module'})
   worker.onerror=fail
   worker.onmessage=({data})=>{
    watchdog()
    if(data.failed)return fail()
    if(data.result){
     clearTimeout(timer)
     busy=false
     infer.textContent=en?'Explain again':'Explicar novamente'
     answer.textContent=(en?'Local AI · Check against the simulation\n':'IA local · Confira com a simulação\n')+data.result
     sync()
    }else answer.textContent=data.ready?(en?'Writing…':'Gerando resposta…'):(en?'Loading model… ':'Carregando modelo… ')+data.progress+'%'
   }
   worker.postMessage({en,event:en?'Same request ID, submissions: '+attempts+'. First request processed. Duplicates skipped: '+(attempts-1):'Mesmo identificador, envios: '+attempts+'. Primeiro pedido processado. Duplicatas ignoradas: '+(attempts-1)})
  }catch{fail()}
 }
 cancel()
}
