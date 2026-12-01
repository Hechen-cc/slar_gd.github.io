/* Lossless decoder for the frozen float32 model results. */
(() => {
  'use strict';
  let brotliPromise;
  async function unpackBlock(buffer){
    if(new TextDecoder().decode(new Uint8Array(buffer,0,Math.min(8,buffer.byteLength)))!=='SLARB001'){
      brotliPromise??=import('./assets/vendor/brotli/index.web.js').then(m=>m.default);
      const brotli=await brotliPromise;
      buffer=brotli.decompress(new Uint8Array(buffer)).slice().buffer;
    }
    if(new TextDecoder().decode(new Uint8Array(buffer,0,8))!=='SLARB001')throw new Error('Invalid result block');
    return buffer;
  }
  function extractBlock(buffer,disease){
    const view=new DataView(buffer),count=view.getUint32(8,true);
    if(count<1||count>128||12+12*count>buffer.byteLength)throw new Error('Invalid block directory');
    for(let i=0;i<count;i++){
      const at=12+12*i,index=view.getUint32(at,true),offset=view.getUint32(at+4,true),length=view.getUint32(at+8,true);
      if(index===disease._index){
        if(offset!==disease.fullOffset||length!==disease.fullLength||offset<12+12*count||offset+length>buffer.byteLength)throw new Error('Invalid disease result offset');
        return buffer.slice(offset,offset+length);
      }
    }
    throw new Error('Disease missing from result block');
  }
  function precision(value) {
    const [mantissa, exponentText] = value.toExponential(8).split('e');
    const exponent = Number(exponentText);
    const trim = s => s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
    return exponent < -4 || exponent >= 9 ? trim(mantissa) + 'e' + (exponent < 0 ? '-' : '+') + String(Math.abs(exponent)).padStart(2, '0') : trim(value.toFixed(Math.max(0, 8-exponent)));
  }
  async function decode(buffer, catalog, expectedCount) {
    let bytes = new Uint8Array(buffer);
    if (bytes[0] === 31 && bytes[1] === 139) {
      if (!window.DecompressionStream) throw new Error('Please use a browser supporting gzip DecompressionStream');
      buffer = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      bytes = new Uint8Array(buffer);
    }
    const view = new DataView(buffer);
    if (bytes.length < 16 || new TextDecoder().decode(bytes.slice(0,8)) !== 'SLARF001') throw new Error('Invalid result format');
    const n = view.getUint32(8,true), universe = view.getUint32(12,true);
    if (n !== expectedCount || universe !== catalog.genes.length || bytes.length < 16+3*n) throw new Error('Invalid result count');
    let offset = 16+2*n, bits = 0, previous = 1;
    const scratch = new DataView(new ArrayBuffer(4)), seen = new Set(), rows = [];
    for (let i=0;i<n;i++) {
      let delta=0, factor=1, length=0, b;
      do {
        if (offset>=bytes.length || length++>=5) throw new Error('Invalid score encoding');
        b=bytes[offset++];delta+=(b&127)*factor;factor*=128;
      } while (b&128);
      bits=i===0?delta:bits-delta;
      if (bits<0 || bits>0xffffffff) throw new Error('Invalid score bits');
      scratch.setUint32(0,bits,true);const value=scratch.getFloat32(0,true);
      const gi=view.getUint16(16+2*i,true);
      if (gi>=universe || seen.has(gi) || !Number.isFinite(value) || value<0 || value>previous) throw new Error('Invalid ranked candidate');
      previous=value;seen.add(gi);
      rows.push({symbol:catalog.genes[gi],score:precision(value),value,rank:i+1});
    }
    if (offset!==bytes.length) throw new Error('Unexpected result bytes');
    return rows;
  }
  async function decodeGene(buffer, catalog, expectedCount){
    const view=new DataView(buffer),n=view.getUint32(8,true),universe=view.getUint32(12,true);
    if(new TextDecoder().decode(new Uint8Array(buffer,0,8))!=='SLARG001'||n!==expectedCount||universe!==catalog.diseases.length||buffer.byteLength<16+5*n)throw new Error('Invalid gene result file');
    let offset=16+4*n,bits=0,previous=1;
    const scratch=new DataView(new ArrayBuffer(4)),seen=new Set(),rows=[];
    for(let i=0;i<n;i++){
      let delta=0,factor=1,b,length=0;
      do{if(offset>=buffer.byteLength||length++>=5)throw new Error('Invalid gene score encoding');b=view.getUint8(offset++);delta+=(b&127)*factor;factor*=128;}while(b&128);
      bits=i===0?delta:bits-delta;
      if(bits<0||bits>0xffffffff)throw new Error('Invalid gene score bits');
      scratch.setUint32(0,bits,true);const value=scratch.getFloat32(0,true),di=view.getUint16(16+2*i,true),diseaseRank=view.getUint16(16+2*n+2*i,true);
      if(di>=universe||seen.has(di)||!Number.isFinite(value)||value<0||value>previous||!diseaseRank)throw new Error('Invalid gene candidate');
      const d=catalog.diseases[di];
      rows.push({id:d.id,symbol:d.name,disease:d,diseaseRank,score:precision(value),value,rank:i+1});
      previous=value;seen.add(di);
    }
    if(offset!==buffer.byteLength)throw new Error('Unexpected gene result bytes');
    return rows;
  }
  window.SlarData={decode,decodeGene,precision,unpackBlock,extractBlock};
})();
