import {CreateMLCEngine} from './webllm.js'
let engine
self.onmessage=async ({data:{en,event}})=>{
 try{
  engine??=await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC',{
   initProgressCallback:({progress})=>postMessage({progress:Math.round(progress*100)||0})
  },{context_window_size:1024})
  postMessage({ready:true})
  const response=await engine.chat.completions.create({
   messages:[{role:'user',content:(en?'Explain this log in two short English sentences. Why was there only one execution? Use only the supplied facts. ':'Explique este registro em duas frases curtas em português. Por que houve apenas uma execução? Use apenas os fatos fornecidos. ')+event}],
   temperature:0.1,max_tokens:112
  })
  const result=response.choices[0].message.content.trim()
  if(!result)throw Error()
  postMessage({result})
 }catch{postMessage({failed:true})}
}
