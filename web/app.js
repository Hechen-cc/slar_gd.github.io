(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const I18N = {
    en: {
      skip:'Skip to results',brandSub:'GENE–DISEASE EXPLORER',explore:'Explore',methodData:'Method & data',eyebrow:'STRUCTURE MEETS LITERATURE',heroFirst:'From a disease.',heroSecond:'To candidate genes.',heroText:'Explore gene rankings that bring association structure and literature evidence together. Find your disease, inspect its candidates, and take the results into your next study.',diseases:'Diseases',genes:'Genes in the catalog',perDisease:'Candidates per disease',searchLabel:'Disease name or CUI',searchPlaceholder:'Search a disease name or CUI, e.g. lung cancer',search:'Search',tryExample:'Try an example',lung:'Lung cancer',gastric:'Gastric cancer',liver:'Liver cancer',rankedCandidates:'RANKED CANDIDATES',loading:'Loading rankings…',share:'Share query',show:'Show',filterGene:'Filter by gene',tableCaption:'Candidate genes in their original model ranking',rank:'Rank',geneSymbol:'Gene symbol',modelScore:'Model score',resources:'Resources',noGene:'No matching genes in this view.',noGeneHelp:'Try another symbol or search the full Top-100 list.',showAll:'Show Top 100',fullModel:'Full SLAR_GD model',takeResults:'Take the results with you.',downloadText:'Download the current list with ranks, gene symbols, and model scores.',download:'Download CSV',behindRanking:'BEHIND THE RANKING',complementary:'Complementary evidence. One ranking.',structure:'Association structure',structureText:'Shared neighborhoods, latent patterns, and local paths.',literature:'Literature representations',literatureText:'Pairwise relationship content and vector coverage.',attributes:'Statement attributes',attributesText:'Source statistics, statement density, and wording.',learnMethod:'About the method and data',diseaseRecord:'Disease record',footerText:'A research resource for gene–disease associations.',aboutMethod:'A joint view of structure and literature',aboutMethodText:'SLAR_GD combines bidirectional neighborhood propagation, rank-256 matrix completion, and degree-weighted three-step paths with pairwise literature representations and explicit statement attributes. A histogram-based gradient boosting model produces a score for each candidate gene–disease pair.',aboutData:'What you can query',aboutDataText:"This resource displays precomputed Top-100 rankings from the full model for 13,074 diseases in the study's 8,947-gene catalog. Benchmark-known associations were excluded for each disease before ranking. The results reproduce the frozen final-model export.",aboutScores:'Reading model scores',aboutScoresText:'Scores determine candidate order within the selected disease. They are ranking scores, not calibrated probabilities of disease causation. Gene and PubMed links open external searches; a link alone does not establish supporting evidence.',aboutNames:'Names, identifiers, and case labels',aboutNamesText:'CUI is the lookup identifier. Names and aliases come from the local Disease Ontology snapshot and existing name mappings; all records can be searched by CUI. The lung, gastric, and liver case labels follow the manuscript. The mapped ontology name is retained in query details. In the liver case, FPEVF keeps its original rank and is marked as an old record replaced by DEPDC5, which was already known in the baseline.',aboutUse:'A starting point for further research',aboutUseText:'Select a disease, inspect the Top-20/50/100 candidates, filter the list by gene symbol, and export the visible rows. CSV scores retain the precision of the original export. Existing ranks are preserved when filtering.',noDisease:'No matching diseases. Try a name, alias, or exact CUI.',noDiseaseSubmit:'No matching disease was found. Please select a suggestion or enter an exact CUI.',catalogError:'The disease catalog could not be loaded. Please reload this page.',rankingError:'The ranking could not be loaded. Please retry.',retry:'Retry',copied:'Query link copied.',cuiCopied:'Disease CUI copied.',copyFail:'Copy is unavailable. You can copy the query from your browser address bar.',downloadDone:'CSV downloaded.',caseDescription:'Manuscript case · known benchmark associations excluded',queryDescription:'Full-model candidate ranking · known benchmark associations excluded',ontology:'Mapped ontology name: ',identityNote:'FPEVF → DEPDC5 alias record',identityDetails:'Original rank retained. The discontinued FPEVF record was replaced by DEPDC5, already present in the baseline known associations.',rows:(n,k)=>`${n} of ${k} exported candidates`,downloadRows:n=>`${n} rows · original export scores`,searchHint:'English names, available aliases, or CUI',scoreTip:'Ranking score within this disease; higher scores rank earlier.',copyCui:'Copy disease CUI',close:'Close',filterLabel:'Filter Top-100 candidates by gene symbol',geneLink:g=>`Search ${g} in NCBI Gene`,pubmedLink:g=>`Search PubMed for ${g} and this disease`
    },
    zh: {
      skip:'跳转到查询结果',brandSub:'基因–疾病关联查询',explore:'结果查询',methodData:'方法与数据',eyebrow:'关联结构与文献证据',heroFirst:'从一个疾病出发。',heroSecond:'找到候选基因。',heroText:'联合利用关联结构与文献证据，探索疾病的候选基因排名。查询你关注的疾病，查看候选名单，并下载结果用于后续研究。',diseases:'可查询疾病',genes:'基因目录',perDisease:'每个疾病的候选排名',searchLabel:'疾病名称或CUI',searchPlaceholder:'输入疾病名称或CUI，例如：肺癌、lung cancer',search:'查询',tryExample:'试试论文案例',lung:'肺癌',gastric:'胃癌',liver:'肝癌',rankedCandidates:'候选基因排名',loading:'正在加载排名…',share:'分享查询',show:'显示',filterGene:'按基因筛选',tableCaption:'按原始模型名次展示候选基因',rank:'排名',geneSymbol:'基因符号',modelScore:'模型评分',resources:'相关资源',noGene:'当前列表中没有匹配的基因。',noGeneHelp:'请尝试其他符号，或在完整Top-100列表中查找。',showAll:'显示Top 100',fullModel:'SLAR_GD 完整模型',takeResults:'将结果用于下一步研究。',downloadText:'下载当前候选列表，包含排名、基因符号与模型评分。',download:'下载CSV',behindRanking:'排名所依据的信息',complementary:'互补证据，联合评分。',structure:'关联结构',structureText:'共享邻域、潜在关联模式与局部路径。',literature:'文献表征',literatureText:'成对关系内容及文献向量覆盖标记。',attributes:'显式陈述属性',attributesText:'来源统计、陈述密度与措辞组成。',learnMethod:'了解方法与数据',diseaseRecord:'疾病记录',footerText:'基因–疾病关联预测研究资源。',aboutMethod:'共同利用结构与文献信息',aboutMethodText:'SLAR_GD将双向邻域传播、秩256矩阵补全和度加权三步路径，与成对文献表征及显式陈述属性相结合。直方图梯度提升模型为每个候选基因–疾病对生成评分。',aboutData:'可查询的结果',aboutDataText:'平台提供完整模型预先计算的Top-100排名，覆盖研究基因目录中的8,947个基因和13,074个疾病。每个疾病在排序前均排除基准已知关联，网页结果对应已冻结的最终模型导出。',aboutScores:'如何理解模型评分',aboutScoresText:'模型评分用于确定同一疾病的候选基因顺序，不是经校准的致病概率。基因和PubMed链接用于外部检索，链接本身不代表已获得支持证据。',aboutNames:'名称、标识与案例标签',aboutNamesText:'查询以原始CUI为标识。名称与别名来自本地疾病本体及已有名称映射；所有记录均可按CUI查询。肺癌、胃癌与肝癌的案例显示名称沿用论文标签，对应本体名称保留在查询详情中。肝癌列表中的FPEVF保留原始名次，并注明其旧记录已由DEPDC5替代，后者已存在于基准已知关联中。',aboutUse:'为后续研究选择候选',aboutUseText:'选择疾病，查看Top-20、Top-50或Top-100，按基因符号筛选，并下载当前显示的结果。CSV保留原始导出的评分精度，筛选不会改变已有名次。',noDisease:'未找到匹配疾病，请尝试名称、别名或完整CUI。',noDiseaseSubmit:'未找到匹配疾病，请从建议列表选择或输入完整CUI。',catalogError:'疾病目录加载失败，请重新加载页面。',rankingError:'排名数据加载失败，请重试。',retry:'重试',copied:'已复制查询链接。',cuiCopied:'已复制疾病CUI。',copyFail:'当前环境无法自动复制，可从浏览器地址栏复制查询链接。',downloadDone:'CSV已下载。',caseDescription:'论文案例 · 已排除基准已知关联',queryDescription:'完整模型候选排名 · 已排除基准已知关联',ontology:'对应本体名称：',identityNote:'FPEVF → DEPDC5 旧记录',identityDetails:'保留原始名次。FPEVF停用记录已由DEPDC5替代，后者已存在于基准已知关联中。',rows:(n,k)=>`显示 ${n} / ${k} 个已导出候选`,downloadRows:n=>`${n} 条结果 · 原始导出评分`,searchHint:'支持英文名、已有别名或CUI',scoreTip:'用于当前疾病的候选排序，评分越高排名越靠前。',copyCui:'复制疾病CUI',close:'关闭',filterLabel:'按基因符号筛选Top-100候选',geneLink:g=>`在NCBI Gene中检索${g}`,pubmedLink:g=>`在PubMed中检索${g}及当前疾病`
    }
  };

  Object.assign(I18N.en,{
    heroFirst:'Explore candidate genes.',heroSecond:'See the associations.',heroText:'Query, visualize, and download disease-specific rankings from SLAR_GD.',rankingRecords:'Candidate ranking records',browseCatalog:'Browse disease catalog',inCurrentView:'Candidates in view',originalRanks:'Original ranks preserved',highestScore:'Highest model score',withinDisease:'Within the selected disease',scoreRange:'Displayed score range',viewTable:'Rankings',viewProfile:'Score profile',viewNetwork:'Association map',moreFilters:'Score filter',minimumScore:'Minimum model score',clearFilter:'Clear filter',filterScope:'Applied within the selected Top-K.',scoreLandscape:'SCORE LANDSCAPE',rankedScores:'Scores across candidate ranks',fitRange:'Fit score range',scoreChartCaption:'Actual model scores are shown on the vertical axis. Select a point to inspect its gene.',leadingCandidates:'LEADING CANDIDATES',topTenScores:'Top-10 candidate scores',associationView:'PREDICTED ASSOCIATIONS',diseaseGeneMap:'Disease–candidate map',resetView:'Reset',selectedDisease:'Selected disease',networkCaption:'Links show the selected disease and up to 20 candidate genes (10 on small screens). Drag nodes, zoom, or select a gene for details.',selectedCandidate:'SELECTED CANDIDATE',inspectRanking:'Inspect in ranking',querySnapshot:'QUERY SNAPSHOT',scoreAtGlance:'Scores at a glance',snapshotCaption:'Ordered model scores for the current view.',openProfile:'Explore score profile',structureShort:'Structure',literatureShort:'Literature',attributeShort:'Attributes',diseaseCatalog:'DISEASE CATALOG',previous:'Previous',next:'Next',invalidScore:'Please enter a minimum score between 0 and 1.',imageError:'Select a disease with matching candidates before exporting an image.',takeResults:'Ready for your next study.',downloadText:'Download ranks, gene symbols, and original model scores.'
  });
  Object.assign(I18N.zh,{
    heroFirst:'探索候选基因。',heroSecond:'看见关联，开启研究。',heroText:'查询、可视化与下载SLAR_GD给出的疾病候选基因排名。',rankingRecords:'候选排名记录',browseCatalog:'浏览疾病目录',inCurrentView:'当前候选数',originalRanks:'保留原始模型名次',highestScore:'最高模型评分',withinDisease:'当前疾病内的候选评分',scoreRange:'当前评分范围',viewTable:'候选排名',viewProfile:'评分分布',viewNetwork:'关联网络',moreFilters:'评分筛选',minimumScore:'最低模型评分',clearFilter:'清除筛选',filterScope:'筛选作用于所选Top-K范围。',scoreLandscape:'候选评分概览',rankedScores:'不同排名候选的模型评分',fitRange:'适配评分范围',scoreChartCaption:'纵轴显示实际模型评分，选择数据点可查看基因详情。',leadingCandidates:'高排名候选',topTenScores:'前10个候选的模型评分',associationView:'模型预测关联',diseaseGeneMap:'疾病–候选基因网络',resetView:'重置',selectedDisease:'当前疾病',networkCaption:'连边表示当前疾病与最多20个候选基因的预测关系（小屏显示前10个）。可拖动节点、缩放或选择基因查看详情。',selectedCandidate:'当前选择的候选',inspectRanking:'在排名中查看',querySnapshot:'当前查询概览',scoreAtGlance:'一览候选评分',snapshotCaption:'当前列表按原始排名排列的模型评分。',openProfile:'查看完整评分分布',structureShort:'结构',literatureShort:'文献',attributeShort:'属性',diseaseCatalog:'疾病目录',previous:'上一页',next:'下一页',invalidScore:'请输入0到1之间的最低评分。',imageError:'请先查询疾病并保留匹配候选，再导出图像。',takeResults:'将结果用于下一步研究。',downloadText:'下载候选排名、基因符号和原始模型评分。'
  });

  Object.assign(I18N.en, {
    show:'Rows per page',moreFilters:'Advanced search',advancedEyebrow:'SEARCH ALL RESULTS',clearFilter:'Reset filters',bandExplanation:'High, medium, and low are adjustable model-score groups, not validated biological association strengths.',bandAll:'All candidates',bandHigh:'High',bandMedium:'Medium',bandLow:'Low',allScores:'Full score range',scoreBand:'Score group',adjustThresholds:'Adjust thresholds and ranges',highCut:'High group starts at',lowCut:'Medium group starts at',maximumScore:'Maximum model score',fromRank:'From original rank',toRank:'To original rank',pageNumber:'Page',filterScope:'Searches the complete candidate list. Counts reflect all other active filters; original ranks and scores are preserved.',invalidFilters:'Use 0 ≤ lower threshold < upper threshold ≤ 1; score and rank ranges must be valid.',download:'Download filtered CSV',downloadFull:'Download full disease CSV',downloadRaw:'Original score file (.slar)',dataEyebrow:'OPEN RESULT FILES',dataLibrary:'The complete result dataset.',dataLibraryText:'All 116,842,258 candidate results are available for download. Export a complete disease ranking as CSV or use the reader for the entire collection.',resultIndex:'Result file index',geneCatalog:'Gene & disease catalog',downloadReader:'Download Python reader',dataGuide:'Data format & bulk download guide',noGeneHelp:'Try another symbol, score group, or range. Search covers every candidate, including ranks beyond 100.',showAll:'Reset all filters',inCurrentView:'Matching candidates',scoreRange:'Matching score range',downloadText:'Export every matching candidate, or the complete disease ranking. Downloads include all pages.',downloadRows:n=>`${n.toLocaleString()} matching rows · all pages`,rows:(start,end,n,total)=>`${start.toLocaleString()}–${end.toLocaleString()} of ${n.toLocaleString()} matches · ${total.toLocaleString()} total`,topTenScores:'Leading matching candidates',networkCaption:'Links show the selected disease and up to 20 leading matching genes (10 on small screens). Colors follow the score groups above. Node numbers are original ranks.',snapshotCaption:'Model scores across the complete matching list.',aboutDataText:'This resource provides the complete frozen full-model rankings: 116,842,258 candidate pairs across 13,074 diseases and an 8,947-gene catalog. Benchmark-known associations were excluded before ranking. Required results are loaded on demand.',aboutUseText:'Search every candidate, filter by gene, score group, score range or original rank, and browse pages of 20, 50 or 100 rows. CSV downloads include all matching pages. Full disease CSV and original result files are available. High/medium/low bands are adjustable score filters; default boundaries are 0.7 and 0.3.'
  });
  Object.assign(I18N.zh, {
    show:'每页条数',moreFilters:'高级搜索',advancedEyebrow:'搜索完整结果',clearFilter:'重置筛选',bandExplanation:'高、中、低关联按模型评分分组，阈值可调整，不代表已验证的生物学关联强度。',bandAll:'全部候选',bandHigh:'高关联',bandMedium:'中关联',bandLow:'低关联',allScores:'完整评分范围',scoreBand:'评分分组',adjustThresholds:'调整分组阈值与搜索范围',highCut:'高关联起始评分',lowCut:'中关联起始评分',maximumScore:'最高模型评分',fromRank:'原始排名起点',toRank:'原始排名终点',pageNumber:'页码',filterScope:'搜索完整候选列表。分组数量随其他筛选条件更新，保留原始评分和名次。',invalidFilters:'请满足0 ≤ 下阈值 < 上阈值 ≤ 1，并检查评分及排名范围。',download:'下载筛选结果 CSV',downloadFull:'下载该疾病完整 CSV',downloadRaw:'下载原始评分文件（.slar）',dataEyebrow:'开放结果文件',dataLibrary:'完整结果数据集。',dataLibraryText:'全部116,842,258条候选结果均可下载。可按疾病导出完整CSV，也可使用读取脚本批量获取全部结果。',resultIndex:'结果文件索引',geneCatalog:'基因与疾病目录',downloadReader:'下载Python读取脚本',dataGuide:'数据格式与批量下载说明',noGeneHelp:'请调整基因符号、评分分组或搜索范围。搜索涵盖排名100之后的全部候选。',showAll:'重置全部筛选',inCurrentView:'匹配候选数',scoreRange:'匹配候选评分范围',downloadText:'导出全部匹配候选，或该疾病的完整排名。下载包含所有分页。',downloadRows:n=>`${n.toLocaleString()}条匹配结果 · 包含所有分页`,rows:(start,end,n,total)=>`第${start.toLocaleString()}–${end.toLocaleString()}条 / 匹配${n.toLocaleString()}条 · 共${total.toLocaleString()}条`,topTenScores:'匹配结果中的前10个候选',networkCaption:'连边表示当前疾病与最多20个高排名匹配候选的预测关系（小屏显示10个）。颜色对应上方评分分组，节点数字为原始排名。',snapshotCaption:'全部匹配候选按原始名次排列的模型评分。',aboutDataText:'提供完整模型保存的全部候选排名：13,074种疾病、8,947个基因目录，共116,842,258条候选记录。各疾病的基准已知关联在排名前排除，查询时按需加载对应结果。',aboutUseText:'可按基因符号、评分分组、评分范围和原始排名搜索全部候选，每页显示20、50或100条。CSV包含所有分页的匹配项，同时提供疾病完整CSV及原始结果文件。高、中、低分组是可调整的评分筛选，默认边界为0.7和0.3。'
  });
  Object.assign(I18N.en,{resultIndex:'Result file index (JSON)',geneCatalog:'Gene & disease catalog (JSON)',downloadReader:'Read and export results (Python)',dataGuide:'Data and download guide (TXT)'});
  Object.assign(I18N.zh,{resultIndex:'结果文件索引（JSON）',geneCatalog:'基因与疾病目录（JSON）',downloadReader:'读取与导出脚本（Python）',dataGuide:'数据格式与下载说明（TXT）'});
  const initial = new URLSearchParams(location.search);
  const state = {lang:initial.get('lang') === 'zh' ? 'zh' : 'en',limit:[20,50,100].includes(Number(initial.get('top'))) ? Number(initial.get('top')) : 20,catalog:null,byId:new Map(),current:null,rows:[],filtered:[],bucketCache:new Map(),matches:[],active:-1,request:0,loading:false,view:['table','profile','network'].includes(initial.get('view'))?initial.get('view'):'table',minScore:initial.has('min')&&Number.isFinite(Number(initial.get('min')))&&Number(initial.get('min'))>=0&&Number(initial.get('min'))<=1?Number(initial.get('min')):null,focusRange:true,selected:null,catalogPage:0};
  Object.assign(state,{page:1,maxScore:null,rankFrom:null,rankTo:null,band:'all',lowCut:.3,highCut:.7,blockCache:new Map(),currentRaw:null});
  function readFilters(params){
    const score=(key)=>{const raw=params.get(key),v=Number(raw);return raw!==null&&raw!==''&&Number.isFinite(v)&&v>=0&&v<=1?v:null;};
    const rank=key=>{const raw=params.get(key),v=Number(raw);return raw&&Number.isSafeInteger(v)&&v>=1?v:null;};
    state.minScore=score('min');state.maxScore=score('max');
    if(state.minScore!==null&&state.maxScore!==null&&state.minScore>state.maxScore){state.minScore=null;state.maxScore=null;}
    state.rankFrom=rank('rankFrom');state.rankTo=rank('rankTo');
    if(state.rankFrom!==null&&state.rankTo!==null&&state.rankFrom>state.rankTo){state.rankFrom=null;state.rankTo=null;}
    state.lowCut=score('lowCut')??.3;state.highCut=score('highCut')??.7;
    if(state.lowCut>=state.highCut){state.lowCut=.3;state.highCut=.7;}
    state.band=['high','medium','low'].includes(params.get('band'))?params.get('band'):'all';state.page=rank('page')||1;
  }
  function fillFilterInputs(){for(const [id,key] of [['min-score','minScore'],['max-score','maxScore'],['rank-from','rankFrom'],['rank-to','rankTo'],['low-cut','lowCut'],['high-cut','highCut']])$(id).value=state[key]??'';}
  function bandOf(row){return row.value>=state.highCut?'high':row.value>=state.lowCut?'medium':'low';}
  function resetFilters(){state.minScore=null;state.maxScore=null;state.rankFrom=null;state.rankTo=null;state.band='all';state.lowCut=.3;state.highCut=.7;state.page=1;$('gene-filter').value='';fillFilterInputs();$('advanced-error').textContent='';document.querySelectorAll('.advanced-inputs input').forEach(el=>el.removeAttribute('aria-invalid'));}
  readFilters(initial);
  let toastTimer;
  const t = key => I18N[state.lang][key];
  const normalized = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim();
  const displayName = d => state.lang === 'zh' && d.case ? ({C0007120:'肺癌',C0038356:'胃癌',C2239176:'肝癌'}[d.id] || d.name) : d.name;
  function toast(message) { clearTimeout(toastTimer); $('toast').textContent=message; $('toast').hidden=false; toastTimer=setTimeout(()=>{$('toast').hidden=true;},3200); }
  function translate() {
    document.documentElement.lang=state.lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(el=>{const value=t(el.dataset.i18n);if(typeof value === 'string')el.textContent=value;});
    document.querySelectorAll('[data-placeholder]').forEach(el=>el.placeholder=t(el.dataset.placeholder));
    $('language-button').textContent=state.lang === 'zh' ? 'EN' : '中文';
    $('language-button').setAttribute('aria-label',state.lang === 'zh' ? 'Switch to English' : '切换为中文');
    $('copy-cui').title=t('copyCui'); $('close-dialog').setAttribute('aria-label',t('close'));
    $('gene-filter').setAttribute('aria-label',t('filterLabel')); $('score-help').setAttribute('aria-label',t('aboutScores'));
    document.querySelectorAll('[data-limit]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.limit)===state.limit)));
    refreshViewUi();
    if(state.current){renderHeading();renderRows();}
    if($('catalog-dialog').open)renderCatalog();
  }
  function syncUrl(push=false){
    if(!state.current)return;
    const url=new URL(location.href);url.search='';url.searchParams.set('disease',state.current.id);url.searchParams.set('top',String(state.limit));
    if(state.lang==='zh')url.searchParams.set('lang','zh');
    if(state.view!=='table')url.searchParams.set('view',state.view);
    if(state.minScore!==null)url.searchParams.set('min',String(state.minScore));
    if(state.maxScore!==null)url.searchParams.set('max',String(state.maxScore));
    if(state.rankFrom!==null)url.searchParams.set('rankFrom',String(state.rankFrom));
    if(state.rankTo!==null)url.searchParams.set('rankTo',String(state.rankTo));
    if(state.band!=='all')url.searchParams.set('band',state.band);
    if(state.lowCut!==.3)url.searchParams.set('lowCut',String(state.lowCut));
    if(state.highCut!==.7)url.searchParams.set('highCut',String(state.highCut));
    if(state.page>1)url.searchParams.set('page',String(state.page));
    if($('gene-filter').value.trim())url.searchParams.set('gene',$('gene-filter').value.trim());
    if(url.href!==location.href)history[push?'pushState':'replaceState']({},'',url);
  }
  function hideSuggestions(){ $('search-options').hidden=true;$('disease-search').setAttribute('aria-expanded','false');$('disease-search').removeAttribute('aria-activedescendant');state.active=-1; }
  function findMatches(query){
    const q=normalized(query);if(!q || !state.catalog)return [];
    return state.catalog.diseases.map(d=>({d,score:d.id.toLowerCase()===q ? 0 : d._name===q ? 1 : d._aliases.includes(q) ? 2 : d._name.startsWith(q) ? 3 : d._search.includes(q) ? 4 : 99})).filter(x=>x.score<99).sort((a,b)=>a.score-b.score || a.d.name.localeCompare(b.d.name)).slice(0,8).map(x=>x.d);
  }
  function showSuggestions(){
    const input=$('disease-search');const query=input.value.trim();
    if(!query){hideSuggestions();return;}
    state.matches=findMatches(query);state.active=-1;
    const list=$('search-options');list.replaceChildren();
    if(!state.matches.length){const p=document.createElement('div');p.className='search-no-match';p.textContent=t('noDisease');list.append(p);}
    for(const [i,d] of state.matches.entries()){
      const option=document.createElement('div');option.className='search-option';option.id=`disease-option-${i}`;option.setAttribute('role','option');option.setAttribute('aria-selected','false');
      const label=document.createElement('div');const name=document.createElement('strong');name.textContent=displayName(d);label.append(name);
      const matchedAlias=d.aliases.find(a=>normalized(a).includes(normalized(query)) && normalized(a)!==d._name);
      if(matchedAlias){const alias=document.createElement('small');alias.textContent=matchedAlias;label.append(alias);}
      const code=document.createElement('code');code.textContent=d.id;option.append(label,code);
      option.addEventListener('mousedown',e=>e.preventDefault());option.addEventListener('click',()=>{hideSuggestions();state.page=1;selectDisease(d.id,true);});list.append(option);
    }
    list.hidden=false;input.setAttribute('aria-expanded','true');
  }
  function moveActive(direction){
    if($('search-options').hidden)showSuggestions();if(!state.matches.length)return;
    state.active=state.active<0 ? (direction>0?0:state.matches.length-1) : (state.active+direction+state.matches.length)%state.matches.length;
    document.querySelectorAll('.search-option').forEach((el,i)=>el.setAttribute('aria-selected',String(i===state.active)));
    const el=$(`disease-option-${state.active}`);$('disease-search').setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'});
  }
  function renderHeading(){
    const d=state.current;$('result-title').textContent=displayName(d);$('copy-cui').hidden=false;$('copy-cui').textContent=d.id;
    $('result-description').textContent=t(d.case?'caseDescription':'queryDescription');
    $('medgen-link').href=`https://www.ncbi.nlm.nih.gov/medgen/?term=${encodeURIComponent(d.id)}`;
    $('name-detail').textContent=d.ontologyName ? t('ontology')+d.ontologyName : t('searchHint');
    document.title=`${displayName(d)} · SLAR_GD`;
  }
  function createResourceLink(text,href,label){const a=document.createElement('a');a.className='resource-link';a.textContent=text;a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label);return a;}
  function renderRows(){
    if(!state.current || state.loading)return;
    const query=$('gene-filter').value.trim().toUpperCase();
    const base=state.rows.filter(r=>r.symbol.toUpperCase().includes(query)&&(state.minScore===null||r.value>=state.minScore)&&(state.maxScore===null||r.value<=state.maxScore)&&(state.rankFrom===null||r.rank>=state.rankFrom)&&(state.rankTo===null||r.rank<=state.rankTo));
    const counts={all:base.length,high:0,medium:0,low:0};for(const r of base)counts[bandOf(r)]++;
    for(const [key,n] of Object.entries(counts))$('band-count-'+key).textContent=n.toLocaleString();
    $('band-rule-high').textContent=`≥ ${state.highCut}`;$('band-rule-medium').textContent=`${state.lowCut} ≤ score < ${state.highCut}`;$('band-rule-low').textContent=`< ${state.lowCut}`;
    document.querySelectorAll('[data-band]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.band===state.band)));
    state.filtered=state.band==='all'?base:base.filter(r=>bandOf(r)===state.band);
    const pages=Math.max(1,Math.ceil(state.filtered.length/state.limit));state.page=Math.min(pages,Math.max(1,state.page));
    const start=(state.page-1)*state.limit, pageRows=state.filtered.slice(start,start+state.limit);
    const tbody=$('ranking-body');const fragment=document.createDocumentFragment();
    for(const row of pageRows){
      const tr=document.createElement('tr');tr.dataset.rank=String(row.rank);tr.dataset.gene=row.symbol;tr.dataset.score=row.score;
      const rank=document.createElement('td');const rankNumber=document.createElement('span');rankNumber.className='rank-number'+(row.rank<=3?' rank-leading':'');rankNumber.textContent=String(row.rank);rank.append(rankNumber);
      const gene=document.createElement('td');const symbol=document.createElement('a');symbol.className='gene-name';symbol.textContent=row.symbol;symbol.href=`https://www.ncbi.nlm.nih.gov/gene/?term=${encodeURIComponent(row.symbol+'[Gene Name] AND Homo sapiens[Organism]')}`;symbol.target='_blank';symbol.rel='noopener noreferrer';symbol.setAttribute('aria-label',t('geneLink')(row.symbol));gene.append(symbol);
      if(state.current.id==='C2239176' && row.symbol==='FPEVF'){const note=document.createElement('span');note.className='gene-note';note.textContent=t('identityNote');note.title=t('identityDetails');gene.append(note);}
      const score=document.createElement('td');const wrap=document.createElement('div');wrap.className='score-wrap';const value=document.createElement('span');value.className='score-value';value.textContent=Number(row.score).toFixed(6);value.title=row.score+' · '+t('scoreTip');const track=document.createElement('span');track.className='score-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');fill.style.width=(Number(row.score)*100)+'%';track.append(fill);wrap.append(value,track);score.append(wrap);
      const resources=document.createElement('td');const links=document.createElement('div');links.className='row-resources';
      links.append(createResourceLink('Gene',symbol.href,t('geneLink')(row.symbol)),createResourceLink('PubMed',`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(row.symbol+' AND '+state.current.name)}`,t('pubmedLink')(row.symbol)));resources.append(links);
      const band=document.createElement('td');const badge=document.createElement('span');badge.className='score-band '+bandOf(row);badge.textContent=t('band'+({high:'High',medium:'Medium',low:'Low'}[bandOf(row)]));band.append(badge);
      tr.append(rank,gene,score,band,resources);fragment.append(tr);
    }
    tbody.replaceChildren(fragment);$('table-message').hidden=true;$('empty-state').hidden=state.filtered.length>0;
    $('row-count').textContent=t('rows')(state.filtered.length?start+1:0,Math.min(start+state.limit,state.filtered.length),state.filtered.length,state.rows.length);$('page-number').value=state.page;$('page-number').max=pages;$('page-total').textContent='/ '+pages;$('results-prev').disabled=state.page===1;$('results-next').disabled=state.page>=pages;$('download-count').textContent=t('downloadRows')(state.filtered.length);
    $('download-button').disabled=!state.filtered.length;$('download-full').disabled=false;$('download-raw').hidden=false;$('download-raw').href='./data/'+state.current.fullFile;$('share-button').disabled=false;
    updateSummary();updateSelection();renderVisuals();
    document.querySelectorAll('[data-limit]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.limit)===state.limit)));
  }
  async function selectDisease(id,push=false){
    const d=state.byId.get(String(id).toUpperCase());
    if(!d){$('search-feedback').textContent=t('noDiseaseSubmit');return;}
    const request=++state.request;state.loading=true;state.current=null;state.rows=[];state.filtered=[];state.selected=null;$('selection-panel').hidden=true;['score-chart','bar-chart','network-chart','mini-score-chart'].forEach(id=>$(id).replaceChildren());['summary-count','summary-max','summary-range'].forEach(id=>$(id).textContent='—');$('download-count').textContent='';$('name-detail').textContent='';$('results').setAttribute('aria-busy','true');$('download-button').disabled=true;$('download-full').disabled=true;$('download-raw').hidden=true;$('results-prev').disabled=true;$('results-next').disabled=true;$('share-button').disabled=true;$('ranking-body').replaceChildren();$('empty-state').hidden=true;$('row-count').textContent='';$('table-message').hidden=false;$('table-message').textContent=t('loading');$('result-title').textContent=displayName(d);$('copy-cui').hidden=true;$('result-description').textContent='';$('search-feedback').textContent='';hideSuggestions();
    try{
      let promise=state.bucketCache.get(d.id);
      if(!promise){
        let block=state.blockCache.get(d.fullFile);
        if(!block){block=fetch('./data/'+d.fullFile).then(r=>{if(!r.ok)throw new Error('ranking HTTP '+r.status);return r.arrayBuffer();}).then(window.SlarData.unpackBlock);state.blockCache.set(d.fullFile,block);block.catch(()=>state.blockCache.delete(d.fullFile));if(state.blockCache.size>2)state.blockCache.delete(state.blockCache.keys().next().value);}
        promise=block.then(async buffer=>{const raw=window.SlarData.extractBlock(buffer,d);return {raw,rows:await window.SlarData.decode(raw,state.catalog,d.candidateCount)};});
        state.bucketCache.set(d.id,promise);promise.catch(()=>state.bucketCache.delete(d.id));if(state.bucketCache.size>8)state.bucketCache.delete(state.bucketCache.keys().next().value);
      }
      const result=await promise;if(request!==state.request)return;
      state.current=d;state.currentRaw=result.raw;state.rows=result.rows;state.loading=false;$('disease-search').value=displayName(d);renderHeading();renderRows();syncUrl(push);
    }catch(error){if(request!==state.request)return;state.loading=false;state.current=null;state.rows=[];$('result-title').textContent=displayName(d);$('copy-cui').hidden=true;const message=$('table-message');message.textContent=t('rankingError');const retry=document.createElement('button');retry.className='secondary-button';retry.textContent=t('retry');retry.addEventListener('click',()=>selectDisease(d.id,push));message.append(retry);console.error('Unable to load ranking:',error);}
    finally{if(request===state.request)$('results').setAttribute('aria-busy','false');}
  }
  async function copy(text,message){
    try{if(navigator.clipboard && window.isSecureContext)await navigator.clipboard.writeText(text);else{const field=document.createElement('textarea');field.value=text;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();const success=document.execCommand('copy');field.remove();if(!success)throw new Error('Copy unavailable');}toast(message);}catch{toast(t('copyFail'));}
  }
  function downloadCsv(full=false){
    const rows=full?state.rows:state.filtered;
    if(state.loading || !state.current || !rows.length)return;
    const escaped=v=>'"'+String(v).replace(/"/g,'""')+'"';
    const records=[['disease_id','disease_name','rank','gene_symbol','model_score','score_band','medium_min_score','high_min_score','annotation'],...rows.map(r=>[state.current.id,state.current.name,r.rank,r.symbol,r.score,bandOf(r),state.lowCut,state.highCut,state.current.id==='C2239176'&&r.symbol==='FPEVF'?'Discontinued FPEVF record replaced by DEPDC5; baseline known; original rank retained':''])];
    const blob=new Blob(['\ufeff'+records.map(row=>row.map(escaped).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`SLAR_GD_${state.current.id}_${full?'complete':'filtered'}_${rows.length}.csv`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(t('downloadDone'));
  }
  function openAbout(){const d=$('about-dialog');if(!d.open)d.showModal();}
  $('search-form').addEventListener('submit',e=>{e.preventDefault();const query=$('disease-search').value.trim();const exact=state.byId.get(query.toUpperCase());const matches=findMatches(query);const selected=exact || (state.active>=0?state.matches[state.active]:matches[0]);if(selected){state.page=1;selectDisease(selected.id,true);}else $('search-feedback').textContent=t('noDiseaseSubmit');hideSuggestions();});
  $('disease-search').addEventListener('input',showSuggestions);$('disease-search').addEventListener('focus',()=>{if($('disease-search').value.trim()!==displayName(state.current || {name:''}))showSuggestions();});
  $('disease-search').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();moveActive(1);}else if(e.key==='ArrowUp'){e.preventDefault();moveActive(-1);}else if(e.key==='Escape')hideSuggestions();});
  document.addEventListener('click',e=>{if(!$('search-form').contains(e.target))hideSuggestions();});
  document.addEventListener('keydown',e=>{if((e.ctrlKey || e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('disease-search').focus();$('disease-search').select();}});
  document.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>{resetFilters();selectDisease(b.dataset.case,true);}));
  document.querySelectorAll('[data-limit]').forEach(b=>b.addEventListener('click',()=>{state.limit=Number(b.dataset.limit);state.page=1;renderRows();syncUrl(true);}));
  $('gene-filter').addEventListener('input',()=>{state.page=1;renderRows();syncUrl();});
  $('show-all').addEventListener('click',()=>{resetFilters();renderRows();syncUrl(true);});
  $('language-button').addEventListener('click',()=>{state.lang=state.lang==='en'?'zh':'en';translate();if(state.current)$('disease-search').value=displayName(state.current);hideSuggestions();syncUrl();});
  $('download-raw').addEventListener('click',e=>{e.preventDefault();if(!state.current||state.loading||!state.currentRaw)return;const url=URL.createObjectURL(new Blob([state.currentRaw],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download=`SLAR_GD_${state.current.id}.slar`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});$('download-button').addEventListener('click',()=>downloadCsv(false));$('download-full').addEventListener('click',()=>downloadCsv(true));$('share-button').addEventListener('click',()=>{syncUrl();copy(location.href,t('copied'));});$('copy-cui').addEventListener('click',()=>{if(state.current)copy(state.current.id,t('cuiCopied'));});
  ['about-button','about-button-side','footer-about','score-help'].forEach(id=>$(id).addEventListener('click',openAbout));
  $('close-dialog').addEventListener('click',()=>$('about-dialog').close());$('about-dialog').addEventListener('click',e=>{if(e.target===$('about-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)e.target.close();}});
  window.addEventListener('popstate',()=>{if(!state.catalog)return;const p=new URLSearchParams(location.search);state.lang=p.get('lang')==='zh'?'zh':'en';state.limit=[20,50,100].includes(Number(p.get('top')))?Number(p.get('top')):20;state.view=['table','profile','network'].includes(p.get('view'))?p.get('view'):'table';readFilters(p);fillFilterInputs();$('gene-filter').value=p.get('gene')||'';state.current=null;translate();selectDisease(p.get('disease')||'C0007120');});

  function refreshViewUi(){
    document.body.dataset.view=state.view;
    document.querySelectorAll('[data-view-tab]').forEach(b=>{const active=b.dataset.viewTab===state.view;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});
    ['table','profile','network'].forEach(view=>$('view-'+view).hidden=view!==state.view);
    $('focus-range').setAttribute('aria-pressed',String(state.focusRange));
  }
  function setView(view,push=true){state.view=view;refreshViewUi();renderVisuals();syncUrl(push);}
  function updateSummary(){
    const rows=state.filtered;$('summary-count').textContent=rows.length.toLocaleString();
    $('summary-max').textContent=rows.length?Number(rows[0].score).toFixed(6):'—';
    $('summary-range').textContent=rows.length?Number(rows.at(-1).score).toFixed(6)+' – '+Number(rows[0].score).toFixed(6):'—';
  }
  function updateSelection(){
    if(state.selected&&!state.filtered.some(r=>r.symbol===state.selected.symbol))state.selected=null;
    const r=state.selected;$('selection-panel').hidden=!r;if(!r||!state.current)return;
    $('selected-gene').textContent=r.symbol;$('selected-rank').textContent=String(r.rank);$('selected-score').textContent=Number(r.score).toFixed(6);
    $('selected-note').textContent=state.current.id==='C2239176'&&r.symbol==='FPEVF'?t('identityDetails'):'';
    $('selected-ncbi').href=`https://www.ncbi.nlm.nih.gov/gene/?term=${encodeURIComponent(r.symbol+'[Gene Name] AND Homo sapiens[Organism]')}`;
    $('selected-pubmed').href=`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(r.symbol+' AND '+state.current.name)}`;
    document.querySelectorAll('.network-node').forEach(n=>n.classList.toggle('is-selected',n.dataset.gene===r.symbol));
  }
  function selectCandidate(row){state.selected=row;updateSelection();}
  function renderVisuals(){
    if(!state.current||state.loading)return;
    window.SlarVisuals.render({rows:state.filtered,disease:{id:state.current.id,name:displayName(state.current)},lang:state.lang,view:state.view,focusRange:state.focusRange,lowCut:state.lowCut,highCut:state.highCut,selected:state.selected,onSelectGene:selectCandidate});
  }
  function renderCatalog(){
    if(!state.catalog)return;
    const q=normalized($('catalog-search').value);const matches=state.catalog.diseases.filter(d=>!q||d._search.includes(q));
    const pages=Math.max(1,Math.ceil(matches.length/40));state.catalogPage=Math.min(state.catalogPage,pages-1);
    const start=state.catalogPage*40;const fragment=document.createDocumentFragment();
    for(const d of matches.slice(start,start+40)){
      const button=document.createElement('button');const name=document.createElement('span');name.textContent=displayName(d);const id=document.createElement('code');id.textContent=d.id;button.append(name,id);
      button.addEventListener('click',()=>{$('catalog-dialog').close();resetFilters();selectDisease(d.id,true);});fragment.append(button);
    }
    if(!matches.length){const p=document.createElement('p');p.className='search-no-match';p.textContent=t('noDisease');fragment.append(p);}
    $('catalog-list').replaceChildren(fragment);$('catalog-list').scrollTop=0;
    $('catalog-count').textContent=matches.length?`${start+1}–${Math.min(start+40,matches.length)} / ${matches.length.toLocaleString()}`:'0';
    $('catalog-prev').disabled=state.catalogPage===0;$('catalog-next').disabled=state.catalogPage>=pages-1;
  }
  document.querySelectorAll('[data-view-tab]').forEach(b=>{
    b.addEventListener('click',()=>setView(b.dataset.viewTab));
    b.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const views=['table','profile','network'];const i=(views.indexOf(state.view)+(e.key==='ArrowRight'?1:2))%3;setView(views[i]);$('tab-'+views[i]).focus();});
  });
  $('open-profile').addEventListener('click',()=>setView('profile'));
  $('focus-range').addEventListener('click',()=>{state.focusRange=!state.focusRange;refreshViewUi();renderVisuals();});
  $('network-zoom-in').addEventListener('click',()=>window.SlarVisuals.zoom(1.2));
  $('network-zoom-out').addEventListener('click',()=>window.SlarVisuals.zoom(1/1.2));
  $('network-reset').addEventListener('click',()=>window.SlarVisuals.reset());
  $('inspect-selected').addEventListener('click',()=>{if(!state.selected)return;$('gene-filter').value=state.selected.symbol;state.page=1;setView('table',false);renderRows();syncUrl(true);});
  $('filter-toggle').addEventListener('click',()=>{const open=$('advanced-filters').hidden;$('advanced-filters').hidden=!open;$('filter-toggle').setAttribute('aria-expanded',String(open));if(open)$('min-score').focus();});
  function applyFilters(){
    const fields=[['min-score','minScore',0,1],['max-score','maxScore',0,1],['rank-from','rankFrom',1,8947],['rank-to','rankTo',1,8947],['low-cut','lowCut',0,1],['high-cut','highCut',0,1]],values={};let invalid=false;
    for(const [id,key,min,max] of fields){const raw=$(id).value.trim(),n=raw?Number(raw):null;const valid=n===null?!['lowCut','highCut'].includes(key):Number.isFinite(n)&&n>=min&&n<=max&&(!key.startsWith('rank')||Number.isInteger(n));$(id).setAttribute('aria-invalid',String(!valid));if(!valid)invalid=true;values[key]=n;}
    if(values.lowCut>=values.highCut||(values.minScore!==null&&values.maxScore!==null&&values.minScore>values.maxScore)||(values.rankFrom!==null&&values.rankTo!==null&&values.rankFrom>values.rankTo))invalid=true;
    $('advanced-error').textContent=invalid?t('invalidFilters'):'';if(invalid)return;
    Object.assign(state,values,{page:1});renderRows();syncUrl();
  }
  document.querySelectorAll('.advanced-inputs input').forEach(input=>input.addEventListener('input',applyFilters));
  document.querySelectorAll('[data-band]').forEach(b=>b.addEventListener('click',()=>{state.band=b.dataset.band;state.page=1;renderRows();syncUrl(true);}));
  $('clear-score').addEventListener('click',()=>{resetFilters();renderRows();syncUrl(true);});
  function changePage(page){if(!state.current||state.loading)return;state.page=page;renderRows();syncUrl(true);}
  $('results-prev').addEventListener('click',()=>changePage(state.page-1));$('results-next').addEventListener('click',()=>changePage(state.page+1));
  $('page-number').addEventListener('change',()=>{const value=Number($('page-number').value);if(Number.isSafeInteger(value)&&value>=1)changePage(value);else $('page-number').value=state.page;});
  $('browse-button').addEventListener('click',()=>{if(!state.catalog)return;state.catalogPage=0;$('catalog-search').value='';renderCatalog();$('catalog-dialog').showModal();$('catalog-search').focus();});
  $('catalog-close').addEventListener('click',()=>$('catalog-dialog').close());
  $('catalog-search').addEventListener('input',()=>{state.catalogPage=0;renderCatalog();});
  $('catalog-prev').addEventListener('click',()=>{state.catalogPage--;renderCatalog();});
  $('catalog-next').addEventListener('click',()=>{state.catalogPage++;renderCatalog();});
  document.querySelectorAll('[data-export-svg],[data-export-png]').forEach(button=>button.addEventListener('click',async()=>{try{await window.SlarVisuals.exportImage(button.dataset.exportSvg||button.dataset.exportPng,button.dataset.exportSvg?'svg':'png');}catch(error){toast(t('imageError'));console.error('Image export:',error);}}));
  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(renderVisuals,130);});

  async function init(){
    translate();$('gene-filter').value=initial.get('gene')||'';fillFilterInputs();
    try{const response=await fetch('./data/catalog.json');if(!response.ok)throw new Error('catalog HTTP '+response.status);state.catalog=await response.json();state.catalog.diseases.forEach((d,i)=>{d._index=i;d._name=normalized(d.name);d._aliases=d.aliases.map(normalized);d._search=[d.id.toLowerCase(),d._name,...d._aliases].join('|');state.byId.set(d.id,d);});const query=initial.get('disease') || 'C0007120';if(!state.byId.has(query.toUpperCase())){$('search-feedback').textContent=t('noDiseaseSubmit');$('result-title').textContent=t('noDisease');$('table-message').hidden=false;$('table-message').textContent=t('noDiseaseSubmit');$('results').setAttribute('aria-busy','false');return;}await selectDisease(query);}
    catch(error){$('result-title').textContent=t('catalogError');$('table-message').hidden=false;$('table-message').textContent=t('catalogError');$('results').setAttribute('aria-busy','false');console.error('Unable to load catalog:',error);}
  }
  init();
})();
