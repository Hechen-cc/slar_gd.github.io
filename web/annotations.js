/* Traceable biological context, independent of the model-score visualization. */
(() => {
  'use strict';
  let dataPromise,tooltip,sequence=0,hideTimer,currentAnchor;
  const TYPES={functional:['功能实验','Functional experiments'],clinical_expression:['临床表达','Clinical expression'],experimental_pathway:['功能与通路实验','Functional / pathway experiments'],genetic_association_context:['遗传关联（特定背景）','Context-specific genetic association'],clinical_molecular:['临床分子特征','Clinical molecular observations'],clinical_epigenetic:['临床表观遗传','Clinical epigenetic observations'],limited_variant_observation:['描述性变异记录','Descriptive variant observations'],genetic_association_mixed:['遗传关联研究','Genetic association studies'],genetic_association:['遗传关联','Genetic association'],method_reference_only:['技术内参用途','Technical reference-gene use'],clinical_treatment_context:['治疗反应研究','Treatment-response context'],no_eligible_direct_evidence:['未获得合格直接支持','No eligible direct support'],known_alias_excluded:['已知关联的旧记录','Old record of an already-known association']};
  const L=(lang,zh,en)=>lang==='zh'?zh:en;
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  function load(){
    if(!dataPromise)dataPromise=(async()=>{
      const read=async file=>{const r=await fetch('./data/'+file);if(!r.ok)throw new Error('Annotation HTTP '+r.status);return r.json();};
      const [gene,disease]=await Promise.allSettled([read('annotations.json'),read('disease-annotations.json')]);
      if(gene.status==='rejected'&&disease.status==='rejected')throw new Error('Annotations unavailable');
      return {...(gene.status==='fulfilled'?gene.value:{genes:{},caseEvidence:{}}),
        caseEvidenceAvailable:gene.status==='fulfilled',diseases:disease.status==='fulfilled'?disease.value.diseases:{}};
    })().catch(e=>{dataPromise=null;throw e;});
    return dataPromise;
  }
  function pair(row,o){const raw=row._source||row;return o.mode==='gene'?{gene:o.disease.id,disease:raw.disease||{id:raw.id,name:raw.symbol}}:{gene:raw.symbol,disease:o.disease};}
  function primary(row,o){const p=pair(row,o);return o.mode==='gene'?(o.candidateLabel||row.symbol||p.disease.name):p.gene;}
  function link(label,url){const a=el('a','annotation-link',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function field(box,label,value){if(!value||value==='-')return;const item=el('div','annotation-field');item.append(el('span','',label),el('strong','',value));box.append(item);}
  function evidenceBlock(container,e,p,lang,compact,available){
    const section=el('section','annotation-evidence');section.append(el('h4','',L(lang,'基因–疾病关联的文献证据','Gene–disease association evidence')));
    section.append(el('p','annotation-pair',p.gene+' · '+p.disease.name));
    if(!available){section.append(el('p','annotation-muted',L(lang,'文献核查信息暂不可用，可通过下方PubMed入口查看。','Literature review data are temporarily unavailable; use the PubMed link.')));container.append(section);return;}
    if(!e){section.append(el('p','annotation-muted',L(lang,'本站尚未核查这一基因–疾病关联的文献，可通过PubMed查看相关研究。','No pair-specific review is available here; inspect related studies in PubMed.')));container.append(section);return;}
    const status=el('span','evidence-status '+(e.directSupport?'supported':'context'),e.directSupport?L(lang,'已核查文献支持','Reviewed literature support'):L(lang,'其他证据类别','Other evidence category'));section.append(status);
    const type=TYPES[e.type];if(type)section.append(el('p','evidence-type',type[lang==='zh'?0:1]));
    if(lang==='zh'&&e.summaryZh)section.append(el('p','evidence-summary',e.summaryZh));
    if(!compact&&lang==='zh'&&e.scopeZh)section.append(el('p','annotation-muted',e.scopeZh));
    const references=el('div','evidence-references');for(const id of e.pmids.slice(0,compact?1:3))references.append(compact?el('span','','PMID '+id):link('PMID '+id,'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'));section.append(references);
    const tags=el('div','annotation-tags');if(e.malaCards)tags.append(el('span','', 'MalaCards'));if(e.elite)tags.append(el('span','',L(lang,'此疾病的Elite关联','Disease-specific Elite')));if(e.cgc){const tag=el('span','','COSMIC CGC v104');tag.title=L(lang,'癌症相关基因收录；不等同于当前癌种的独立证据。','Cancer-related gene annotation, not independent evidence for this disease.');tags.append(tag);}if(tags.children.length)section.append(tags);container.append(section);
  }
  function diseaseIntro(container,disease,lang,compact){
    const section=el('section','annotation-disease-intro');section.append(el('h4','',L(lang,'疾病简介（原文）','Disease / phenotype overview')));
    if(disease?.definition){
      const words=disease.definition.split(/\s+/),limit=compact?45:90;
      section.append(el('p','annotation-definition',words.length>limit?words.slice(0,limit).join(' ')+'…':disease.definition));
      const source=el('div','annotation-source'),label=L(lang,'来源：','Source: ')+disease.source;source.append(disease.source==='Disease Ontology'?link(label,disease.sourceUrl):el('span','',label));
      if(disease.source==='Disease Ontology')source.append(el('span','',disease.sourceId));
      section.append(source);
    }else section.append(el('p','annotation-muted',L(lang,'暂无可直接对齐的疾病简介，可通过NCBI MedGen查看该条目。','No directly matched overview is available; consult this record in NCBI MedGen.')));
    container.append(section);
  }
  function content(container,row,o,data,compact){
    container.replaceChildren();const p=pair(row,o),gene=data?.genes[p.gene],e=data?.caseEvidence[p.disease.id+'|'+p.gene],lang=o.lang;
    const diseaseMode=o.mode==='gene';container.dataset.candidateKind=diseaseMode?'disease':'gene';container.dataset.candidateId=diseaseMode?p.disease.id:p.gene;
    if(compact){const heading=el('div','annotation-title'+(diseaseMode?' is-disease':''));heading.append(el('strong','',primary(row,o)),el('span','',diseaseMode?L(lang,'查询基因：','Query gene: ')+p.gene:p.disease.name));container.append(heading);}
    else container.append(el('p','annotation-query',diseaseMode?L(lang,'查询基因：','Query gene: ')+p.gene:L(lang,'查询疾病：','Query disease: ')+p.disease.name));
    if(diseaseMode){
      const aliases=[...new Set(p.disease.aliases||[])].filter(a=>a.toLowerCase()!==p.disease.name.toLowerCase()&&a!==p.disease.id);
      if(p.disease.ontologyName&&p.disease.ontologyName.toLowerCase()!==p.disease.name.toLowerCase())container.append(el('p','annotation-muted',L(lang,'对应本体名称：','Ontology name: ')+p.disease.ontologyName));
      if(aliases.length)container.append(el('p','annotation-disease-aliases',L(lang,'目录别名：','Catalog aliases: ')+aliases.slice(0,3).join('; ')));
    }else if(gene){container.append(el('p','annotation-name',gene.name));if(gene.type&&gene.type!=='-')container.append(el('span','annotation-gene-type',({'protein-coding':['蛋白编码基因','Protein-coding gene'],ncRNA:['非编码RNA','Non-coding RNA'],pseudo:['假基因','Pseudogene']}[gene.type]||[gene.type,gene.type])[lang==='zh'?0:1]));if(gene.officialSymbol!==p.gene)container.append(el('p','annotation-muted',L(lang,'当前官方符号：','Current official symbol: ')+gene.officialSymbol));}
    const stats=el('div','annotation-grid');
    if(compact){field(stats,L(lang,'模型评分','Model score'),Number(row.score).toFixed(6));field(stats,diseaseMode?L(lang,'候选疾病排名','Candidate disease rank'):L(lang,'候选基因排名','Candidate gene rank'),'#'+row.rank);}
    if(diseaseMode){field(stats,L(lang,'疾病CUI','Disease CUI'),p.disease.id);if(compact)field(stats,L(lang,'该疾病内的基因原名次','Original gene rank in this disease'),(row.diseaseRank||(row._source||{}).diseaseRank)?'#'+(row.diseaseRank||row._source.diseaseRank):null);}
    else if(gene){field(stats,'NCBI Gene ID',gene.geneId);field(stats,L(lang,'染色体位置','Chromosomal location'),gene.location&&gene.location!=='-'?gene.location:gene.chromosome);}
    if(stats.children.length)container.append(stats);
    if(diseaseMode)diseaseIntro(container,data?.diseases[p.disease.id],lang,compact);
    else if(gene?.function){const section=el('section','annotation-function');section.append(el('h4','',L(lang,'NCBI功能简介（原文）','NCBI function summary')),el('p','',gene.function));container.append(section);}
    else if(!diseaseMode&&!gene)container.append(el('p','annotation-muted',data?.caseEvidenceAvailable?L(lang,'暂无唯一匹配的NCBI身份注释；保留原始预测符号。','No unique NCBI identity annotation is available; the original model symbol is retained.'):L(lang,'NCBI身份注释暂不可用，可通过下方来源链接查看。','NCBI identity annotations are temporarily unavailable; use the source links.')));
    evidenceBlock(container,e,p,lang,compact,Boolean(data?.caseEvidenceAvailable));
    if(compact)container.append(el('small','annotation-muted',L(lang,'点击数据点，将详情保留在侧栏。','Select the point to keep these details in the side panel.')));
    return diseaseMode?'https://www.ncbi.nlm.nih.gov/medgen/?term='+encodeURIComponent(p.disease.id):gene?.sourceUrl;
  }
  function ensureTooltip(){if(!tooltip){tooltip=el('div','candidate-tooltip');tooltip.id='candidate-tooltip';tooltip.hidden=true;tooltip.setAttribute('role','tooltip');document.body.append(tooltip);tooltip.onpointerenter=()=>clearTimeout(hideTimer);tooltip.onpointerleave=()=>hide();}return tooltip;}
  function position(anchor){const box=ensureTooltip(),rect=anchor.getBoundingClientRect(),w=Math.min(370,innerWidth-24);box.style.width=w+'px';const h=box.offsetHeight;box.style.left=Math.min(innerWidth-w-12,Math.max(12,rect.left+rect.width/2-w/2))+'px';box.style.top=Math.max(12,rect.top>h+20?rect.top-h-12:Math.min(rect.bottom+12,innerHeight-h-12))+'px';}
  async function show(row,o,anchor){clearTimeout(hideTimer);currentAnchor=anchor;const token=++sequence,box=ensureTooltip();box.hidden=false;box.replaceChildren(el('strong','',primary(row,o)),el('p','annotation-muted',L(o.lang,'正在读取来源注释…','Loading source annotations…')));anchor.setAttribute('aria-describedby','candidate-tooltip');position(anchor);try{const data=await load();if(token!==sequence||box.hidden)return;content(box,row,o,data,true);position(anchor);}catch{if(token===sequence){if(o.mode==='gene')content(box,row,o,null,true);else box.replaceChildren(el('strong','',primary(row,o)),el('p','annotation-muted',L(o.lang,'注释暂不可用，可点击数据点查看候选详情。','Annotations are temporarily unavailable. Select the point for candidate details.')));position(anchor);}}}
  function hide(immediate=false){clearTimeout(hideTimer);const close=()=>{sequence++;currentAnchor=null;if(tooltip)tooltip.hidden=true;};if(immediate)close();else hideTimer=setTimeout(close,140);}
  async function detail(container,row,o){const key=JSON.stringify([o.mode,o.disease.id,row.id||row.symbol,o.lang]);container.dataset.key=key;container.replaceChildren(el('p','annotation-muted',L(o.lang,'正在读取来源注释…','Loading source annotations…')));try{const data=await load();if(container.dataset.key===key)return content(container,row,o,data,false);}catch{if(container.dataset.key===key)return content(container,row,o,null,false);}}
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide(true);});window.addEventListener('scroll',()=>{if(!currentAnchor||!tooltip||tooltip.hidden)return;const r=currentAnchor.getBoundingClientRect();if(!currentAnchor.isConnected||r.bottom<0||r.top>innerHeight)hide(true);else position(currentAnchor);},true);
  window.SlarAnnotations={load,show,hide,detail};
})();
