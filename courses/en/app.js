'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-GB',{maximumFractionDigits:2});
const appState={me:{teacher:false},level:document.body.dataset.level}; const mod=window.COURSE_MODULE;function getModule(){return mod;}
const prefix='kfp-public-v1-';let memory={};let enabled=false;try{enabled=localStorage.getItem(prefix+'enabled')==='1';if(enabled)memory=JSON.parse(localStorage.getItem(prefix+'marks')||'{}');}catch{}
function mark(id){if(!mod)return;memory[appState.level+'-'+mod.id+'-'+id]=true;if(enabled)try{localStorage.setItem(prefix+'marks',JSON.stringify(memory));}catch{} }
function completed(mid,id){return !!memory[appState.level+'-'+mid+'-'+id]}
function toast(s){const e=$('#toast');e.textContent=s;e.hidden=false;setTimeout(()=>e.hidden=true,3200)}
function visualCard(v,mid){const items=v.items||[];const m=Math.max(1,...items.map(x=>Math.abs(Number(x.value)||0)));const chart=v.kind==='chart',mixed=chart&&items.some(x=>Number(x.value)<0);return `<aside class="lesson-visual ${chart?'chart-visual'+(mixed?' mixed-chart':''):v.kind==='comparison'?'compare-visual':'flow-visual'}" aria-label="${esc(v.caption)}"><div class="visual-heading"><span class="kicker">Infographic · interactive explanation</span><h4>${esc(v.caption)}</h4></div><div class="visual-items">${items.map((x,i)=>`<button class="visual-item ${chart?'visual-bar-item':''}" type="button" data-visual="${esc(v.id)}" data-visual-index="${i}" aria-pressed="false" style="--delay:${i*.12}s;--bar:${Math.abs(Number(x.value)||0)/m*100}%"><span class="visual-label">${chart?esc(x.label):'<span class="visual-num">'+(i+1)+'</span> '+esc(x.label)}</span>${chart?'<span class="visual-bar-wrap"><span class="visual-track"><span class="visual-bar '+(x.value<0?'neg':'')+'"></span></span><b>'+fmt(x.value)+'</b></span>':''}</button>`).join('')}</div><div id="visual-detail-${esc(v.id)}" class="visual-note" role="status">Select an element of the diagram to view its explanation.</div><span id="visual-state-${esc(v.id)}" class="visual-status">${completed(mid,'visual-'+v.id)?'Interaction marked ✓':'The marker stays in your browser'}</span></aside>`;}
const CHART_COLORS=['#285c5c','#873c24','#9a662b','#565079'];
function chartNum(v,n=2){return v==null?'no data':new Intl.NumberFormat('en-GB',{maximumFractionDigits:n}).format(v)}
function chartPercent(chart,value,axis){return Math.max(0,Math.min(100,100*(value-axis.min)/(axis.max-axis.min)))}
function chartOriginal(f){return '';}
function lineMarkup(c){
 const legend=c.series.map((s,i)=>'<button class="chart-legend-btn" data-chart-pick="'+esc(c.id)+'" data-chart-series="'+i+'" style="--series-color:'+CHART_COLORS[i%4]+'" aria-pressed="false"><span></span>'+esc(s.label)+'</button>').join('');
 const ticks=c.labels.map((t,i)=>'<button class="chart-period-btn" data-chart-pick="'+esc(c.id)+'" data-chart-period="'+i+'" aria-pressed="false">'+esc(t)+'</button>').join('');
 return '<div class="chart-legend">'+legend+'</div><div class="chart-plot" data-chart-plot="'+esc(c.id)+'"><svg role="img" aria-label="'+esc(c.title)+'"></svg></div><p class="chart-axis-note">'+esc(c.axisLabels.y)+' · '+esc(c.yAxis?.note||'')+'</p><div class="period-selector"><span>Select a quarter:</span><div>'+ticks+'</div></div><details class="diagram-links"><summary>Exact quarterly values</summary><div class="table-scroll"><table class="chart-table"><thead><tr><th>Quarter</th>'+c.series.map(s=>'<th>'+esc(s.label)+'</th>').join('')+'</tr></thead><tbody>'+c.labels.map((l,i)=>'<tr><th>'+esc(l)+'</th>'+c.series.map(s=>'<td>'+chartNum(s.values[i],4)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'}
function panelSvg(panel){
 const shapes={'linear-from-origin':'M25 94 L164 20','horizontal-above-origin':'M25 45 L164 45','four-level-ascending-step':'M25 78 H59 V60 H93 V40 H127 V23 H164','linear-positive-intercept':'M25 70 L164 23'};
 const d=shapes[panel.shape]||'M25 70 L164 23';return '<svg class="concept-svg" viewBox="0 0 190 112" aria-hidden="true"><path d="M25 10 V94 H181" fill="none" stroke="#625b50" stroke-width="1.8"/><path d="'+d+'" fill="none" stroke="#285c5c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M21 16 L25 8 L29 16 M175 90 L183 94 L175 98" fill="none" stroke="#625b50" stroke-width="1.5"/></svg>'}
function panelMarkup(c){return '<div class="concept-panels">'+c.panels.map((p,i)=>'<button class="concept-panel" data-chart-pick="'+esc(c.id)+'" data-chart-panel="'+i+'" aria-pressed="false"><strong>'+esc(p.label)+'</strong>'+panelSvg(p)+'<small>'+esc(p.formula)+'</small><span>'+esc(p.detail)+'</span></button>').join('')+'</div><p class="chart-axis-note">Axes: '+esc(c.axisLabels.y)+' / '+esc(c.axisLabels.x)+'. Schematic representation, not to scale.</p>'}
function waterfallMarkup(c){const ax=c.yAxis;return '<p class="chart-axis-note">'+esc(c.axisLabels.y)+' · '+esc(ax.note||'')+'</p><div class="range-chart waterfall-chart">'+c.steps.map((s,i)=>{const a=chartPercent(c,s.fromValue,ax),b=chartPercent(c,s.toValue,ax),left=Math.min(a,b),w=Math.abs(a-b);return '<button class="range-row waterfall-row" data-chart-pick="'+esc(c.id)+'" data-chart-step="'+i+'" aria-pressed="false"><span class="range-label">'+esc(s.label)+'</span><span class="range-track"><span class="range-bar '+(s.kind==='total'?'range-total':s.value>0?'range-increase':'range-decrease')+'" style="--left:'+left+'%;--width:'+w+'%"></span></span><strong class="range-value">'+(s.kind==='delta'&&s.value>0?'+':'')+chartNum(s.value,2)+'</strong></button>'+(i<c.steps.length-1?'<div class="range-connector"><span style="left:'+b+'%"></span></div>':'')}).join('')+'<div class="range-ticks">'+ax.ticks.map(x=>'<span style="left:'+chartPercent(c,x,ax)+'%">'+chartNum(x,0)+'</span>').join('')+'</div></div><p class="chart-axis-note">Totals are shown from the start of the truncated scale. Changes are shown from the initial to the final value; their sign indicates the direction of the cost change.</p>'}
function tornadoMarkup(c){const ax=c.xAxis,ref=chartPercent(c,c.referenceValue,ax);return '<p class="chart-axis-note">'+esc(ax.note||'')+'</p><div class="chart-legend"><span class="tornado-key"><i class="outline-key"></i> '+esc(c.series[0].label)+'</span><span class="tornado-key"><i class="filled-key"></i> '+esc(c.series[1].label)+'</span></div><div class="range-chart tornado-chart">'+c.labels.map((l,i)=>'<button class="range-row tornado-row" data-chart-pick="'+esc(c.id)+'" data-chart-step="'+i+'" aria-pressed="false"><span class="range-label">'+esc(l)+'</span><span class="tornado-tracks">'+c.series.map((s,j)=>{const p=chartPercent(c,s.values[i],ax);return '<span class="range-track"><i class="range-reference" style="left:'+ref+'%"></i><i class="range-bar tornado-'+j+'" style="--left:'+Math.min(ref,p)+'%;--width:'+Math.abs(ref-p)+'%"></i></span>'}).join('')+'</span><span class="tornado-values"><b>'+chartNum(c.series[0].values[i],1)+'</b><b>'+chartNum(c.series[1].values[i],1)+'</b></span></button>').join('')+'<div class="range-ticks">'+ax.ticks.map(x=>'<span style="left:'+chartPercent(c,x,ax)+'%">'+chartNum(x,0)+'</span>').join('')+'</div></div><p class="chart-axis-note">Base-case profit '+chartNum(c.referenceValue,1)+' RUB thousand. Bar lengths show the difference from the base-case result, not absolute profit from zero.</p>'}
function chartFigure(f){const c=f.chart,detail=c.kind==='line'?lineMarkup(c):c.kind==='panels'?panelMarkup(c):c.kind==='waterfall'?waterfallMarkup(c):tornadoMarkup(c);return '<figure class="textbook-figure adapted-chart"><div class="kicker">Responsive chart · Author\'s CIMA textbook</div><h4>'+esc(c.title)+'</h4>'+detail+'<div class="diagram-detail" id="chart-detail-'+esc(c.id)+'" role="status">Select a measure to view its value or explanation.</div><p class="chart-source-note">'+esc(c.notes||'')+'</p><figcaption><small>'+esc(f.source)+'</small></figcaption>'+chartOriginal(f)+'<span class="visual-status" id="chart-state-'+esc(c.id)+'">'+(completed(getModule().id,'visual-'+c.id)?'Interaction marked ✓':'Chart interactions are marked in your browser')+'</span></figure>'}
function chartDraw(board){
 const c=getModule()?.figures?.find(f=>f.id===board.dataset.chartPlot)?.chart;if(!c||c.kind!=='line')return;const svg=board.querySelector('svg'),w=Math.max(290,Math.round(board.getBoundingClientRect().width)),h=w<500?255:320,margin={l:w<500?50:62,r:14,t:14,b:32},width=w-margin.l-margin.r,height=h-margin.t-margin.b;
 const x=i=>margin.l+i*width/(c.labels.length-1),y=v=>margin.t+(c.yAxis.max-v)*height/(c.yAxis.max-c.yAxis.min);
 let markup='<rect x="'+((x(11)+x(12))/2)+'" y="'+margin.t+'" width="'+(x(c.labels.length-1)-(x(11)+x(12))/2)+'" height="'+height+'" fill="#e8f0eb" opacity=".85"/>';
 c.yAxis.ticks.forEach(v=>{const yy=y(v);markup+='<line x1="'+margin.l+'" y1="'+yy+'" x2="'+(w-margin.r)+'" y2="'+yy+'" stroke="#dbd1c0" stroke-width="1"/><text x="'+(margin.l-7)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="#625b50">'+esc(chartNum(v,0))+'</text>';});
 const y0=h-margin.b;markup+='<path d="M '+margin.l+' '+margin.t+' V '+y0+' H '+(w-margin.r)+'" fill="none" stroke="#887c69" stroke-width="1.4"/>';
 c.labels.forEach((v,i)=>{if(w<500&&i!==0&&i!==c.labels.length-1&&i%3!==0)return;markup+='<text x="'+x(i)+'" y="'+(y0+18)+'" text-anchor="middle" font-size="11" fill="#625b50">'+esc(v)+'</text>';});
 c.series.forEach((s,i)=>{const color=CHART_COLORS[i%4],dash=s.style==='dashed'?' stroke-dasharray="7 5"':s.style==='dotted'?' stroke-dasharray="2 5"':'';let path='',started=false;let circles='';s.values.forEach((v,j)=>{if(v==null){started=false;return}path+=(started?' L ':' M ')+x(j)+' '+y(v);started=true;if(s.marker==='circle')circles+='<circle cx="'+x(j)+'" cy="'+y(v)+'" r="3.1" fill="'+color+'"/>';else if(s.marker==='square')circles+='<rect x="'+(x(j)-3.2)+'" y="'+(y(v)-3.2)+'" width="6.4" height="6.4" rx="1" fill="'+color+'"/>';});const dim=board.dataset.selectedSeries!=null&&board.dataset.selectedSeries!==''&&+board.dataset.selectedSeries!==i;markup+='<g opacity="'+(dim ? .24 : 1)+'"><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" '+dash+'/>'+circles+'</g>';});
 if(board.dataset.selectedPeriod!==undefined&&board.dataset.selectedPeriod!==''){const xx=x(+board.dataset.selectedPeriod);markup+='<path d="M '+xx+' '+margin.t+' V '+y0+'" stroke="#873c24" stroke-dasharray="4 4" stroke-width="1.4"/>';}
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('width',w);svg.setAttribute('height',h);svg.innerHTML=markup;
}
function chartSelected(button){const c=getModule()?.figures?.find(f=>f.id===button.dataset.chartPick)?.chart;if(!c)return;const frame=document.querySelector('[data-chart-plot="'+c.id+'"]'),pane=$('#chart-detail-'+c.id);let detail='';
 const {chartSeries,chartPeriod,chartPanel,chartStep}=button.dataset;
 if(chartSeries!==undefined){const i=+chartSeries,s=c.series[i];if(frame){frame.dataset.selectedSeries=String(i);chartDraw(frame)}detail=s.label+'. Available source values: '+s.values.filter(v=>v!=null).map(v=>chartNum(v,4)).join('; ')+'.';}
 else if(chartPeriod!==undefined){const i=+chartPeriod;if(frame){frame.dataset.selectedPeriod=String(i);chartDraw(frame)}detail='Quarter '+c.labels[i]+': '+c.series.map(s=>s.label+': '+chartNum(s.values[i],4)).join('; ')+'.';}
 else if(chartPanel!==undefined){const p=c.panels[+chartPanel];detail=p.label+'. '+p.detail+' '+p.formula+'.';}
 else if(chartStep!==undefined){const i=+chartStep;if(c.kind==='waterfall'){const s=c.steps[i];detail=s.label+': from '+chartNum(s.fromValue,2)+' to '+chartNum(s.toValue,2)+'; '+(s.kind==='delta'?'change '+chartNum(s.value,2):'total '+chartNum(s.value,2))+' RUB thousand '+(s.meaning||'');}else detail=c.labels[i]+': profit if the parameter decreases by 10% '+chartNum(c.series[0].values[i],1)+'; if it increases by 10% '+chartNum(c.series[1].values[i],1)+' RUB thousand. Base case: '+chartNum(c.referenceValue,1)+'.';}
 if(pane)pane.textContent=detail;$$('[data-chart-pick]').filter(x=>x.dataset.chartPick===c.id).forEach(x=>x.setAttribute('aria-pressed',String(x===button)));recordDiagram(c.id,'chart-state-'+c.id);
}

// Source-faithful, responsive diagrams: DOM labels, SVG edges recomputed from actual card positions.
const DIAGRAM_ROWS={
 'kf-fig-p29':[['goals','functions','summaries'],['coordination']],
 'kf-fig-p57':[['strategy','okr','projects','budgets'],['reporting']],
 'kf-fig-p66':[['goals','responsibility','motivation'],['capital','budgets','metrics'],['methods']],
 'kf-fig-p118':[['task','classification','scenario'],['rules','functional'],['result']],
 'kf-fig-p203':[['cycle','basis','process'],['summary','costing','data'],['execution','automation']],
 'kf-fig-p282':[['sales','cost','payments'],['operating','financial'],['consolidated']],
 'kf-fig-p324':[['functional','pnl','consolidated']],
 'kf-fig-p338':[['documents'],['responsibility'],['sources'],['automation','remote']],
 'kf-fig-p382':[['budget','risk','assessment'],['measures','system','scenarios'],['investment']]
};
let diagramObserver=null;
function graphNode(n,g){return '<button type="button" class="diagram-node" data-diagram-node="'+esc(n.id)+'" data-figure="'+esc(g.id)+'" aria-pressed="false"><strong>'+esc(n.label)+'</strong>'+(n.detail?'<small>'+esc(n.detail)+'</small>':'')+'</button>'}
function diagramLabel(g,id){return g.nodes.find(x=>x.id===id)?.label||id}
function diagramConnections(g){const ls=g.edges.map(e=>'<li><b>'+esc(diagramLabel(g,e.from))+'</b> '+(e.kind==='bidirectional'?'↔':e.kind==='undirected'?'—':'→')+' <b>'+esc(diagramLabel(g,e.to))+'</b>'+(e.label?' · '+esc(e.label):'')+'</li>');if(g.id==='kf-fig-p338')ls.push('<li><b>Accounting sources and management measures</b> ↓ <b>Common technology support layer</b> (both lower blocks, not just one specific card).</li>');return ls.length?ls.join(''):'<li>The original diagram contains conceptual groups but no directional arrows.</li>'}
function diagramBody(g){
 const lookup=new Map(g.nodes.map(n=>[n.id,n]));
 const row=(ids,index)=>'<div class="diagram-row" style="--cols:'+ids.length+'" '+(g.id==='kf-fig-p338'&&index===3?'data-diagram-group="technology"':'')+'>'+ids.map(id=>graphNode(lookup.get(id),g)).join('')+'</div>';
 if(g.id==='kf-fig-p132'){return '<div class="diagram-columns"><section class="diagram-column"><h4>Bottom-up approach</h4>'+['up-centres','up-direction','up-corporate'].map(id=>graphNode(lookup.get(id),g)).join('')+'</section><section class="diagram-column"><h4>Top-down approach</h4>'+['down-corporate','down-direction','down-centres'].map(id=>graphNode(lookup.get(id),g)).join('')+'</section></div>';}
 const rs=g.rows||DIAGRAM_ROWS[g.id]||Array.from(new Set(g.nodes.map(n=>n.stage))).sort((a,b)=>a-b).map(stage=>g.nodes.filter(n=>n.stage===stage).map(n=>n.id));
 if(g.id==='cima-fig-9-3')return [0,2,4].map(i=>'<div class="diagram-group-box">'+row(rs[i],i)+row(rs[i+1],i+1)+'</div>').join('');return rs.map(row).join('');
}
function adaptiveFigure(f){const g=f.redrawn;return '<figure class="textbook-figure adapted-figure" id="figure-'+esc(g.id)+'"><div class="kicker">Responsive diagram · author\'s textbook</div><h4>'+esc(g.title)+'</h4><div class="diagram-board '+(g.edges.length?'':'no-edges')+'" data-diagram="'+esc(g.id)+'"><svg class="diagram-svg" aria-hidden="true" focusable="false"></svg>'+diagramBody(g)+'</div><div class="diagram-detail" id="graph-detail-'+esc(g.id)+'" role="status">Select a block to highlight its incoming and outgoing relationships.</div><details class="diagram-links"><summary>View all diagram relationships</summary><ul>'+diagramConnections(g)+'</ul><p>'+esc(g.notes||'')+'</p></details><figcaption><small>'+esc(f.source)+'</small></figcaption>'+'<span class="visual-status" id="graph-state-'+esc(g.id)+'">'+(completed(getModule().id,'visual-'+g.id)?'Interaction marked ✓':'Interaction marked in your browser')+'</span></figure>'}
function boardDraw(board){
 const m=getModule(),f=m?.figures?.find(x=>x.id===board.dataset.diagram),g=f?.redrawn;if(!g)return;
 const svg=board.querySelector('svg'),r=board.getBoundingClientRect();if(!svg||r.width<10||r.height<10)return;
 const rect=id=>{const n=board.querySelector('[data-diagram-node="'+id+'"]');if(!n)return null;const a=n.getBoundingClientRect();return {x:a.left-r.left,y:a.top-r.top,w:a.width,h:a.height,cx:a.left-r.left+a.width/2,cy:a.top-r.top+a.height/2}};
 const marker='arrow-'+g.id.replace(/[^a-z0-9-]/ig,'');svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);svg.setAttribute('width',r.width);svg.setAttribute('height',r.height);
 const defs='<defs><marker id="'+marker+'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"></path></marker></defs>';
 const edges=[...g.edges];if(g.id==='kf-fig-p338')edges.push({from:'sources',to:'__technology',kind:'directed'});
 const groupRect=()=>{const el=board.querySelector('[data-diagram-group="technology"]');if(!el)return null;const a=el.getBoundingClientRect();return {x:a.left-r.left,y:a.top-r.top-8,w:a.width,h:0,cx:a.left-r.left+a.width/2,cy:a.top-r.top-8};};
 const obstacles=g.nodes.map(n=>({id:n.id,r:rect(n.id)})).filter(n=>n.r);
 const paths=edges.map((e,i)=>{
 const a=rect(e.from),b=e.to==='__technology'?groupRect():rect(e.to);if(!a||!b)return '';
 const dx=b.cx-a.cx,dy=b.cy-a.cy;let x1,y1,x2,y2,path;
 // Same horizontal row: direct arrow. Otherwise use vertical row gap and a routed middle segment.
 if(Math.abs(dy)<Math.max(15,Math.min(a.h,b.h)*.4)&&Math.abs(dx)>30){const dir=dx>0?1:-1;x1=dir>0?a.x+a.w:a.x;y1=a.cy;x2=dir>0?b.x:b.x+b.w;y2=b.cy;path='M '+x1+' '+y1+' L '+x2+' '+y2;}
 else if(dy>0){x1=a.cx;y1=a.y+a.h;x2=Math.max(b.x+12,Math.min(b.x+b.w-12,a.cx));if(e.to==='__technology')x2=b.cx;y2=b.y;const mid=(y1+y2)/2;
 const others=obstacles.filter(n=>n.id!==e.from&&n.id!==e.to).map(n=>n.r);
 const hitsV=(x,lo,hi)=>others.some(o=>x>o.x-2&&x<o.x+o.w+2&&hi>o.y-2&&lo<o.y+o.h+2);
 const hitsH=(y,lo,hi)=>others.some(o=>y>o.y-2&&y<o.y+o.h+2&&hi>o.x-2&&lo<o.x+o.w+2);
 if(e.to!=='__technology'&&(hitsV(x1,y1,mid)||hitsV(x2,mid,y2)||hitsH(mid,Math.min(x1,x2),Math.max(x1,x2)))){const right=i%2===1;const lane=right?r.width-4-(i%3)*3:4+(i%3)*3;x1=right?a.x+a.w:a.x;y1=a.cy;x2=right?b.x+b.w:b.x;y2=b.cy;path='M '+x1+' '+y1+' L '+lane+' '+y1+' L '+lane+' '+y2+' L '+x2+' '+y2;}
 else if(Math.abs(x2-x1)<2)path='M '+x1+' '+y1+' L '+x2+' '+y2;else path='M '+x1+' '+y1+' L '+x1+' '+mid+' L '+x2+' '+mid+' L '+x2+' '+y2;}
 else {x1=a.x;y1=a.cy;x2=b.x;y2=b.cy;const lane=Math.max(3,Math.min(a.x,b.x)-8-(i%3)*5);path='M '+x1+' '+y1+' L '+lane+' '+y1+' L '+lane+' '+y2+' L '+x2+' '+y2;}
 const end=e.kind==='undirected'?'':' marker-end="url(#'+marker+')"',start=e.kind==='bidirectional'?' marker-start="url(#'+marker+')"':'';
 return '<path class="diagram-edge '+(e.kind==='feedback'?'feedback':'')+'" data-link-from="'+esc(e.from)+'" data-link-to="'+esc(e.to)+'" d="'+path+'"'+end+start+'></path>';
 }).join('');
 svg.innerHTML=defs+paths;
 const selected=board.dataset.selected;if(selected)highlightDiagram(board,selected);
}
function highlightDiagram(board,id){
 board.dataset.selected=id;board.querySelectorAll('.diagram-node').forEach(n=>{n.setAttribute('aria-pressed',String(n.dataset.diagramNode===id));n.classList.toggle('is-selected',n.dataset.diagramNode===id)});
 board.querySelectorAll('.diagram-edge').forEach(p=>{const related=p.dataset.linkFrom===id||p.dataset.linkTo===id;p.classList.toggle('is-linked',related);p.classList.toggle('is-muted',!related)});
}
function refreshDiagrams(){if(typeof document.querySelectorAll!=='function')return;const boards=[...document.querySelectorAll('.diagram-board,.chart-plot')];if(diagramObserver){diagramObserver.disconnect();diagramObserver=null}if(!boards.length)return;const paint=()=>boards.forEach(b=>{if(b.isConnected!==false){if(b.dataset.chartPlot)chartDraw(b);else boardDraw(b);}});if(typeof requestAnimationFrame==='function')requestAnimationFrame(paint);else if(boards[0]?.getBoundingClientRect)paint();if(typeof ResizeObserver==='function'){diagramObserver=new ResizeObserver(entries=>entries.forEach(e=>{if(e.target.dataset.chartPlot)chartDraw(e.target);else boardDraw(e.target)}));boards.forEach(b=>diagramObserver.observe(b))}}
function simulationValues(id,x){
 switch(id){case 'kf-sim-production':return [x,x+50,(x+50)*2+50];case 'kf-sim-capital':return [12*x,1200-12*x,1200];case 'kf-sim-flex':return [900,300+.6*x,320+.6*x,20];case 'kf-sim-cost':return [x,240+.6*x,.4*x-240,600];case 'kf-sim-receipts':return [800,200+8*x,800-8*x];case 'kf-sim-cash':{const a=x-300,b=Math.max(0,100-a);return [a,b,a+b]};case 'kf-sim-auto':return [180-x,(180-x)*.8,(180-x)*.8*12];case 'kf-sim-risk':return [100-x,160-2.4*x,80];default:return []}
}
function simCard(s,mid){const c=s.control,v=simulationValues(s.id,c.value);return '<section class="lesson-simulation" data-sim-card="'+esc(s.id)+'"><div class="kicker">Interactive financial model</div><h4>'+esc(s.title)+'</h4><p>'+esc(s.intro)+'</p><label for="sim-'+esc(s.id)+'">'+esc(c.label)+': <output id="sim-value-'+esc(s.id)+'">'+fmt(c.value)+'</output></label><input class="sim-slider" id="sim-'+esc(s.id)+'" data-sim="'+esc(s.id)+'" type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+c.value+'"><div class="sim-range"><span>'+fmt(c.min)+'</span><span>'+fmt(c.max)+'</span></div><div class="simulation-outputs">'+s.output.map((o,i)=>'<div class="sim-output" data-output-for="'+esc(s.id)+'" data-output-index="'+i+'"><span>'+esc(o.label)+'</span><strong class="'+(v[i]<0?'negative':'')+'">'+fmt(v[i])+'</strong><small>'+esc(o.unit)+'</small></div>').join('')+'</div><p class="sim-explanation">'+esc(s.explanation)+'</p><span class="visual-status" id="sim-state-'+esc(s.id)+'">'+(completed(mid,'visual-'+s.id)?'Calculation interaction marked ✓':'Change the parameter and compare results')+'</span></section>'}
function simUpdate(input){const m=getModule(),s=m?.simulations?.find(x=>x.id===input.dataset.sim);if(!s)return;const x=Number(input.value);if(!Number.isFinite(x))return;const val=$('#sim-value-'+s.id);if(val)val.textContent=fmt(x);const v=simulationValues(s.id,x);$$('[data-output-for]').filter(n=>n.dataset.outputFor===s.id).forEach(n=>{const i=+n.dataset.outputIndex,b=n.querySelector('strong');if(b){b.textContent=fmt(v[i]);b.classList.toggle('negative',v[i]<0)}})}
function recordDiagram(id,statusId){mark('visual-'+id);const e=$('#'+statusId);if(e)e.textContent='Interaction marked';}
function diagramSelected(id,nodeId){const m=getModule(),g=m?.figures?.find(x=>x.id===id)?.redrawn;if(!g)return;const n=g.nodes.find(n=>n.id===nodeId);if(!n)return;const board=document.querySelector('[data-diagram="'+id+'"]');if(board)highlightDiagram(board,nodeId);const pane=$('#graph-detail-'+id);if(pane){const incoming=g.edges.filter(e=>e.to===nodeId).map(e=>diagramLabel(g,e.from)+(e.label?' ('+e.label+')':'')),outgoing=g.edges.filter(e=>e.from===nodeId).map(e=>diagramLabel(g,e.to)+(e.label?' ('+e.label+')':''));if(id==='kf-fig-p338'&&nodeId==='sources')outgoing.push('Common technology support layer');pane.innerHTML='<b>'+esc(n.label)+'</b>'+(n.detail?'<p>'+esc(n.detail)+'</p>':'')+'<p>Incoming: '+esc(incoming.join('; ')||'none')+'<br>Outgoing: '+esc(outgoing.join('; ')||'none')+'</p>';}recordDiagram(id,'graph-state-'+id)}



function renderAssets(){if(!mod)return;for(const e of $$('[data-render]')){const id=e.dataset.id,k=e.dataset.render;try{if(k==='figure'){const f=mod.figures.find(x=>x.id===id);e.innerHTML=f.chart?chartFigure(f):adaptiveFigure(f)}else if(k==='visual'){e.innerHTML=visualCard(mod.visuals.find(x=>x.id===id),mod.id)}else if(k==='sim'){e.innerHTML=simCard(mod.simulations.find(x=>x.id===id),mod.id)}else if(k==='motion'){const v=mod.motion.find(x=>x.id===id);e.innerHTML='<figure class="motion-card"><div class="kicker">Learning animation · '+v.duration+' sec · silent · on-screen text in Russian</div><h4>'+esc(v.title)+'</h4><video controls muted playsinline preload="none" aria-label="'+esc(v.title)+'" src="data:video/mp4;base64,'+v.base64+'"></video><figcaption>'+esc(v.caption)+'</figcaption></figure>';e.querySelector('video').addEventListener('ended',()=>mark('motion-'+id));}}catch(err){console.error(err);e.textContent='The illustration could not be loaded.';}}refreshDiagrams();}
function showTab(k,scroll=true){for(const e of $$('[data-pane]'))e.hidden=e.dataset.pane!==k;for(const b of $$('.tabs [data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===k));if(scroll)window.scrollTo({top:0,behavior:'instant'});refreshDiagrams();}
function syncMarks(){if(!mod)return;for(const e of $$('[data-done]'))if(completed(mod.id,e.dataset.done)){e.textContent='Marked ✓';e.disabled=true;}}
function progressSummary(){const e=$('#progress-summary');if(e)e.textContent=(enabled?'Local progress markers enabled. ':'Local storage disabled. ')+'Saved actions: '+Object.keys(memory).filter(k=>k.startsWith(appState.level+'-')).length+'.';}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const x=b.dataset;
if(x.tab){showTab(x.tab);return}if(x.done){mark(x.done);syncMarks();return}
if(x.quiz){const q=mod.quiz.find(z=>z.id===x.quiz),right=Number(x.choice)===q.answer;for(const z of $$('[data-quiz]'))if(z.dataset.quiz===q.id)z.classList.remove('is-right','is-wrong');b.classList.add(right?'is-right':'is-wrong');$('#quiz-'+q.id).textContent=(right?'Correct. ':'Try again. ')+(right?q.explanation:'');if(right)mark('quiz-'+q.id);return}
if(x.visual){const v=mod.visuals.find(z=>z.id===x.visual),item=v.items[Number(x.visualIndex)];$('#visual-detail-'+v.id).textContent=item.note||item.label;for(const z of $$('[data-visual]'))if(z.dataset.visual===v.id)z.setAttribute('aria-pressed',String(z===b));recordDiagram(v.id,'visual-state-'+v.id);return}
if(x.diagramNode){diagramSelected(x.figure,x.diagramNode);return}if(x.chartPick){chartSelected(b);return}
if(b.id==='backTop')window.scrollTo({top:0,behavior:'smooth'});
if(b.id==='coverPause'){const v=$('#coverFilm');if(v.paused){v.play().catch(()=>{});b.textContent='Ⅱ';b.setAttribute('aria-label','Pause video')}else{v.pause();b.textContent='▶';b.setAttribute('aria-label','Play video')}}
if(b.id==='enable-progress'){enabled=true;try{localStorage.setItem(prefix+'enabled','1');localStorage.setItem(prefix+'marks',JSON.stringify(memory))}catch{enabled=false;toast('Your browser did not allow progress markers to be saved.')}progressSummary()}
if(b.id==='clear-progress'){enabled=false;memory={};try{localStorage.removeItem(prefix+'enabled');localStorage.removeItem(prefix+'marks')}catch{}progressSummary()}
});
document.addEventListener('input',e=>{if(e.target.matches('[data-sim]')){simUpdate(e.target);recordDiagram(e.target.dataset.sim,'sim-state-'+e.target.dataset.sim)}});
window.addEventListener('scroll',()=>{$('#backTop').hidden=window.scrollY<350},{passive:true});
if(window.matchMedia('(max-width: 800px)').matches)$('#sideDetails').open=false;
const film=$('#coverFilm');if(film){if(matchMedia('(prefers-reduced-motion: reduce)').matches){film.pause();film.removeAttribute('autoplay')}else film.play().catch(()=>{})}
renderAssets();syncMarks();progressSummary();

// Progressive enhancement: move existing navigation and original lesson nodes; do not clone,
// replace innerHTML, alter the material, or touch the existing activity handlers.
(function theoryReadingLayout(){
 const pane=document.querySelector('section[data-pane="theory"]');
 const toc=pane?.querySelector(':scope > nav.theory-toc');
 if(!pane||!toc||pane.querySelector(':scope > .theory-layout'))return;
 const sections=[...pane.querySelectorAll(':scope > .lesson-section')];if(!sections.length)return;
 // Capture existing siblings before wrapping. Includes the original module summary below the last article.
 const children=[...pane.children],tail=children.slice(children.indexOf(toc)+1);
 const layout=document.createElement('div');layout.className='theory-layout';
 const rail=document.createElement('aside');rail.className='theory-rail';
 const reading=document.createElement('div');reading.className='theory-reading';
 pane.insertBefore(layout,toc);layout.append(rail,reading);
 rail.append(toc);for(const node of tail)reading.append(node);
 // Clarification follows the exact source paragraph in KF module 1, topic 1.
 // Its three distinctions are already in that paragraph; the note is supported by topic 3.
 if(document.body.dataset.level==='kf'&&document.body.dataset.module==='1'){
   const first=sections[0],prose=[...first.querySelectorAll(':scope > p')];
   const source=prose.find(p=>p.textContent.includes('Planning, forecasting and budgeting fulfil different purposes.'));
   if(source&&!first.querySelector('.theory-clarification')){
     const note=document.createElement('aside');note.className='theory-clarification';note.setAttribute('aria-labelledby','forecast-plan-budget-note');
     const heading=document.createElement('h4');heading.id='forecast-plan-budget-note';heading.textContent='Forecast, plan and budget: distinguish the concepts';
     const dl=document.createElement('dl');
     const terms=[
       ['Forecast','Expected trajectory of a measure under the assumptions made.'],
       ['Plan','Target outcome, required actions and assignment of responsibility.'],
       ['Budget','Coordinated plan expressed in monetary and physical units, with resource constraints and control rules.']
     ];
     for(const [term,meaning] of terms){const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=term;dd.textContent=meaning;item.append(dt,dd);dl.append(item);}
     const reminder=document.createElement('p');reminder.className='clarification-note';reminder.textContent='Updating a forecast does not itself amend the approved budget.';
     note.append(heading,dl,reminder);source.after(note);
   }
 }
 toc.setAttribute('aria-label','Theory contents');
 document.body.classList.add('theory-layout-ready');
 const links=[...toc.querySelectorAll('a[href^="#topic-"]')].map(link=>({link,section:sections.find(s=>'#'+s.id===link.getAttribute('href'))})).filter(x=>x.section);
 let framePending=false;
 const header=document.querySelector('.head');
 function updateActive(){
   framePending=false;if(pane.hidden||!links.length)return;
   const headerHeight=Math.ceil(header?.getBoundingClientRect().height||72);
   document.documentElement.style.setProperty('--measured-theory-header',headerHeight+'px');
   const threshold=headerHeight+Math.min(100,window.innerHeight*.12);
   let current=links[0];
   for(const item of links){if(item.section.getBoundingClientRect().top<=threshold)current=item;else break;}
   for(const item of links){if(item===current)item.link.setAttribute('aria-current','location');else item.link.removeAttribute('aria-current');}
 }
 function queue(){if(framePending)return;framePending=true;window.requestAnimationFrame(updateActive);}
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue,{passive:true});
 window.addEventListener('hashchange',queue);
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-tab]'))queue();});
 if(header&&typeof ResizeObserver==='function')new ResizeObserver(queue).observe(header);
 queue();
})();

// Course identity and breadcrumbs, only local assets (no tracking).
(function courseIdentity(){
const body=document.body,isCima=body.dataset.level==='cima',course=isCima?'budgeting-control':'financial-planning',label=isCima?'Budgeting and Budgetary Control (CIMA P1)':'Corporate Financial Planning and Budgeting';
let icon=document.querySelector('link[rel="icon"]');if(!icon){icon=document.createElement('link');icon.rel='icon';icon.type='image/svg+xml';document.head.append(icon);}icon.href='/courses/'+course+'/favicon.svg';
if(document.querySelector('.breadcrumbs'))return;const main=document.querySelector('#main'),app=document.querySelector('#app');if(!main||!app)return;
const nav=document.createElement('nav');nav.className='breadcrumbs';nav.setAttribute('aria-label','Breadcrumb');
const parts=[['Home','/'],['All courses','/courses/en/']];const title=app.querySelector('h1')?.textContent?.trim();if(title&&title!==label)parts.push([label,'/courses/en/'+course+'/'],[title,null]);else parts.push([label,null]);
for(const [i,[name,href]] of parts.entries()){if(i){const sep=document.createElement('span');sep.className='crumb-sep';sep.setAttribute('aria-hidden','true');sep.textContent='›';nav.append(sep);}const el=document.createElement(href?'a':'span');el.textContent=name;if(href)el.href=href;else el.setAttribute('aria-current','page');nav.append(el);}main.insertBefore(nav,app);
})();


// Optional RUTUBE viewing: no remote player or poster loads until the visitor chooses it.
(function courseVideoEmbed(){
  const matches=[...document.querySelectorAll('.media-row a[href^="https://rutube.ru/video/"],.intro-video a[href^="https://rutube.ru/video/"]')];
  let current=null, serial=0;
  const msg='The player loads from RUTUBE only after you choose to watch; the video provider\'s policies apply during playback.';
  function close(restoreFocus=false){
    if(!current)return;
    const {player,button,cleanup}=current;cleanup?.();player.replaceChildren();player.hidden=true;
    button.setAttribute('aria-expanded','false');button.textContent='Watch here (Russian)';
    current=null;if(restoreFocus)button.focus();
  }
  for(const link of matches){
    const id=link.href.match(/^https:\/\/rutube\.ru\/video\/([0-9a-f]{32})\/?$/i)?.[1];
    const row=link.closest('.media-row,.intro-video');if(!id||!row||row.dataset.embedReady==='1')continue;
    row.dataset.embedReady='1';
    const title=row.querySelector('h2,h3')?.textContent?.trim()||'Video lecture (in Russian)';
    const panel=document.createElement('div');panel.className='course-video-player';panel.id='course-video-'+(++serial);panel.hidden=true;
    const button=document.createElement('button');button.type='button';button.className='btn primary';button.textContent='Watch here (Russian)';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',panel.id);button.title=msg;
    link.classList.remove('primary');link.classList.add('btn');link.textContent='Open on RUTUBE ↗';link.rel='noopener noreferrer';link.target='_blank';
    link.before(button);row.after(panel);
    const notice=document.createElement('small');notice.className='course-video-disclosure';notice.textContent=msg;
    if(row.matches('.intro-video'))button.parentElement.after(notice);
    button.addEventListener('click',()=>{
      if(current?.button===button){close(true);return;}
      close();
      const note=document.createElement('p');note.className='course-video-disclosure';note.textContent='You are watching a Russian-language video in the RUTUBE player.';
      const frame=document.createElement('iframe');frame.title=title;frame.allow='clipboard-write; autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.setAttribute('webkitallowfullscreen','');frame.setAttribute('mozallowfullscreen','');frame.referrerPolicy='strict-origin';frame.src='https://rutube.ru/play/embed/'+id;
      const status=document.createElement('div');status.className='course-video-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='Loading video from RUTUBE. If the picture does not appear, open the original using the link below.';
      const original=document.createElement('a');original.className='btn';original.href=link.href;original.target='_blank';original.rel='noopener noreferrer';original.textContent='Open the full video on RUTUBE ↗';
      const retry=document.createElement('button');retry.type='button';retry.className='btn';retry.textContent='Retry loading';retry.hidden=true;
      let loaded=false, timer;
      function fail(){clearTimeout(timer);status.textContent='The embedded RUTUBE player did not load the picture. Open the original on RUTUBE or try again.';status.hidden=false;frame.hidden=true;retry.hidden=false;}
      function launch(){loaded=false;frame.hidden=false;retry.hidden=true;status.hidden=false;status.textContent='Loading video from RUTUBE. If the picture does not appear, open the original using the link below.';clearTimeout(timer);timer=setTimeout(()=>{if(!loaded)fail();},18000);}
      retry.addEventListener('click',()=>{frame.src='https://rutube.ru/play/embed/'+id;launch();});
      function receive(ev){if(ev.source!==frame.contentWindow||ev.origin!=='https://rutube.ru')return;let info=ev.data;try{if(typeof info==='string')info=JSON.parse(info);}catch{return;}if(!info||typeof info!=='object')return;if(info.type==='player:error'){fail();return;}if(info.type==='player:ready'||info.type==='player:durationChange'||info.type==='player:playStart'){loaded=true;clearTimeout(timer);status.textContent='If you can hear the sound but cannot see the picture, open the original on RUTUBE.';status.hidden=false;frame.hidden=false;retry.hidden=true;}}
      window.addEventListener('message',receive);
      launch();
      const dismiss=document.createElement('button');dismiss.type='button';dismiss.className='btn';dismiss.textContent='Close player';dismiss.addEventListener('click',()=>close(true));
      const actions=document.createElement('div');actions.className='course-video-actions';actions.append(original,retry,dismiss);panel.append(note,status,frame,actions);panel.hidden=false;button.setAttribute('aria-expanded','true');button.textContent='Close player';current={player:panel,button,cleanup:()=>{clearTimeout(timer);window.removeEventListener('message',receive);}};
      panel.scrollIntoView({block:'nearest',behavior:'smooth'});
    });
  }
  document.addEventListener('click',ev=>{const tab=ev.target.closest?.('[data-tab]');if(tab&&tab.dataset.tab!=='videos'&&current?.player.closest('[data-pane="videos"]'))close();});
})();

