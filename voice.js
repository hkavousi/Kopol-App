const hashes={
  "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js": "bcf7cf304e51f470ed59409622b9d6ffbad80dfcf5baf6a40c919e4b9c4ff812",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/tokenizer_config.json": "2a4c4281cf9f51ac6ccc406fdc711a087afe6530f671fa7b80953edc498275ce",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/generation_config.json": "68ac791fcb4999461a313472125042934656240ba1cba7d1c2627fcbb19ac24c",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/preprocessor_config.json": "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/config.json": "2b2e4e519084e0ea028b19b153f95202735a971870d6844aa26e559edd292e94",
  "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/ort-wasm-simd.wasm": "9bd07bababc65f53d061f457233eeae501be7ceb8a2adb9eef52d87fe776d865",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/tokenizer.json": "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/onnx/decoder_model_merged_quantized.onnx": "6c0c125986b007d2e3734bec84c18bda0152071b90b87fadac6d7764499927a0",
  "https://huggingface.co/Xenova/whisper-tiny/resolve/main/onnx/encoder_model_quantized.onnx": "fd9d995b9dcb0520f0dbf6cf68651af639fc385f594d9d876e69ca2802dc438e"
}
let engine
const original=fetch.bind(self)
const urls=Object.keys(hashes)
async function setup(){
 let cache
 try{cache=await caches.open('voice-kopol-tiny-v1')}catch{cache={match:async()=>null,put:async()=>{},delete:async()=>{}}}
 const seen=new Set()
 async function asset(url){
   let r=await cache.match(url)
   let data
   for(let i=0;i<2;i++){
     if(!r){postMessage({file:url.split('/').pop()});r=await original(url,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('HTTP '+r.status)}
     data=await r.arrayBuffer()
     const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('')
     if(digest===hashes[url]){
       if(!await cache.match(url))await cache.put(url,new Response(data)).catch(()=>{})
       postMessage({count:seen.add(url).size,total:urls.length})
       return data
     }
     await cache.delete(url);r=null
   }
   throw Error('integrity')
 }
 const js=await asset(urls[0])
 const src=URL.createObjectURL(new Blob([js],{type:'text/javascript'}))
 const {pipeline,env}=await import(src)
 URL.revokeObjectURL(src)
 env.allowLocalModels=false
 env.useBrowserCache=false
 env.backends.onnx.wasm.numThreads=1
 env.backends.onnx.wasm.simd=true
 self.fetch=async input=>{
   const url=typeof input==='string'?input:input.url||String(input)
   if(!Object.prototype.hasOwnProperty.call(hashes,url))throw Error('unknown asset '+url)
   return new Response(await asset(url),{headers:{'Content-Type':url.endsWith('wasm')?'application/wasm':'application/octet-stream'}})
 }
 engine=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{quantized:true})
 postMessage({ready:true})
}
onmessage=async({data})=>{
 try{
  if(data==='init')return await setup()
  const result=await engine(data,{language:'persian',task:'transcribe',max_new_tokens:100})
  const text=result.text.trim()
  postMessage({text:/(.{2,40})\1{4,}/u.test(text)?'':text})
 }catch(e){postMessage({error:String(e.message||e)})}
}
