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
    const rows=o.rows.filter(r=>r.value>=.8),summary=document.getElementById('distribution-summary');
    if(!mini){summary.replaceChildren();const values=rows.map(r=>r.value).sort((a,b)=>a-b),mid=(values.length-1)/2,median=values.length?(values[Math.floor(mid)]+values[Math.ceil(mid)])/2:null;const items=o.lang==='zh'?[['评分≥0.80的候选',rows.length.toLocaleString()],['占当前匹配候选',o.rows.length?(rows.length/o.rows.length*100).toFixed(2)+'%':'—'],['高分候选中位数',median===null?'—':median.toFixed(6)],['最高分数',rows.length?values.at(-1).toFixed(6):'—']]:[['Candidates ≥ 0.80',rows.length.toLocaleString()],['Share of matching candidates',o.rows.length?(rows.length/o.rows.length*100).toFixed(2)+'%':'—'],['High-score median',median===null?'—':median.toFixed(6)],['Maximum score',rows.length?values.at(-1).toFixed(6):'—']];for(const [label,value] of items){const div=document.createElement('div'),span=document.createElement('span'),strong=document.createElement('strong');span.textContent=label;strong.textContent=value;div.append(span,strong);summary.append(div);}}
    if(!rows.length){container.replaceChildren();const msg=document.createElement('p');msg.className='visual-empty';msg.textContent=o.lang==='zh'?'当前匹配候选中没有评分≥0.80的结果。完整排名与下方前十候选仍可查看。':'No matching candidates score at least 0.80. The full ranking and leading candidates remain available.';container.append(msg);return;}
    const w=Math.max(mini?205:300,container.clientWidth||(mini?235:820)),h=mini?155:360,svg=svgBase(container,w,h,{...o,rows},'high-score distribution, descending 1.00 to 0.80');
    const m=mini?{l:8,r:8,t:16,b:24}:{l:w<450?58:72,r:22,t:46,b:62},pw=w-m.l-m.r,ph=h-m.t-m.b,n=20;
    const bins=Array.from({length:n},(_,i)=>({lower:(99-i)/100,upper:(100-i)/100,count:0}));
    for(const r of rows){const i=bins.findIndex((b,i)=>r.value>=b.lower&&(r.value<b.upper||(i===0&&r.value<=1)));if(i>=0)bins[i].count++;}
    const max=Math.max(1,...bins.map(b=>b.count)),log=o.logCounts,Y=count=>m.t+ph*(1-(log?Math.log1p(count)/Math.log1p(max):count/max));
    Object.assign(svg.dataset,{kind:'histogram',total:String(rows.length),matchingTotal:String(o.rows.length),scale:log?'log':'linear',minimumScore:'0.8',order:'descending'});
    svg.append(node('metadata',{'data-distribution':'true'},JSON.stringify({bins,total:rows.length,matchingTotal:o.rows.length,minimumScore:.8,order:'descending',scale:log?'log':'linear'})));
    if(!mini){text(svg,m.l,17,o.lang==='zh'?(log?'候选数量（对数刻度）':'候选数量'):(log?'Candidate count (log scale)':'Candidate count'),{'font-size':12});let ticks=log?[0,1,...[10,100,1000,10000].filter(v=>v<max),max]:[0,.25,.5,.75,1].map(f=>Math.round(max*f));ticks=[...new Set(ticks)];let previous=Infinity;for(const c of ticks.slice().reverse()){const y=Y(c);if(Math.abs(previous-y)<19)continue;previous=y;line(svg,m.l,y,w-m.r,y,{'stroke-dasharray':'3 5'});text(svg,m.l-10,y+4,c.toLocaleString(),{'text-anchor':'end','font-size':12});}const ticksX=w<550?[0,4,9,14,19]:Array.from({length:20},(_,i)=>i);for(const i of ticksX)text(svg,m.l+(i+.5)*pw/n,h-30,bins[i].lower.toFixed(2),{'text-anchor':'middle','font-size':w<550?11:12});text(svg,m.l+pw/2,h-6,o.lang==='zh'?'模型分数区间（从高到低）':'Model-score intervals (high to low)',{'text-anchor':'middle','font-size':12});}
    else{text(svg,m.l,h-5,'0.99',{'font-size':11});text(svg,w-m.r,h-5,'0.80',{'font-size':11,'text-anchor':'end'});}
    const bw=pw/n,gap=mini?2:w<550?2:4;
    for(const [i,b] of bins.entries()){const count=b.count,barHeight=count?Math.max(2,m.t+ph-Y(count)):1,color=i<5?'#0c9f91':i<12?'#31b5a5':'#75c9bc',label=`[${b.lower.toFixed(2)}, ${b.upper.toFixed(2)}${i===0?']':')'}: ${count.toLocaleString()} (${(count/rows.length*100).toFixed(2)}%)`;
      const bar=node('rect',{x:m.l+i*bw+gap/2,y:m.t+ph-barHeight,width:Math.max(1,bw-gap),height:barHeight,rx:mini?1:3,fill:count?color:'#e8edf5',class:'distribution-bin',tabindex:mini?-1:0,role:'img','aria-label':label,'data-count':count,'data-lower':b.lower,'data-upper':b.upper});bar.append(node('title',{},label));svg.append(bar);if(!mini&&count&&(w>=550||count===max))text(svg,m.l+(i+.5)*bw,Y(count)-8,count.toLocaleString(),{'text-anchor':'middle','font-size':11,fill:'#466184','font-weight':600});}
  }
  function bars(container,o){
    if(!o.rows.length){empty(container,o);return;}
    const rows=o.rows.slice(0,10),geneMode=o.mode==='gene',visibleWidth=Math.max(300,container.clientWidth||820),w=geneMode?Math.max(760,visibleWidth):visibleWidth,mobile=visibleWidth<550,h=geneMode?440:mobile?390:380,m={l:geneMode?128:mobile?64:78,r:26,t:42,b:geneMode?150:mobile?103:95},pw=w-m.l-m.r,ph=h-m.t-m.b;
    const svg=svgBase(container,w,h,{...o,rows},geneMode?'top-ten candidate disease score line':'top-ten candidate gene score line');container.style.overflowX=geneMode&&w>visibleWidth?'auto':'';if(geneMode){svg.style.width=w+'px';svg.style.maxWidth='none';svg.style.height=h+'px';}svg.dataset.kind='candidate-line';svg.dataset.scale=o.lineFullScale?'full':'local';
    const values=rows.map(r=>r.value),lo=Math.min(...values),hi=Math.max(...values),pad=Math.max((hi-lo)*.16,.00002),min=o.lineFullScale?0:Math.max(0,lo-pad),max=o.lineFullScale?1:Math.min(1,hi+pad);
    const X=i=>m.l+(rows.length===1?.5:i/(rows.length-1))*pw,Y=s=>m.t+(max-s)/(max-min)*ph;
    text(svg,m.l,18,o.lang==='zh'?(o.lineFullScale?'模型评分（完整刻度）':'模型评分（局部刻度）'):(o.lineFullScale?'Model score (full scale)':'Model score (local scale)'),{'font-size':12});
    for(let i=0;i<=4;i++){const value=min+(max-min)*i/4,y=Y(value);line(svg,m.l,y,w-m.r,y,{'stroke-dasharray':'3 5'});text(svg,m.l-10,y+4,value.toFixed(o.lineFullScale?2:max-min<.0001?6:max-min<.01?4:3),{'text-anchor':'end','font-size':12});}
    const path=rows.map((r,i)=>(i?'L':'M')+X(i).toFixed(2)+','+Y(r.value).toFixed(2)).join(' ');svg.append(node('path',{d:path,fill:'none',stroke:'#377cce','stroke-width':2.5,'stroke-linejoin':'round','stroke-linecap':'round',class:'candidate-score-line'}));
    rows.forEach((r,i)=>{const x=X(i),y=Y(r.value),g=node('g',{class:'leading-point',role:'button',tabindex:0,...(geneMode?{'data-disease':r.id}:{'data-gene':r.symbol}),'data-candidate':r.id||r.symbol,'data-candidate-kind':geneMode?'disease':'gene','data-rank':r.rank,'data-score':r.score,'aria-label':`${r.symbol}, rank ${r.rank}, model score ${r.score}`});g.append(node('title',{},`${r.symbol}${r.id?' · '+r.id:''} · #${r.rank} · ${r.score}`));g.append(node('circle',{cx:x,cy:y,r:14,fill:'transparent'}),node('circle',{cx:x,cy:y,r:i===0?6:5,fill:i===0?'#0a9e8e':'#fff',stroke:i===0?'#0a9e8e':'#377cce','stroke-width':2}));const show=()=>window.SlarAnnotations?.show(r,o,g);g.addEventListener('pointerenter',show);g.addEventListener('pointerleave',()=>window.SlarAnnotations?.hide());g.addEventListener('focus',show);g.addEventListener('blur',()=>window.SlarAnnotations?.hide());const select=()=>{window.SlarAnnotations?.hide(true);o.onSelectGene(r);};g.addEventListener('click',select);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});svg.append(g);
      const label=geneMode?(r.symbol.length>23?r.symbol.slice(0,21)+'…':r.symbol):r.symbol;const t=node('text',{x,y:h-m.b+22,'text-anchor':'end',fill:'#526c8e','font-size':12,'font-family':'Arial, Microsoft YaHei, sans-serif',class:'candidate-axis-label','data-candidate':r.id||r.symbol,transform:`rotate(-42 ${x} ${h-m.b+22})`},label);t.append(node('title',{},r.symbol));svg.append(t);});
    text(svg,m.l+pw/2,h-7,o.lang==='zh'?(o.mode==='gene'?'候选疾病（按评分降序） · 悬停查看疾病详情':'候选基因（按评分降序） · 悬停查看生物学信息'):(o.mode==='gene'?'Candidate diseases, ordered by score · hover for disease details':'Candidate genes, ordered by score · hover for biological context'),{'text-anchor':'middle','font-size':mobile?10:12});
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
  function render(o){window.SlarAnnotations?.hide(true);last=o;const mini=document.getElementById('mini-score-chart');if(mini)curve(mini,o,true);if(o.view==='profile'){curve(document.getElementById('score-chart'),o);bars(document.getElementById('bar-chart'),o);}if(o.view==='network')network(document.getElementById('network-chart'),o);}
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
