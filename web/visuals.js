/* SVG views of existing exported scores. No model inference or fabricated links. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const colors=['#51d8c3','#729eff','#b19cf3'];
  let graph=null;
  let last=null;
  function node(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
  function text(svg,x,y,value,attrs={}){const n=node('text',{x,y,fill:'#7b8ca5','font-size':13,'font-family':'Arial, Microsoft YaHei, sans-serif',...attrs},value);svg.append(n);return n;}
  function line(svg,x1,y1,x2,y2,attrs={}){svg.append(node('line',{x1,y1,x2,y2,stroke:'#e7edf5','stroke-width':1,...attrs}));}
  function svgBase(container,width,height,o,kind,dark=false){
    const svg=node('svg',{viewBox:`0 0 ${width} ${height}`,xmlns:NS,role:'img','aria-label':`${o.disease.name} ${kind}`,'data-disease':o.disease.id});
    svg.append(node('title',{},`SLAR_GD · ${o.disease.name} · ${o.disease.id} · ${kind}`));
    svg.append(node('metadata',{},JSON.stringify({model:'SLAR_GD',query_id:o.disease.id,query_name:o.disease.name,view:kind,query_mode:o.mode||'disease',candidates:o.rows.map(r=>({rank:r.rank,candidate_id:r.id||r.symbol,candidate_name:r.symbol,model_score:r.score,original_disease_rank:r.diseaseRank||r.rank}))})));
    svg.append(node('rect',{x:0,y:0,width,height,fill:dark?'#101c34':'#ffffff'}));
    container.replaceChildren(svg);return svg;
  }
  function empty(container,o,dark=false){container.replaceChildren();const p=document.createElement('p');p.className='visual-empty';p.textContent=o.lang==='zh'?'当前筛选没有候选结果。':'No candidates match the current filters.';if(dark)p.style.color='#9bb1ce';container.append(p);}
  function extent(rows,focus){let lo=0,hi=1;if(focus && rows.length){const values=rows.map(r=>Number(r.score));lo=Math.min(...values);hi=Math.max(...values);const pad=Math.max((hi-lo)*.15,.0001);lo=Math.max(0,lo-pad);hi=Math.min(1,hi+pad);if(hi-lo<.00001){lo=Math.max(0,lo-.001);hi=Math.min(1,hi+.001);}}return [lo,hi];}

  function curve(container,o,mini=false){
    if(!o.rows.length){empty(container,o);if(!mini)document.getElementById('distribution-summary').replaceChildren();return;}
    const w=Math.max(mini?205:300,container.clientWidth||(mini?235:820)),h=mini?155:360;
    const svg=svgBase(container,w,h,o,mini?'score distribution snapshot':'score distribution histogram');
    const m=mini?{l:8,r:8,t:16,b:24}:{l:w<450?58:72,r:22,t:46,b:56};
    const pw=w-m.l-m.r,ph=h-m.t-m.b,[lo,hi]=extent(o.rows,!mini&&o.focusRange),n=mini?16:w<450?10:20;
    const bins=Array.from({length:n},(_,i)=>({lower:lo+(hi-lo)*i/n,upper:lo+(hi-lo)*(i+1)/n,count:0}));
    for(const r of o.rows)bins[Math.max(0,Math.min(n-1,Math.floor((r.value-lo)/(hi-lo)*n)))].count++;
    const max=Math.max(1,...bins.map(b=>b.count)),log=o.logCounts,Y=count=>m.t+ph*(1-(log?Math.log1p(count)/Math.log1p(max):count/max));
    svg.dataset.kind='histogram';svg.dataset.total=String(o.rows.length);svg.dataset.scale=log?'log':'linear';
    svg.append(node('metadata',{'data-distribution':'true'},JSON.stringify({bins,total:o.rows.length,scale:log?'log':'linear'})));
    if(!mini){
      text(svg,m.l,17,o.lang==='zh'?(log?'候选数量（对数刻度）':'候选数量'):(log?'Candidate count (log scale)':'Candidate count'),{'font-size':12});
      let ticks=log?[0,1,...[10,100,1000,10000,100000].filter(v=>v<max),max]:[0,.25,.5,.75,1].map(f=>Math.round(max*f));
      ticks=[...new Set(ticks)];let lastY=Infinity;
      for(const c of ticks.slice().reverse()){const y=Y(c);if(Math.abs(lastY-y)<19)continue;lastY=y;line(svg,m.l,y,w-m.r,y,{'stroke-dasharray':'3 5'});text(svg,m.l-10,y+4,c.toLocaleString(),{'text-anchor':'end','font-size':12});}
      for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;text(svg,m.l+pw*i/4,h-28,v.toFixed(hi-lo<.02?4:2),{'text-anchor':'middle','font-size':12});}
      text(svg,m.l+pw/2,h-5,o.lang==='zh'?'模型分数':'Model score',{'text-anchor':'middle','font-size':13});
    }else{text(svg,m.l,h-5,lo.toFixed(2),{'font-size':11});text(svg,w-m.r,h-5,hi.toFixed(2),{'font-size':11,'text-anchor':'end'});}
    const gap=mini?2:4,bw=pw/n;
    for(const [i,b] of bins.entries()){
      const midpoint=(b.lower+b.upper)/2,color=midpoint>=o.highCut?'#12a894':midpoint>=o.lowCut?'#5a82df':'#a28bc9',count=b.count,barHeight=count?Math.max(2,m.t+ph-Y(count)):1;
      const label=`${b.lower.toFixed(4)}–${b.upper.toFixed(4)}: ${count.toLocaleString()} / ${o.rows.length.toLocaleString()} (${(count/o.rows.length*100).toFixed(2)}%)`;
      const bar=node('rect',{x:m.l+i*bw+gap/2,y:m.t+ph-barHeight,width:Math.max(1,bw-gap),height:barHeight,rx:mini?1:3,fill:count?color:'#e8edf5',class:'distribution-bin',tabindex:mini?-1:0,role:'img','aria-label':label,'data-count':count,'data-lower':b.lower,'data-upper':b.upper});
      bar.append(node('title',{},label));svg.append(bar);
      if(!mini&&count===max)text(svg,m.l+(i+.5)*bw,Y(count)-8,count.toLocaleString(),{'text-anchor':'middle','font-size':12,fill:'#466184','font-weight':600});
    }
    if(!mini){
      const sorted=o.rows.map(r=>r.value).sort((a,b)=>a-b),quantile=p=>{const pos=(sorted.length-1)*p,i=Math.floor(pos),j=Math.ceil(pos);return sorted[i]+(sorted[j]-sorted[i])*(pos-i);};
      const items=o.lang==='zh'?[['候选数量',o.rows.length.toLocaleString()],['中位数',quantile(.5).toFixed(6)],['第90百分位',quantile(.9).toFixed(6)],['最高分数',sorted.at(-1).toFixed(6)]]:[['Candidates',o.rows.length.toLocaleString()],['Median',quantile(.5).toFixed(6)],['90th percentile',quantile(.9).toFixed(6)],['Maximum',sorted.at(-1).toFixed(6)]];
      const summary=document.getElementById('distribution-summary');summary.replaceChildren();for(const [label,value] of items){const div=document.createElement('div'),name=document.createElement('span'),strong=document.createElement('strong');name.textContent=label;strong.textContent=value;div.append(name,strong);summary.append(div);}
    }
  }
  function bars(container,o){
    if(!o.rows.length){empty(container,o);return;}
    const rows=o.rows.slice(0,10),w=Math.max(300,container.clientWidth||820),h=rows.length*34+70;
    const svg=svgBase(container,w,h,o,'Leading matching candidate scores');const left=o.mode==='gene'?(w<450?116:Math.min(245,w*.28)):(w<450?78:105),right=w<450?83:102,pw=w-left-right;
    text(svg,10,16,`SLAR_GD / ${o.disease.id}`,{'font-size':12,fill:'#8a99ad'});
    for(let i=0;i<=4;i++){const x=left+pw*i/4;line(svg,x,32,x,h-28,{'stroke-dasharray':'3 5'});text(svg,x,h-8,(i/4).toFixed(2),{'text-anchor':'middle','font-size':12});}
    for(const [i,r] of rows.entries()){
      const y=43+i*34;const g=node('g',{class:'svg-gene-bar',role:'button',tabindex:0,'data-gene':r.symbol,'aria-label':`${r.symbol}, rank ${r.rank}, score ${r.score}`});
      const maxChars=Math.max(9,Math.floor((left-16)/7.5)),label=node('text',{x:left-10,y:y+15,'text-anchor':'end',fill:'#425c7e','font-size':14,'font-family':'Arial, Microsoft YaHei, sans-serif'},r.symbol.length>maxChars?r.symbol.slice(0,maxChars-1)+'…':r.symbol);g.append(label);
      g.append(node('rect',{x:left,y,width:pw,height:21,rx:4,fill:'#f0f4fb'}));
      g.append(node('rect',{x:left,y,width:pw*Number(r.score),height:21,rx:4,fill:i===0?'#28b7a3':i<3?'#6596e5':'#9bb9ef'}));
      g.append(node('text',{x:w-5,y:y+15,'text-anchor':'end',fill:'#5f7696','font-size':12,'font-family':'Arial, Microsoft YaHei, sans-serif'},Number(r.score).toFixed(6)));
      g.append(node('title',{},`#${r.rank} ${r.symbol}: ${r.score}`));
      g.addEventListener('click',()=>o.onSelectGene(r));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o.onSelectGene(r);}});svg.append(g);
    }
  }
  function network(container,o){
    if(!o.rows.length){empty(container,o,true);graph=null;return;}
    const width=Math.max(315,Math.round(container.clientWidth||840)),mobile=width<550;
    const height=mobile?495:570;const rows=o.rows.slice(0,mobile?10:20),cx=width/2,cy=height/2+8,radius=Math.min(width/2-66,205);
    const svg=svgBase(container,width,height,o,'gene–disease prediction links',true);svg.dataset.nodes=String(rows.length);svg.dataset.edges=String(rows.length);
    text(svg,20,25,`SLAR_GD / ${o.disease.id}`,{'font-size':12,fill:'#6886ac'});
    text(svg,width-20,25,`${rows.length} ${o.lang==='zh'?'个候选':'candidates'}`,{'text-anchor':'end','font-size':12,fill:'#6886ac'});
    const viewport=node('g',{'data-network-viewport':'true'});svg.append(viewport);
    viewport.append(node('circle',{cx,cy,r:radius,fill:'none',stroke:'#273b58','stroke-dasharray':'3 8','stroke-width':1}));
    viewport.append(node('circle',{cx,cy,r:radius*.66,fill:'none',stroke:'#1c314c','stroke-width':1}));
    const positions=rows.map((r,i)=>{const a=-Math.PI/2+i/rows.length*Math.PI*2;return{x:cx+Math.cos(a)*radius,y:cy+Math.sin(a)*radius,row:r};});
    const lines=[];
    for(const [i,p] of positions.entries()){
      const group=p.row.value>=o.highCut?0:p.row.value>=o.lowCut?1:2;const edge=node('line',{x1:cx,y1:cy,x2:p.x,y2:p.y,stroke:colors[group],'stroke-opacity':.35,'stroke-width':1.4,class:'network-edge','data-source':o.disease.id,'data-target':p.row.symbol});viewport.append(edge);lines.push(edge);
    }
    const center=node('g');center.append(node('circle',{cx,cy,r:mobile?47:59,fill:'#1d3d50',stroke:'#55b9af','stroke-opacity':.4,'stroke-width':1}));center.append(node('circle',{cx,cy,r:mobile?39:49,fill:'#1a4e58',stroke:'#73d7c6','stroke-width':1.5}));viewport.append(center);
    const words=o.disease.name.split(/\s+/),chunks=[];let part='';for(const word of words){if((part+' '+word).trim().length>16&&part){chunks.push(part);part=word;}else part=(part+' '+word).trim();}if(part)chunks.push(part);const label=chunks.slice(0,3);if(chunks.length>3)label[2]=label[2].slice(0,14)+'…';
    label.forEach((s,i)=>text(center,cx,cy+(i-(label.length-1)/2)*(mobile?17:20)+5,s.length>16?s.slice(0,15)+'…':s,{'text-anchor':'middle','font-size':mobile?13:15,fill:'#d9fff7','font-weight':600}));
    const tooltip=document.createElement('div');tooltip.className='network-tooltip';tooltip.hidden=true;container.append(tooltip);
    const nodes=[];
    for(const [i,p] of positions.entries()){
      const r=p.row,group=r.value>=o.highCut?0:r.value>=o.lowCut?1:2,c=colors[group];
      const g=node('g',{transform:`translate(${p.x} ${p.y})`,class:'network-node'+(o.selected?.symbol===r.symbol?' is-selected':''),'data-gene':r.symbol,'data-rank':r.rank,'data-band':['high','medium','low'][group],tabindex:0,role:'button','aria-label':`${r.symbol}, rank ${r.rank}, score ${r.score}`});
      g.append(node('circle',{r:mobile?18:20,fill:'#172b47',stroke:c,'stroke-width':1.6}));
      g.append(node('text',{x:0,y:4.5,'text-anchor':'middle',fill:c,'font-size':r.rank>999?10:12,'font-family':'Arial, sans-serif','font-weight':600},String(r.rank).padStart(2,'0')));
      g.append(node('text',{x:0,y:mobile?33:36,'text-anchor':'middle',fill:'#bcd1eb','font-size':14,'font-family':'Arial, Microsoft YaHei, sans-serif','font-weight':500},r.symbol.length>11?r.symbol.slice(0,9)+'…':r.symbol));
      g.append(node('title',{},`${r.symbol} · #${r.rank} · ${r.score}`));
      g.addEventListener('pointerenter',()=>{tooltip.textContent=`${r.symbol} · #${r.rank} · ${Number(r.score).toFixed(6)}`;tooltip.hidden=false;lines[i].setAttribute('stroke-opacity','.95');});
      g.addEventListener('pointermove',e=>{const rect=container.getBoundingClientRect();const x=Math.min(e.clientX-rect.left+12,rect.width-225);tooltip.style.left=Math.max(5,x)+'px';tooltip.style.top=Math.max(5,e.clientY-rect.top-42)+'px';});
      g.addEventListener('pointerleave',()=>{tooltip.hidden=true;lines[i].setAttribute('stroke-opacity','.35');});
      g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o.onSelectGene(r);}});
      viewport.append(g);nodes.push(g);
    }
    graph={svg,viewport,nodes,lines,positions,scale:1,panX:0,panY:0,cx,cy,options:o};
    function logical(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(viewport.getScreenCTM().inverse());}
    let drag=null;
    svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;const target=e.target.closest('.network-node');const index=target?nodes.indexOf(target):-1;const point=logical(e);drag={index,startX:e.clientX,startY:e.clientY,point,x:index>=0?positions[index].x:graph.panX,y:index>=0?positions[index].y:graph.panY,moved:false};svg.setPointerCapture(e.pointerId);e.preventDefault();});
    svg.addEventListener('pointermove',e=>{if(!drag)return;tooltip.hidden=true;if(Math.abs(e.clientX-drag.startX)+Math.abs(e.clientY-drag.startY)>4)drag.moved=true;if(drag.index>=0){const p=logical(e),n=positions[drag.index];n.x=drag.x+p.x-drag.point.x;n.y=drag.y+p.y-drag.point.y;nodes[drag.index].setAttribute('transform',`translate(${n.x} ${n.y})`);lines[drag.index].setAttribute('x2',n.x);lines[drag.index].setAttribute('y2',n.y);}else{const factor=svg.viewBox.baseVal.width/svg.getBoundingClientRect().width;graph.panX=drag.x+(e.clientX-drag.startX)*factor;graph.panY=drag.y+(e.clientY-drag.startY)*factor;applyTransform();}});
    svg.addEventListener('pointerup',e=>{if(drag?.index>=0&&!drag.moved)o.onSelectGene(positions[drag.index].row);drag=null;if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);});
    svg.addEventListener('pointercancel',()=>{drag=null;});
    svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12);},{passive:false});
    applyTransform();
  }
  function applyTransform(){if(!graph)return;graph.viewport.setAttribute('transform',`translate(${graph.panX} ${graph.panY}) translate(${graph.cx} ${graph.cy}) scale(${graph.scale}) translate(${-graph.cx} ${-graph.cy})`);graph.svg.dataset.zoom=graph.scale.toFixed(3);}
  function zoom(factor){if(!graph)return;graph.scale=Math.min(2.6,Math.max(.55,graph.scale*factor));applyTransform();}
  function render(o){last=o;const mini=document.getElementById('mini-score-chart');if(mini)curve(mini,o,true);if(o.view==='profile'){curve(document.getElementById('score-chart'),o);bars(document.getElementById('bar-chart'),o);}if(o.view==='network')network(document.getElementById('network-chart'),o);}
  function download(blob,filename){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  async function exportImage(target,format){
    const svg=document.getElementById(target)?.querySelector('svg');if(!svg||!last)throw new Error('No plotted candidates');
    const clone=svg.cloneNode(true);clone.setAttribute('xmlns',NS);const vb=svg.viewBox.baseVal;clone.setAttribute('width',String(vb.width));clone.setAttribute('height',String(vb.height));
    const raw=new XMLSerializer().serializeToString(clone),blob=new Blob([raw],{type:'image/svg+xml;charset=utf-8'});const filename=`SLAR_GD_${last.disease.id}_${target}`;
    if(format==='svg'){download(blob,filename+'.svg');return;}
    const url=URL.createObjectURL(blob),image=new Image();
    try{await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});const canvas=document.createElement('canvas');canvas.width=Math.ceil(vb.width*2);canvas.height=Math.ceil(vb.height*2);const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png)throw new Error('PNG export failed');download(png,filename+'.png');}finally{URL.revokeObjectURL(url);}
  }
  window.SlarVisuals={render,zoom,reset(){if(last)network(document.getElementById('network-chart'),last);},exportImage};
})();
