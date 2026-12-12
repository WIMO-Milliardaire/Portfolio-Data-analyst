const root=document.documentElement;
const themeSelect=document.getElementById('theme');
themeSelect.addEventListener('change',()=>{root.dataset.theme=themeSelect.value;localStorage.setItem('portfolio-theme',themeSelect.value)});
const savedTheme=localStorage.getItem('portfolio-theme');if(savedTheme){root.dataset.theme=savedTheme;themeSelect.value=savedTheme;}
const nav=document.getElementById('nav');document.getElementById('menuBtn').addEventListener('click',()=>nav.classList.toggle('open'));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const grid=document.getElementById('projectGrid'), wrap=document.getElementById('projectFormWrap');
document.getElementById('addProjectBtn').addEventListener('click',()=>{wrap.hidden=!wrap.hidden;if(!wrap.hidden)wrap.scrollIntoView({behavior:'smooth',block:'center'})});
document.getElementById('cancelProject').addEventListener('click',()=>{wrap.hidden=true;document.getElementById('projectForm').reset()});
function makeCard(p,i){const card=document.createElement('article');card.className='project-card';const top=document.createElement('div');top.className='project-top';const n=document.createElement('span');n.className='project-number';n.textContent=String(i+1).padStart(2,'0');const typ=document.createElement('span');typ.className='project-type';typ.textContent=p.tool;top.append(n,typ);const art=document.createElement('div');art.className='project-art project-image';if(p.image){const im=document.createElement('img');im.src=p.image;im.alt='Illustration du projet '+p.title;art.append(im)}else{art.classList.add('art-moss');art.innerHTML='<div class="bubble b1"></div><div class="bubble b2"></div><div class="bubble b3"></div><div class="axis-x"></div><div class="axis-y"></div>';}const cap=document.createElement('span');cap.className='art-caption';cap.textContent='NOUVELLE ÉTUDE';art.append(cap);const content=document.createElement('div');content.className='project-content';const h=document.createElement('h3');h.textContent=p.title;const d=document.createElement('p');d.textContent=p.description;const tags=document.createElement('div');tags.className='tags';[p.tool,...(p.tags||'').split(',').map(x=>x.trim()).filter(Boolean)].forEach(t=>{const s=document.createElement('span');s.textContent=t;tags.append(s)});content.append(h,d,tags);if(p.link){const a=document.createElement('a');a.className='project-link';a.href=p.link;a.target='_blank';a.rel='noopener';a.textContent='Voir le projet ↗';content.append(a)}card.append(top,art,content);return card}
function renderSaved(){let projects=[];try{projects=JSON.parse(localStorage.getItem('extra-projects')||'[]')}catch(e){}projects.forEach((p,i)=>grid.append(makeCard(p,i+2)))}
renderSaved();
document.getElementById('projectForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const p={title:f.get('title').trim(),tool:f.get('tool'),description:f.get('description').trim(),link:f.get('link').trim(),image:f.get('image').trim(),tags:f.get('tags').trim()};let all=[];try{all=JSON.parse(localStorage.getItem('extra-projects')||'[]')}catch(e){}all.push(p);localStorage.setItem('extra-projects',JSON.stringify(all));grid.append(makeCard(p,all.length+1));e.currentTarget.reset();wrap.hidden=true;grid.lastElementChild.scrollIntoView({behavior:'smooth',block:'center'})});

// Interactive chart — sample values are illustrative demo data only.
(()=>{
 const datasets={
  week:{labels:['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'],volume:[920,1120,1050,1580,1720,2160,2480],delay:[18,24,21,32,28,37,42]},
  month:{labels:['S1','S2','S3','S4','S5','S6','S7','S8'],volume:[760,980,920,1320,1190,1760,2130,2480],delay:[14,19,17,25,23,31,35,42]},
  year:{labels:['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'],volume:[640,780,930,860,1120,1280,1190,1510,1720,1930,2210,2480],delay:[12,15,18,16,22,25,23,29,31,35,38,42]}
 };
 const svg=document.getElementById('interactiveChart');if(!svg)return;
 const line=document.getElementById('chartLine'),area=document.getElementById('chartArea'),points=document.getElementById('chartPoints'),labels=document.getElementById('chartLabels'),tip=document.getElementById('chartTooltip');
 let period='week',metric='volume';
 const ns='http://www.w3.org/2000/svg';
 function el(tag,attrs){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n}
 function render(){
  const d=datasets[period],values=d[metric],max=metric==='volume'?3000:50,min=0;
  const left=10,right=748,top=22,bottom=222,step=(right-left)/(values.length-1);
  const coords=values.map((v,i)=>[left+i*step,bottom-(v-min)/(max-min)*(bottom-top)]);
  const path=coords.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ');
  line.setAttribute('d',path);area.setAttribute('d',path+` L ${right} ${bottom} L ${left} ${bottom} Z`);
  points.replaceChildren();labels.replaceChildren();
  coords.forEach(([x,y],i)=>{
   const c=el('circle',{cx:x,cy:y,r:5,class:'chart-point','data-index':i,tabindex:0,role:'img','aria-label':`${d.labels[i]} : ${values[i]}`});
   const show=()=>{tip.hidden=false;tip.textContent=`${d.labels[i]} · ${metric==='volume'?values[i].toLocaleString('fr-FR')+' observations':values[i]+' points d’indice'}`};
   c.addEventListener('mouseenter',show);c.addEventListener('focus',show);c.addEventListener('mouseleave',()=>tip.hidden=true);c.addEventListener('blur',()=>tip.hidden=true);
   points.append(c);
   const t=el('text',{x,y:248,class:'chart-xlabel'});t.textContent=d.labels[i];labels.append(t);
  });
  document.getElementById('statTitle').textContent=metric==='volume'?'VOLUME TOTAL':'INDICE DE TENDANCE';
  document.getElementById('statValue').textContent=metric==='volume'?values[values.length-1].toLocaleString('fr-FR'):values[values.length-1]+' pts';
  document.getElementById('statCaption').textContent=metric==='volume'?'+12,8 % sur la période':'Progression illustrative';
  document.getElementById('statUnit').textContent=metric==='volume'?'Observations':'Indice (démo)';
  document.getElementById('legendText').textContent=metric==='volume'?"Volume d'observations":'Indice de tendance';
  line.style.animation='none';void line.getBoundingClientRect();line.style.animation='';
  tip.hidden=true;
 }
 document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.period;document.querySelectorAll('[data-period]').forEach(x=>x.classList.toggle('active',x===b));render()}));
 document.querySelectorAll('[data-metric]').forEach(b=>b.addEventListener('click',()=>{metric=b.dataset.metric;document.querySelectorAll('[data-metric]').forEach(x=>x.classList.toggle('active',x===b));render()}));
 render();
})();
