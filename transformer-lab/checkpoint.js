// Data-only reader for ZIP files written by torch.save(model.state_dict(), path).
// Decode a limited set of metadata records. Never import Python or invoke pickle globals.
function checkpointReader(){
  const layout={"src_embedding.weight":[52160,[16000,512]],"tgt_embedding.weight":[32820288,[16000,512]],"positional_encoding.pe":[65588416,[1,5000,512]],"encoder.layers.0.head_attention.wight_q.weight":[75828544,[512,512]],"encoder.layers.0.head_attention.wight_q.bias":[76877248,[512]],"encoder.layers.0.head_attention.wight_k.weight":[76879424,[512,512]],"encoder.layers.0.head_attention.wight_k.bias":[77928128,[512]],"encoder.layers.0.head_attention.wight_V.weight":[77930304,[512,512]],"encoder.layers.0.head_attention.wight_V.bias":[78979008,[512]],"encoder.layers.0.head_attention.wight_output.weight":[78981184,[512,512]],"encoder.layers.0.head_attention.wight_output.bias":[80029888,[512]],"encoder.layers.0.norm1.norm.weight":[80032064,[512]],"encoder.layers.0.norm1.norm.bias":[80034240,[512]],"encoder.layers.0.feed_forward.network.0.weight":[80036416,[2048,512]],"encoder.layers.0.feed_forward.network.0.bias":[84230848,[2048]],"encoder.layers.0.feed_forward.network.2.weight":[84239168,[512,2048]],"encoder.layers.0.feed_forward.network.2.bias":[88433600,[512]],"encoder.layers.0.norm2.norm.weight":[88435776,[512]],"encoder.layers.0.norm2.norm.bias":[88437952,[512]],"encoder.layers.1.head_attention.wight_q.weight":[88440128,[512,512]],"encoder.layers.1.head_attention.wight_q.bias":[89488832,[512]],"encoder.layers.1.head_attention.wight_k.weight":[89491008,[512,512]],"encoder.layers.1.head_attention.wight_k.bias":[90539712,[512]],"encoder.layers.1.head_attention.wight_V.weight":[90541888,[512,512]],"encoder.layers.1.head_attention.wight_V.bias":[91590592,[512]],"encoder.layers.1.head_attention.wight_output.weight":[91592768,[512,512]],"encoder.layers.1.head_attention.wight_output.bias":[92641472,[512]],"encoder.layers.1.norm1.norm.weight":[92643648,[512]],"encoder.layers.1.norm1.norm.bias":[92645824,[512]],"encoder.layers.1.feed_forward.network.0.weight":[92648000,[2048,512]],"encoder.layers.1.feed_forward.network.0.bias":[96842432,[2048]],"encoder.layers.1.feed_forward.network.2.weight":[96850752,[512,2048]],"encoder.layers.1.feed_forward.network.2.bias":[101045184,[512]],"encoder.layers.1.norm2.norm.weight":[101047360,[512]],"encoder.layers.1.norm2.norm.bias":[101049536,[512]],"encoder.layers.2.head_attention.wight_q.weight":[101051712,[512,512]],"encoder.layers.2.head_attention.wight_q.bias":[102100416,[512]],"encoder.layers.2.head_attention.wight_k.weight":[102102592,[512,512]],"encoder.layers.2.head_attention.wight_k.bias":[103151296,[512]],"encoder.layers.2.head_attention.wight_V.weight":[103153472,[512,512]],"encoder.layers.2.head_attention.wight_V.bias":[104202176,[512]],"encoder.layers.2.head_attention.wight_output.weight":[104204352,[512,512]],"encoder.layers.2.head_attention.wight_output.bias":[105253056,[512]],"encoder.layers.2.norm1.norm.weight":[105255232,[512]],"encoder.layers.2.norm1.norm.bias":[105257408,[512]],"encoder.layers.2.feed_forward.network.0.weight":[105259584,[2048,512]],"encoder.layers.2.feed_forward.network.0.bias":[109454016,[2048]],"encoder.layers.2.feed_forward.network.2.weight":[109462336,[512,2048]],"encoder.layers.2.feed_forward.network.2.bias":[113656768,[512]],"encoder.layers.2.norm2.norm.weight":[113658944,[512]],"encoder.layers.2.norm2.norm.bias":[113661120,[512]],"encoder.layers.3.head_attention.wight_q.weight":[113663296,[512,512]],"encoder.layers.3.head_attention.wight_q.bias":[114712000,[512]],"encoder.layers.3.head_attention.wight_k.weight":[114714176,[512,512]],"encoder.layers.3.head_attention.wight_k.bias":[115762880,[512]],"encoder.layers.3.head_attention.wight_V.weight":[115765056,[512,512]],"encoder.layers.3.head_attention.wight_V.bias":[116813760,[512]],"encoder.layers.3.head_attention.wight_output.weight":[116815936,[512,512]],"encoder.layers.3.head_attention.wight_output.bias":[117864640,[512]],"encoder.layers.3.norm1.norm.weight":[117866816,[512]],"encoder.layers.3.norm1.norm.bias":[117868992,[512]],"encoder.layers.3.feed_forward.network.0.weight":[117871168,[2048,512]],"encoder.layers.3.feed_forward.network.0.bias":[122065600,[2048]],"encoder.layers.3.feed_forward.network.2.weight":[122073920,[512,2048]],"encoder.layers.3.feed_forward.network.2.bias":[126268352,[512]],"encoder.layers.3.norm2.norm.weight":[126270528,[512]],"encoder.layers.3.norm2.norm.bias":[126272704,[512]],"encoder.layers.4.head_attention.wight_q.weight":[126274880,[512,512]],"encoder.layers.4.head_attention.wight_q.bias":[127323584,[512]],"encoder.layers.4.head_attention.wight_k.weight":[127325760,[512,512]],"encoder.layers.4.head_attention.wight_k.bias":[128374464,[512]],"encoder.layers.4.head_attention.wight_V.weight":[128376640,[512,512]],"encoder.layers.4.head_attention.wight_V.bias":[129425344,[512]],"encoder.layers.4.head_attention.wight_output.weight":[129427520,[512,512]],"encoder.layers.4.head_attention.wight_output.bias":[130476224,[512]],"encoder.layers.4.norm1.norm.weight":[130478400,[512]],"encoder.layers.4.norm1.norm.bias":[130480576,[512]],"encoder.layers.4.feed_forward.network.0.weight":[130482752,[2048,512]],"encoder.layers.4.feed_forward.network.0.bias":[134677184,[2048]],"encoder.layers.4.feed_forward.network.2.weight":[134685504,[512,2048]],"encoder.layers.4.feed_forward.network.2.bias":[138879936,[512]],"encoder.layers.4.norm2.norm.weight":[138882112,[512]],"encoder.layers.4.norm2.norm.bias":[138884288,[512]],"encoder.layers.5.head_attention.wight_q.weight":[138886464,[512,512]],"encoder.layers.5.head_attention.wight_q.bias":[139935168,[512]],"encoder.layers.5.head_attention.wight_k.weight":[139937344,[512,512]],"encoder.layers.5.head_attention.wight_k.bias":[140986048,[512]],"encoder.layers.5.head_attention.wight_V.weight":[140988224,[512,512]],"encoder.layers.5.head_attention.wight_V.bias":[142036928,[512]],"encoder.layers.5.head_attention.wight_output.weight":[142039104,[512,512]],"encoder.layers.5.head_attention.wight_output.bias":[143087808,[512]],"encoder.layers.5.norm1.norm.weight":[143089984,[512]],"encoder.layers.5.norm1.norm.bias":[143092160,[512]],"encoder.layers.5.feed_forward.network.0.weight":[143094336,[2048,512]],"encoder.layers.5.feed_forward.network.0.bias":[147288768,[2048]],"encoder.layers.5.feed_forward.network.2.weight":[147297088,[512,2048]],"encoder.layers.5.feed_forward.network.2.bias":[151491520,[512]],"encoder.layers.5.norm2.norm.weight":[151493696,[512]],"encoder.layers.5.norm2.norm.bias":[151495872,[512]],"decoder.layers.0.masked_attention.attention.wight_q.weight":[151498048,[512,512]],"decoder.layers.0.masked_attention.attention.wight_q.bias":[152546752,[512]],"decoder.layers.0.masked_attention.attention.wight_k.weight":[152548928,[512,512]],"decoder.layers.0.masked_attention.attention.wight_k.bias":[153597632,[512]],"decoder.layers.0.masked_attention.attention.wight_V.weight":[153599808,[512,512]],"decoder.layers.0.masked_attention.attention.wight_V.bias":[154648512,[512]],"decoder.layers.0.masked_attention.attention.wight_output.weight":[154650688,[512,512]],"decoder.layers.0.masked_attention.attention.wight_output.bias":[155699392,[512]],"decoder.layers.0.add_norm1.norm.weight":[155701568,[512]],"decoder.layers.0.add_norm1.norm.bias":[155703744,[512]],"decoder.layers.0.cross_attention.attention.wight_q.weight":[155705920,[512,512]],"decoder.layers.0.cross_attention.attention.wight_q.bias":[156754624,[512]],"decoder.layers.0.cross_attention.attention.wight_k.weight":[156756800,[512,512]],"decoder.layers.0.cross_attention.attention.wight_k.bias":[157805504,[512]],"decoder.layers.0.cross_attention.attention.wight_V.weight":[157807680,[512,512]],"decoder.layers.0.cross_attention.attention.wight_V.bias":[158856384,[512]],"decoder.layers.0.cross_attention.attention.wight_output.weight":[158858560,[512,512]],"decoder.layers.0.cross_attention.attention.wight_output.bias":[159907264,[512]],"decoder.layers.0.add_norm2.norm.weight":[159909440,[512]],"decoder.layers.0.add_norm2.norm.bias":[159911616,[512]],"decoder.layers.0.ffn.network.0.weight":[159913792,[2048,512]],"decoder.layers.0.ffn.network.0.bias":[164108224,[2048]],"decoder.layers.0.ffn.network.2.weight":[164116544,[512,2048]],"decoder.layers.0.ffn.network.2.bias":[168310976,[512]],"decoder.layers.0.add_norm3.norm.weight":[168313152,[512]],"decoder.layers.0.add_norm3.norm.bias":[168315328,[512]],"decoder.layers.1.masked_attention.attention.wight_q.weight":[168317504,[512,512]],"decoder.layers.1.masked_attention.attention.wight_q.bias":[169366208,[512]],"decoder.layers.1.masked_attention.attention.wight_k.weight":[169368384,[512,512]],"decoder.layers.1.masked_attention.attention.wight_k.bias":[170417088,[512]],"decoder.layers.1.masked_attention.attention.wight_V.weight":[170419264,[512,512]],"decoder.layers.1.masked_attention.attention.wight_V.bias":[171467968,[512]],"decoder.layers.1.masked_attention.attention.wight_output.weight":[171470144,[512,512]],"decoder.layers.1.masked_attention.attention.wight_output.bias":[172518848,[512]],"decoder.layers.1.add_norm1.norm.weight":[172521024,[512]],"decoder.layers.1.add_norm1.norm.bias":[172523200,[512]],"decoder.layers.1.cross_attention.attention.wight_q.weight":[172525376,[512,512]],"decoder.layers.1.cross_attention.attention.wight_q.bias":[173574080,[512]],"decoder.layers.1.cross_attention.attention.wight_k.weight":[173576256,[512,512]],"decoder.layers.1.cross_attention.attention.wight_k.bias":[174624960,[512]],"decoder.layers.1.cross_attention.attention.wight_V.weight":[174627136,[512,512]],"decoder.layers.1.cross_attention.attention.wight_V.bias":[175675840,[512]],"decoder.layers.1.cross_attention.attention.wight_output.weight":[175678016,[512,512]],"decoder.layers.1.cross_attention.attention.wight_output.bias":[176726720,[512]],"decoder.layers.1.add_norm2.norm.weight":[176728896,[512]],"decoder.layers.1.add_norm2.norm.bias":[176731072,[512]],"decoder.layers.1.ffn.network.0.weight":[176733248,[2048,512]],"decoder.layers.1.ffn.network.0.bias":[180927680,[2048]],"decoder.layers.1.ffn.network.2.weight":[180936000,[512,2048]],"decoder.layers.1.ffn.network.2.bias":[185130432,[512]],"decoder.layers.1.add_norm3.norm.weight":[185132608,[512]],"decoder.layers.1.add_norm3.norm.bias":[185134784,[512]],"decoder.layers.2.masked_attention.attention.wight_q.weight":[185136960,[512,512]],"decoder.layers.2.masked_attention.attention.wight_q.bias":[186185664,[512]],"decoder.layers.2.masked_attention.attention.wight_k.weight":[186187840,[512,512]],"decoder.layers.2.masked_attention.attention.wight_k.bias":[187236544,[512]],"decoder.layers.2.masked_attention.attention.wight_V.weight":[187238720,[512,512]],"decoder.layers.2.masked_attention.attention.wight_V.bias":[188287424,[512]],"decoder.layers.2.masked_attention.attention.wight_output.weight":[188289600,[512,512]],"decoder.layers.2.masked_attention.attention.wight_output.bias":[189338304,[512]],"decoder.layers.2.add_norm1.norm.weight":[189340480,[512]],"decoder.layers.2.add_norm1.norm.bias":[189342656,[512]],"decoder.layers.2.cross_attention.attention.wight_q.weight":[189344832,[512,512]],"decoder.layers.2.cross_attention.attention.wight_q.bias":[190393536,[512]],"decoder.layers.2.cross_attention.attention.wight_k.weight":[190395712,[512,512]],"decoder.layers.2.cross_attention.attention.wight_k.bias":[191444416,[512]],"decoder.layers.2.cross_attention.attention.wight_V.weight":[191446592,[512,512]],"decoder.layers.2.cross_attention.attention.wight_V.bias":[192495296,[512]],"decoder.layers.2.cross_attention.attention.wight_output.weight":[192497472,[512,512]],"decoder.layers.2.cross_attention.attention.wight_output.bias":[193546176,[512]],"decoder.layers.2.add_norm2.norm.weight":[193548352,[512]],"decoder.layers.2.add_norm2.norm.bias":[193550528,[512]],"decoder.layers.2.ffn.network.0.weight":[193552704,[2048,512]],"decoder.layers.2.ffn.network.0.bias":[197747136,[2048]],"decoder.layers.2.ffn.network.2.weight":[197755456,[512,2048]],"decoder.layers.2.ffn.network.2.bias":[201949888,[512]],"decoder.layers.2.add_norm3.norm.weight":[201952064,[512]],"decoder.layers.2.add_norm3.norm.bias":[201954240,[512]],"decoder.layers.3.masked_attention.attention.wight_q.weight":[201956416,[512,512]],"decoder.layers.3.masked_attention.attention.wight_q.bias":[203005120,[512]],"decoder.layers.3.masked_attention.attention.wight_k.weight":[203007296,[512,512]],"decoder.layers.3.masked_attention.attention.wight_k.bias":[204056000,[512]],"decoder.layers.3.masked_attention.attention.wight_V.weight":[204058176,[512,512]],"decoder.layers.3.masked_attention.attention.wight_V.bias":[205106880,[512]],"decoder.layers.3.masked_attention.attention.wight_output.weight":[205109056,[512,512]],"decoder.layers.3.masked_attention.attention.wight_output.bias":[206157760,[512]],"decoder.layers.3.add_norm1.norm.weight":[206159936,[512]],"decoder.layers.3.add_norm1.norm.bias":[206162112,[512]],"decoder.layers.3.cross_attention.attention.wight_q.weight":[206164288,[512,512]],"decoder.layers.3.cross_attention.attention.wight_q.bias":[207212992,[512]],"decoder.layers.3.cross_attention.attention.wight_k.weight":[207215168,[512,512]],"decoder.layers.3.cross_attention.attention.wight_k.bias":[208263872,[512]],"decoder.layers.3.cross_attention.attention.wight_V.weight":[208266048,[512,512]],"decoder.layers.3.cross_attention.attention.wight_V.bias":[209314752,[512]],"decoder.layers.3.cross_attention.attention.wight_output.weight":[209316928,[512,512]],"decoder.layers.3.cross_attention.attention.wight_output.bias":[210365632,[512]],"decoder.layers.3.add_norm2.norm.weight":[210367808,[512]],"decoder.layers.3.add_norm2.norm.bias":[210369984,[512]],"decoder.layers.3.ffn.network.0.weight":[210372160,[2048,512]],"decoder.layers.3.ffn.network.0.bias":[214566592,[2048]],"decoder.layers.3.ffn.network.2.weight":[214574912,[512,2048]],"decoder.layers.3.ffn.network.2.bias":[218769344,[512]],"decoder.layers.3.add_norm3.norm.weight":[218771520,[512]],"decoder.layers.3.add_norm3.norm.bias":[218773696,[512]],"decoder.layers.4.masked_attention.attention.wight_q.weight":[218775872,[512,512]],"decoder.layers.4.masked_attention.attention.wight_q.bias":[219824576,[512]],"decoder.layers.4.masked_attention.attention.wight_k.weight":[219826752,[512,512]],"decoder.layers.4.masked_attention.attention.wight_k.bias":[220875456,[512]],"decoder.layers.4.masked_attention.attention.wight_V.weight":[220877632,[512,512]],"decoder.layers.4.masked_attention.attention.wight_V.bias":[221926336,[512]],"decoder.layers.4.masked_attention.attention.wight_output.weight":[221928512,[512,512]],"decoder.layers.4.masked_attention.attention.wight_output.bias":[222977216,[512]],"decoder.layers.4.add_norm1.norm.weight":[222979392,[512]],"decoder.layers.4.add_norm1.norm.bias":[222981568,[512]],"decoder.layers.4.cross_attention.attention.wight_q.weight":[222983744,[512,512]],"decoder.layers.4.cross_attention.attention.wight_q.bias":[224032448,[512]],"decoder.layers.4.cross_attention.attention.wight_k.weight":[224034624,[512,512]],"decoder.layers.4.cross_attention.attention.wight_k.bias":[225083328,[512]],"decoder.layers.4.cross_attention.attention.wight_V.weight":[225085504,[512,512]],"decoder.layers.4.cross_attention.attention.wight_V.bias":[226134208,[512]],"decoder.layers.4.cross_attention.attention.wight_output.weight":[226136384,[512,512]],"decoder.layers.4.cross_attention.attention.wight_output.bias":[227185088,[512]],"decoder.layers.4.add_norm2.norm.weight":[227187264,[512]],"decoder.layers.4.add_norm2.norm.bias":[227189440,[512]],"decoder.layers.4.ffn.network.0.weight":[227191616,[2048,512]],"decoder.layers.4.ffn.network.0.bias":[231386048,[2048]],"decoder.layers.4.ffn.network.2.weight":[231394368,[512,2048]],"decoder.layers.4.ffn.network.2.bias":[235588800,[512]],"decoder.layers.4.add_norm3.norm.weight":[235590976,[512]],"decoder.layers.4.add_norm3.norm.bias":[235593152,[512]],"decoder.layers.5.masked_attention.attention.wight_q.weight":[235595328,[512,512]],"decoder.layers.5.masked_attention.attention.wight_q.bias":[236644032,[512]],"decoder.layers.5.masked_attention.attention.wight_k.weight":[236646208,[512,512]],"decoder.layers.5.masked_attention.attention.wight_k.bias":[237694912,[512]],"decoder.layers.5.masked_attention.attention.wight_V.weight":[237697088,[512,512]],"decoder.layers.5.masked_attention.attention.wight_V.bias":[238745792,[512]],"decoder.layers.5.masked_attention.attention.wight_output.weight":[238747968,[512,512]],"decoder.layers.5.masked_attention.attention.wight_output.bias":[239796672,[512]],"decoder.layers.5.add_norm1.norm.weight":[239798848,[512]],"decoder.layers.5.add_norm1.norm.bias":[239801024,[512]],"decoder.layers.5.cross_attention.attention.wight_q.weight":[239803200,[512,512]],"decoder.layers.5.cross_attention.attention.wight_q.bias":[240851904,[512]],"decoder.layers.5.cross_attention.attention.wight_k.weight":[240854080,[512,512]],"decoder.layers.5.cross_attention.attention.wight_k.bias":[241902784,[512]],"decoder.layers.5.cross_attention.attention.wight_V.weight":[241904960,[512,512]],"decoder.layers.5.cross_attention.attention.wight_V.bias":[242953664,[512]],"decoder.layers.5.cross_attention.attention.wight_output.weight":[242955840,[512,512]],"decoder.layers.5.cross_attention.attention.wight_output.bias":[244004544,[512]],"decoder.layers.5.add_norm2.norm.weight":[244006720,[512]],"decoder.layers.5.add_norm2.norm.bias":[244008896,[512]],"decoder.layers.5.ffn.network.0.weight":[244011072,[2048,512]],"decoder.layers.5.ffn.network.0.bias":[248205504,[2048]],"decoder.layers.5.ffn.network.2.weight":[248213824,[512,2048]],"decoder.layers.5.ffn.network.2.bias":[252408256,[512]],"decoder.layers.5.add_norm3.norm.weight":[252410432,[512]],"decoder.layers.5.add_norm3.norm.bias":[252412608,[512]],"output_projection.projection.weight":[252414784,[16000,512]],"output_projection.projection.bias":[285182912,[16000]]};
  const fail=msg=>{throw new Error(msg||'Use a PyTorch state_dict from this Transformer, saved as FP32.')};
  const text=new TextDecoder('utf-8',{fatal:true});
  const invalid='This file does not match the 257 parameters in this Transformer. Use the same model and tokenizers.';
  // One checkpoint per worker. Reuse a small window across adjacent ZIP headers,
  // names and tensors instead of opening a new file slice for every field.
  let windowBytes,base;
  async function read(file,start,n) {
    if(!Number.isSafeInteger(start)||start<0||n<0||start+n>file.size)fail();
    if(!windowBytes||start<base||start+n>base+windowBytes.length){
      base=start-start%4;
      const end=Math.min(file.size,Math.max(start+n,base+4*1024*1024));
      windowBytes=new Uint8Array(await file.slice(base,end).arrayBuffer());
      if(windowBytes.length!==end-base)fail('Could not read the whole checkpoint.');
    }
    return windowBytes.subarray(start-base,start-base+n);
  }
  const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
  async function archive(file){
    if(!file||!file.name.toLowerCase().endsWith('.pth'))fail('Choose a .pth file.');
    if(file.size<1024)fail('This is too small. Choose the real model file, not a Git LFS pointer.');
    if(file.size<285161984||file.size>300000000)fail('Expected about 285 MB. Save only model.state_dict() in FP32, without optimizer data.');
    const tail=await read(file,file.size-22,22),d=view(tail);
    if(d.getUint32(0,true)!==0x06054b50||d.getUint16(20,true)!==0)fail();
    const entries=d.getUint16(10,true),len=d.getUint32(12,true),offset=d.getUint32(16,true);
    if(entries<258||entries>280||len>250000||offset+len>file.size-22)fail();
    const toc=await read(file,offset,len),t=view(toc),files=new Map();
    let dir=null,i=0;
    for(let j=0;j<entries;j++){
      if(i+46>len||t.getUint32(i,true)!==0x02014b50||t.getUint16(i+10,true)!==0||t.getUint16(i+8,true)&1)fail();
      const n=t.getUint16(i+28,true),name=text.decode(toc.subarray(i+46,i+46+n));
      if(!n||n>2048||name.indexOf('/')<1)fail();
      const prefix=name.slice(0,name.indexOf('/')+1);
      if(dir===null)dir=prefix;
      const key=name.slice(prefix.length);
      if(dir!==prefix||files.has(key)||key.includes('..'))fail();
      const start=t.getUint32(i+42,true),size=t.getUint32(i+24,true),crc=t.getUint32(i+16,true);
      if(t.getUint32(i+20,true)!==size||start+30+size>offset)fail();
      files.set(key,{name,start,size,crc});
      i+=46+n+t.getUint16(i+30,true)+t.getUint16(i+32,true);
    }
    if(i!==len)fail();
    const table=new Uint32Array(256);
    for(let n=0;n<256;n++){let x=n;for(let b=0;b<8;b++)x=(x>>>1)^((x&1)?0xedb88320:0);table[n]=x}
    return async function extract(key,limit){
      const item=files.get(key);
      if(!item||item.size>limit)fail(invalid);
      const header=view(await read(file,item.start,30));
      if(header.getUint32(0,true)!==0x04034b50||header.getUint16(8,true)!==0)fail();
      const n=header.getUint16(26,true),start=item.start+30+n+header.getUint16(28,true);
      if(n>2048||text.decode(await read(file,item.start+30,n))!==item.name||start+item.size>offset)fail();
      const bytes=await read(file,start,item.size);
      if(item.crc){
        let c=0xffffffff;
        for(let k=0;k<bytes.length;k++)c=table[(c^bytes[k])&255]^(c>>>8);
        if(((~c)>>>0)!==item.crc)fail('The file failed its checksum. Select an intact copy.');
      }
      return bytes;
    };
  }
  function metadata(b){
    const d=view(b),memo=new Map(),stack=[],MARK=Symbol(),glob=Symbol();
    let i=0,steps=0;
    const take=n=>{if(n>16384||i+n>b.length)fail();const value=text.decode(b.subarray(i,i+n));i+=n;return value};
    const line=()=>{const end=b.indexOf(10,i);if(end<i)fail();const s=take(end-i);i++;return s};
    const int=()=>{const v=d.getUint32(i,true);i+=4;return v};
    const pop=()=>{if(!stack.length)fail();return stack.pop()};
    const many=()=>{const k=stack.lastIndexOf(MARK);if(k<0)fail();const v=stack.splice(k);return v.slice(1)};
    function record(pairs) {
      const map=stack.at(-1);
      if(!(map instanceof Map)||pairs.length%2||pairs.length>4000)fail();
      for(let k=0;k<pairs.length;k+=2){
        const key=pairs[k];if(typeof key!=='string'||map.has(key))fail();
        map.set(key,pairs[k+1]);
      }
    }
    function globalRef(module,name){
      if(!['collections.OrderedDict','torch._utils._rebuild_tensor_v2','torch._utils._rebuild_tensor','torch.FloatStorage'].includes(module+'.'+name))
        fail('Use a plain FP32 state_dict. Objects, optimizer states and other tensor types are unsupported.');
      return {[glob]:name};
    }
    while(i<b.length&&++steps<60000&&stack.length<5000){
      const op=b[i++];
      switch(op){
        case 128: if(![2,3,4,5].includes(b[i++]))fail();break;
        case 149: i+=8;break;
        case 99: stack.push(globalRef(line(),line()));break;
        case 147:{const name=pop();stack.push(globalRef(pop(),name));break}
        case 40:stack.push(MARK);break;
        case 41:stack.push([]);break;
        case 125:stack.push(new Map());break;
        case 116:stack.push(many());break;
        case 133:case 134:case 135:stack.push(stack.splice(132-op));break;
        case 88:stack.push(take(int()));break;
        case 140:stack.push(take(b[i++]));break;
        case 75:stack.push(b[i++]);break;
        case 77:stack.push(d.getUint16(i,true));i+=2;break;
        case 74:stack.push(int());break;
        case 137:stack.push(false);break;
        case 136:stack.push(true);break;
        case 78:stack.push(null);break;
        case 113:case 114:case 148:{
          const k=op===113?b[i++]:op===114?int():memo.size;
          if(!stack.length||memo.has(k)||k>=30000)fail();
          memo.set(k,stack.at(-1));break}
        case 104:case 106:{const k=op===104?b[i++]:int();if(!memo.has(k))fail();stack.push(memo.get(k));break}
        case 81:{
          const a=pop();
          if(!Array.isArray(a)||a.length!==5||a[0]!=='storage'||a[1]?.[glob]!=='FloatStorage'||typeof a[2]!=='string'||!/^\d{1,5}$/.test(a[2])||!Number.isSafeInteger(a[4]))fail();
          stack.push({storage:a[2],count:a[4]});break}
        case 82:{
          const a=pop(),fn=pop()?.[glob];
          if(!Array.isArray(a))fail();
          if(fn==='OrderedDict'&&a.length===0)stack.push(new Map());
          else if(fn==='_rebuild_tensor_v2'||fn==='_rebuild_tensor'){
            if(a[1]!==0||!a[0]?.storage||!Array.isArray(a[2])||!Array.isArray(a[3]))fail(invalid);
            stack.push({id:a[0].storage,count:a[0].count,shape:a[2],stride:a[3]});
          }else fail();
          break}
        case 115:{const v=pop(),k=pop();record([k,v]);break}
        case 117:record(many());break;
        case 98:if(!(pop() instanceof Map))fail();break;
        case 46:if(i!==b.length||stack.length!==1||!(stack[0] instanceof Map))fail();return stack[0];
        default:fail();
      }
    }
    fail();
  }
  async function normalize(file){
    const extract=await archive(file);
    const parameters=metadata(await extract('data.pkl',1024*1024));
    if(parameters.size!==257||text.decode(await extract('byteorder',16))!=='little')fail(invalid);
    const list=[],ids=new Set();
    for(const [key,[out,shape]] of Object.entries(layout)){
      const a=parameters.get(key)??parameters.get('module.'+key);
      if(!a||ids.has(a.id)||a.shape?.length!==shape.length||a.stride?.length!==shape.length)fail(invalid);
      let count=1;
      for(let j=shape.length-1;j>=0;j--){
        if(shape[j]!==a.shape[j]||a.stride[j]!==count)fail(invalid);
        count*=shape[j];
      }
      if(count!==a.count)fail(invalid);
      ids.add(a.id);list.push([a.id,out,4*count]);
    }
    const data=new Uint8Array(285268020);
    for(const [id,out,n] of list){
      let v=await extract('data/'+id,n);
      if(v.length!==n)fail(invalid);
      if(v.byteOffset%4)v=v.slice();
      const values=new Float32Array(v.buffer,v.byteOffset,n/4);
      for(let k=0;k<values.length;k++)if(!Number.isFinite(values[k]))fail('A tensor contains NaN or infinity. Keep the current model and check training.');
      data.set(v,out);
    }
    return data;
  }
  return {normalize};
}
