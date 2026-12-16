(() => {
const months=[...document.querySelectorAll('#months > details')], q=document.getElementById('q'), outlet=document.getElementById('outlet'), topic=document.getElementById('topic'), format=document.getElementById('format'), report=document.getElementById('qn');
const norm=(x)=>x.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/\s+/g,' ').trim();
const patterns=[/ипотек|кредит|ставк|долг|вклад|банк|облигац/,/налог|ндс|ндфл|пошлин|сбор/,/пенси|пособ|выплат|льгот/,/авто|машин|такси|автокредит|осаго|бензин/,/жкх|коммуналь|тариф|отоплен|квартир|недвижимост/,/зарплат|кадр|занятост|ваканси|рынок труда/,/технолог|нейросет|стартап|инновац|цифров|промышлен|экспорт/];
const rows=months.map(month=>[month,[...month.querySelectorAll('ol > li')].map(el=>({el,src:el.querySelector('.src')?.textContent.trim()??'', title:norm(el.querySelector('.ttl')?.textContent??''), all:norm(el.textContent), type:el.querySelector('[data-publication-type]')?.dataset.publicationType??el.dataset.publicationType??''}))]);
const sources=[...new Set(rows.flatMap(([,xs])=>xs.map(x=>x.src)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
for(const src of sources)outlet.add(new Option(src,src));
function apply() {
  let n=0; const term=norm(q.value);const active=Boolean(term||topic.value||outlet.value||format.checked);
  for(const [month,xs] of rows){let count=0;
    for(const x of xs){const show=(!term||x.all.includes(term))&&(!topic.value||patterns[Number(topic.value)].test(x.title))&&(!outlet.value||outlet.value===x.src)&&(!format.checked||x.type!=='reprint');x.el.hidden=!show;x.el.style.display=show?'':'none';if(show)count++;}
    month.hidden=active&&!count;month.style.display=active&&!count?'none':'';if(active)month.open=Boolean(count);n+=count;
  }
  report.textContent=active?'Найдено: '+n:'';
}
q.addEventListener('input',apply);[outlet,topic,format].forEach(e=>e.addEventListener('change',apply));
document.getElementById('clear-filter').addEventListener('click',()=>{q.value=outlet.value=topic.value='';format.checked=false;apply();months.forEach((m,i)=>m.open=i===0);q.focus();});
function openMonth(id){const m=months.find(x=>'#'+x.id===id);if(!m)return;m.open=true;if(m.hidden){m.hidden=false;m.style.display='';}m.scrollIntoView({block:'start'});}
document.querySelectorAll('.month-links a,.media-bars a').forEach(a=>a.addEventListener('click',e=>{if(q.value||outlet.value||topic.value||format.checked){q.value=outlet.value=topic.value='';format.checked=false;apply();}if(location.hash===a.hash){e.preventDefault();openMonth(a.hash);}}));
window.addEventListener('hashchange',()=>openMonth(location.hash));if(location.hash)openMonth(location.hash);
})();
