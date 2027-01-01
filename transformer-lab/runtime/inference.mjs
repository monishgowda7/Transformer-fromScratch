// Browser adapter for the ONNX export of Transformer_model.ipynb.
// The graph's external tensors point directly to the original FP32 checkpoint.
import * as ort from './ort.wasm.min.mjs';
import {Tokenizer} from './tokenizers.min.mjs';

export const checkpoint='Best_translation_weights.pth';
export const digest='961e15adb2c5b39f823fe01949f94a142661bc7a5ff7eb492d01590cca1a5cbb';
export const size=285268020;
export const remote='https://media.githubusercontent.com/media/monishgowda7/Transformer-fromScratch/587d5d5bc7ef4adb8b6dde7ab2921d8b56df037a/'+checkpoint;

export function tokenizers(source, target) {
  const fr=new Tokenizer(source,{clean_up_tokenization_spaces:false});
  const en=new Tokenizer(target,{clean_up_tokenization_spaces:false});
  // Rust tokenizers.Whitespace uses Unicode word boundaries, including accents.
  if(source.pre_tokenizer.type!=='Whitespace')throw new Error('Unexpected French tokenizer.');
  fr.pre_tokenizer=text=>text.match(/[\p{Alphabetic}\p{M}\p{Nd}\p{Pc}\p{Join_Control}]+|[^\p{Alphabetic}\p{M}\p{Nd}\p{Pc}\p{Join_Control}\s]+/gu)||[];
  return {fr,en};
}
export async function loadSession(graph,weights) {
  ort.env.wasm.numThreads=1;
  ort.env.wasm.proxy=false;
  ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;
  const session=await ort.InferenceSession.create(graph,{
    executionProviders:['wasm'],
    externalData:[{path:checkpoint,data:weights}],
    graphOptimizationLevel:'all',logSeverityLevel:3
  });
  return session;
}
const tensor=ids=>new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]);
export async function translate({session,fr,en},sentence,emit=()=>{},cancelled=()=>false) {
  const encoded=fr.encode(sentence);
  const source=[fr.token_to_id('[SOS]'),...encoded.ids,fr.token_to_id('[EOS]')];
  const target=[en.token_to_id('[SOS]')];
  const end=en.token_to_id('[EOS]');
  const decode=()=>target.length===1?'':en.decode(target.slice(1),{skip_special_tokens:true});
  const src=tensor(source);
  try {
    // Same greedy selection, EOS check and 119-step cap as generate_translation.
    for(let step=0;step<119;step++){
      if(cancelled())return null;
      const tgt=tensor(target);
      let token=0;
      try {
        const {logits}=await session.run({french_ids:src,english_prefix:tgt});
        const scores=logits.data, n=logits.dims[2], start=scores.length-n;
        for(let i=1;i<n;i++)if(scores[start+i]>scores[start+token])token=i;
        logits.dispose();
      } finally {tgt.dispose()}
      if(token===end)break;
      target.push(token);
      emit(decode(),target.length-1);
      // Yield between tokens so an edit can cancel work already in flight.
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    return decode();
  } finally {src.dispose()}
}
