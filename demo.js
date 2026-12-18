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
