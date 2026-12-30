const hashes={
  "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js": "bcf7cf304e51f470ed59409622b9d6ffbad80dfcf5baf6a40c919e4b9c4ff812",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/tokenizer_config.json": "21a4fc0483c14b87f4e0bbc177a9a357479bfa7c95aaf21ad53d71e9c5afafb9",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/generation_config.json": "80beb390c5b4c39729d388d67075829cbde89b3a05f97445400be54b2007d086",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/preprocessor_config.json": "994838f1fa6462c8b9b3c90edada831f11f3dd8b4664634e18f4694d005c9dbf",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/config.json": "ee722618fb64513c6ca47b5e22869152a381f36e2b269ea6e156ff8ac3b52114",
  "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/ort-wasm-simd.wasm": "9bd07bababc65f53d061f457233eeae501be7ceb8a2adb9eef52d87fe776d865",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/tokenizer.json": "7b469ff15eb7816315aa45eec391f5943d639b9d73d110f5c003df5192fd54e3",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/onnx/decoder_model_merged_quantized.onnx": "73fd4fb43f2845d6c79d2aa6597d15430f616fc3a0f8da7f41ea48d326a98b79",
  "https://huggingface.co/ripram/whisper-tiny-farsi-distilled-onnx-q8/resolve/main/onnx/encoder_model_quantized.onnx": "b78eb80821d8ed3e24ae5378e165d38148e47cfda20767088a2ad2edfc2d959f"
}
let engine
const original=fetch.bind(self)
const urls=Object.keys(hashes)
async function setup(){
 let cache
 try{cache=await caches.open('voice-kopol-fa-v1')}catch{cache={match:async()=>null,put:async()=>{},delete:async()=>{}}}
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
   let bytes=await asset(url)
   // Compatibility for this digest-pinned decoder and the bundled ORT Web IR8 reader.
   if(url.endsWith('/decoder_model_merged_quantized.onnx')){
     const header=new Uint8Array(bytes)
     if(header[0]===8&&header[1]===9)header[1]=8
   }
   if(url.endsWith('/tokenizer.json')){
     const t=JSON.parse(new TextDecoder().decode(bytes))
     t.model.merges=t.model.merges.map(pair=>Array.isArray(pair)?pair.join(' '):pair)
     bytes=JSON.stringify(t)
   }
   return new Response(bytes,{headers:{'Content-Type':url.endsWith('wasm')?'application/wasm':'application/octet-stream'}})
 }
 engine=await pipeline('automatic-speech-recognition','ripram/whisper-tiny-farsi-distilled-onnx-q8',{quantized:true})
 postMessage({ready:true})
}
onmessage=async({data})=>{
 try{
  if(data==='init')return await setup()
  const alternate=!!data.alternate
  const raw=data.samples||data
  let peak=0,mean=0
  for(const x of raw)mean+=x
  mean/=raw.length
  for(const x of raw)peak=Math.max(peak,Math.abs(x-mean))
  const gain=Math.min(24,0.85/Math.max(peak,0.001))
  const clean=new Float32Array(raw.length+12800)
  for(let i=0;i<raw.length;i++)clean[i+4800]=(raw[i]-mean)*gain
  const opts={language:'persian',task:'transcribe',max_new_tokens:Math.min(140,Math.ceil(raw.length/16000*9)+10),no_repeat_ngram_size:3}
  const bad=t=>!t||/(.{2,40})\1{3,}/u.test(t)||!/[آ-ی]/.test(t)
  const decode=async second=>(await engine(second?raw:clean,{...opts,...(second?{num_beams:2,repetition_penalty:1.04}:{})})).text.trim()
  let text=await decode(alternate)
  if(bad(text)){
   postMessage({retrying:true})
   const other=await decode(!alternate)
   if(!bad(other)||!text)text=other
  }
  const short=text.replace(/(.{2,40}?)\1{3,}/gu,'$1').trim()
  postMessage({text:short,uncertain:bad(text)||short!==text})
 }catch(e){postMessage({error:String(e.message||e)})}
}