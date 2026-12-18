import {CreateMLCEngine} from './webllm.js'
let engine
self.onmessage=async ({data:{en,event}})=>{
 try{
  engine??=await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC',{
   initProgressCallback:({progress})=>postMessage({progress:Math.round(progress*100)||0})
  },{context_window_size:1024})
  postMessage({ready:true})
  const response=await engine.chat.completions.create({
   messages:[{role:'user',content:'Extract the status field from this record. Return only the status in uppercase. Record: '+event}],
   temperature:0,max_tokens:10
  })
  const result=response.choices[0].message.content.trim()
  const duplicate=event.includes('again')
  const expected=duplicate?'DUPLICATE':'NEW'
  if(!new RegExp('^'+expected+'\\b', 'i').test(result)){
   postMessage({result:en?'Simulation only. The model output could not be verified.':'Apenas simulação. Não foi possível validar a extração da IA.'})
   return
  }
  const explanation=duplicate?
   (en?'Duplicate. The submissions share an ID. The first ran once and later attempts were skipped.':'Duplicata. O identificador já havia sido processado no primeiro envio. A automação ignorou a repetição para evitar uma segunda execução.'):
   (en?'First submission. The ID was new, so the request ran once. Send it again to test duplicate detection.':'Primeiro envio. Como o identificador era novo, a automação executou o pedido uma vez. Reenvie para testar o controle de duplicidades.')
  postMessage({result:(en?'Status extracted by local AI · Verified explanation\n':'Estado extraído pela IA local · Explicação revisada\n')+explanation})
 }catch{postMessage({failed:true})}
}








