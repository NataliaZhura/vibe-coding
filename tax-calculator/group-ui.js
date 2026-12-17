"use strict";
const $g=id=>document.getElementById(id);
const fs=GROUP_API, mfmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
const mny=n=>n==null?'—':mfmt.format(n)+' ₽';
const el=(tag,s,cls)=>{const n=document.createElement(tag);if(s!==undefined)n.textContent=s;if(cls)n.className=cls;return n;};
const nums=['annual','prior','workers','staff','variable','fixed','variableVat','fixedVat','inputRate'];
let year=2027,companyIndex=0,selectedCell=null;
function budget(o={}){return {annual:'',workers:2,staff:480000,variable:8000000,fixed:3000000,variableVat:50,fixedVat:30,inputRate:22,vatPolicy:'special',monthly:'',regime:'ud',autoOK:false,...o};}
function companySeed(name,form,history,y26,y27){return {name,form,history,plans:{2026:budget(y26),2027:budget(y27)}};}
let rows=[
 companySeed('Компания А · пример','ООО',{2025:19000000,2026:21000000},{annual:21000000},{annual:24000000}),
 companySeed('Компания Б · пример','ИП',{2025:19000000,2026:19000000},{annual:19000000,regime:'up'},{annual:19000000,regime:'up'}),
 companySeed('Компания В · пример','ООО',{2025:'',2026:''},{annual:16000000,regime:'o'},{annual:16000000,regime:'o'})
];
function fieldsValue(row,key){return key==='prior'?row.history[year-1]??'':(key==='name'||key==='form')?row[key]:row.plans[year][key];}
function setField(row,key,value){if(key==='prior')row.history[year-1]=value;else if(key==='name'||key==='form')row[key]=value;else row.plans[year][key]=value;}
function cards(open=0){
 const root=$g('companies');root.replaceChildren();
 rows.forEach((row,i)=>{
  const f=$g('entry').content.cloneNode(true);const card=f.querySelector('.company');
  card.open=i===open;
  const title=f.querySelector('[data-label]');
  title.textContent=row.name||'Компания '+(i+1);
  f.querySelector('[data-prev-year]').textContent=year-1;f.querySelector('[data-this-year]').textContent=year;
  const modes=f.querySelector('[data-key=regime]');
  for(const [value,label] of Object.entries(fs.regimes)){const n=el('option',label);n.value=value;modes.append(n);}
  const prior=f.querySelector('[data-key=prior]'),vat=f.querySelector('[data-key=vatPolicy]'),auto=f.querySelector('[data-key=autoOK]');
  const state=()=>{prior.disabled=false;vat.disabled=!modes.value.startsWith('u');auto.disabled=false;};
  for(const input of f.querySelectorAll('[data-key]')){
   const k=input.dataset.key,v=fieldsValue(row,k);
   if(input.type==='checkbox')input.checked=v;else input.value=v??'';
   input.addEventListener('input',()=>{setField(row,k,input.type==='checkbox'?input.checked:input.value);if(k==='name')title.textContent=row.name||'Компания '+(i+1);state();render();});
  }
  state();
  const del=f.querySelector('[data-remove]');del.disabled=rows.length<2;
  del.addEventListener('click',()=>{rows.splice(i,1);companyIndex=Math.min(companyIndex,rows.length-1);selectedCell=null;cards(Math.min(i,rows.length-1));render();});
  root.append(f);
 });
 $g('n-companies').textContent=String(rows.length);
 $g('add').disabled=rows.length>=20;
}
function parse(line){
 const a=line.trim();if(!a)return null;
 const p=a.split(/\n/).map(x=>x.trim().replace(/[ \u00a0\u202f]/g,'').replace(',','.'));
 return p.map(x=>/^\d+(?:\.\d{1,2})?$/.test(x)?Number(x):NaN);
}
function scenarioName(v){
 const rates=[...new Set(v.rates.filter(n=>n>0))];
 return fs.regimes[v.regime]+' · '+(rates.length?'НДС '+rates.map(n=>n+'%').join(' → '):'без НДС');
}
function renderMatrix(rows,options){
 const selector=$g('matrix-company'),table=$g('matrix-body'),cover=$g('best-card'),detail=$g('matrix-detail');
 const current=options[companyIndex];selector.replaceChildren();table.replaceChildren();cover.replaceChildren();
 rows.forEach((r,i)=>{const o=el('option',r.name);o.value=i;selector.append(o);});
 selector.value=companyIndex;
 if(!current?.best){cover.append(el('p','Пока нет рассчитанных вариантов. Проверь данные и право на выбранные режимы.'));}
 else{
  cover.append(el('span',rows[companyIndex].name+' · '+scenarioName(current.best)),el('strong',mny(current.best.estimate.profit)));
 }
 const labels=['Без НДС','Спецставка 5% / 7%','НДС 22%'];
 current?.matrix.forEach((row,i)=>{
  const tr=el('tr');const name=el('th',labels[i]);name.scope='row';tr.append(name);
  row.forEach((r,j)=>{
   const cell=el('td');
   if(!r){cell.append(el('span','—','empty'));tr.append(cell);return;}
   const cls=r===current.best?'matrix-cell winner':'matrix-cell candidate';
   const btn=el('button',mny(r.estimate.profit),cls);
   btn.type='button';btn.title=scenarioName(r);btn.setAttribute('aria-pressed',String(selectedCell?.[0]===i&&selectedCell?.[1]===j));
   if(r===current.best)btn.append(el('small','Максимум'));
   btn.addEventListener('click',()=>{selectedCell=[i,j];renderMatrix(rows,options);table.rows[i].cells[j+1].querySelector('button')?.focus();});
   cell.append(btn);tr.append(cell);
  });table.append(tr);
 });
 const selected=selectedCell?current?.matrix[selectedCell[0]]?.[selectedCell[1]]:null;
 detail.textContent=selected?scenarioName(selected)+'. Налог за год: '+mny(selected.estimate.tax)+'. Сальдо НДС: '+mny(selected.estimate.vat)+'. '+selected.calendar+'.':'В клетках — чистая прибыль по сценариям. Нажми на сумму, чтобы увидеть налог и НДС. «—» означает, что вариант не рассчитан или неприменим.';
}
function render(){
 $g('report-year').textContent=year;
 const normalized=rows.map((row,i)=>{
  const p=row.plans[year];const out={...p,name:row.name.trim()||'Компания '+(i+1),form:row.form,prior:row.history[year-1],monthly:parse(p.monthly)};
  for(const k of nums){const n=out[k];out[k]=(n===''||n===undefined||n===null)?null:Number(n);}
  return out;
 });
 const g=fs.group(normalized,year);
 const options=normalized.map(row=>fs.alternatives(row,year));
 const useBest=$g("total-mode").value==="best";
 const shown=g.companies.map((c,i)=>useBest?options[i].best:c);
 const count=shown.filter(c=>c?.estimate).length;
 const ready=shown.length>0&&count===shown.length;
 const totalsForView=ready?Object.fromEntries(["tax","vat","profit"].map(k=>[k,shown.reduce((tot,c)=>tot+c.estimate[k],0)])):null;
 $g("printed-mode").textContent="Суммы: "+(useBest?"лучшие расчётные сценарии":"действующие режимы")+". Календарь: действующие режимы." ;
 renderMatrix(normalized,options);
 const totals=$g('totals'),cmp=$g('comparison'),cal=$g('calendar'),warnings=$g('warnings');
 const conclusions=$g('conclusions');
 for(const n of [totals,cmp,cal,warnings,conclusions])n.replaceChildren();
 for(const [title,key] of [['Налог по режимам','tax'],['Сальдо НДС по группе','vat'],['Чистая прибыль','profit']]){
  const n=el('div',undefined,'metric');n.append(el('span',title),el('strong',mny(totalsForView?.[key])));totals.append(n);
 }
 if(!ready){const n=el('p','Итог не показан: полный расчёт есть по '+count+' из '+g.companies.length+' компаний. Проверь предупреждения.','notice');warnings.append(n);}
 for(const [i,c] of g.companies.entries()){
  const v=shown[i];
  const tr=el('tr'),name=el('th',undefined,'name');name.scope='row';name.append(el('strong',c.name),el('small',v?fs.regimes[v.regime]:'Нет доступного сценария'));
  const edit=el('button','К расчёту','table-link');edit.type='button';edit.setAttribute('aria-label','К расчёту: '+c.name);
  edit.addEventListener('click',()=>{companyIndex=i;selectedCell=null;cards(i);render();$g('matrix-title').scrollIntoView({block:'nearest'});});
  name.append(edit);tr.append(name);
  const cost=v?.estimate?v.annual-v.estimate.tax-v.estimate.profit:null;
  tr.append(el('td',mny(c.annual),'rub'),el('td',mny(cost),'rub'));
  const {best,worst,applicable}=options[i];const lead=el('td',best?scenarioName(best):'—','suggestion');tr.append(lead);
  for(const val of [v?.estimate?.tax,v?.estimate?.vat,v?.estimate?.profit])tr.append(el('td',mny(val),'rub'));
  if(best){
   const actualDelta=c.estimate?best.estimate.profit-c.estimate.profit:null;
   const txt=actualDelta>.01?' Прирост к действующему режиму по модели: '+mny(actualDelta)+'.':'';
   const range=applicable.length>1&&best.estimate.profit-worst.estimate.profit>.01?' Разница между лучшим и худшим вариантом: '+mny(best.estimate.profit-worst.estimate.profit)+'.':'';
   conclusions.append(el('li',c.name+': '+scenarioName(best)+'.'+txt+range));
  }else conclusions.append(el('li',c.name+': нет рассчитанного варианта для сравнения.'));
  tr.append(el('td',v?.calendar||'Не определено','event'+(v?.issues?.length?' alert':'') ));cmp.append(tr);
  const cr=el('tr'),cl=el('th',c.name);cl.scope='row';cr.append(cl);
  for(let k=0;k<12;k++){
   const d=k===c.loss?'Утрата':c.loss!==null&&k>c.loss?'—':c.rates[k]==null?'?':c.rates[k]===0?'без НДС':c.rates[k]+'%';
   cr.append(el('td',d,d==='Утрата'?'stop':d.endsWith('%')?'charged':d==='без НДС'?'free':''));
  }
  cal.append(cr);
  if(c.issues.length){const n=el('p',undefined,'notice');n.append(el('strong',c.name+': '),document.createTextNode(c.issues.join(' ')));warnings.append(n);}
 }
}
for(const m of fs.months){const t=el('th',m.slice(0,3));t.title=m;t.scope='col';$g('calendar-head').append(t);}
$g('group-year').addEventListener('change',e=>{year=Number(e.target.value);selectedCell=null;cards(companyIndex);render();});
$g('total-mode').addEventListener('change',render);
$g('matrix-company').addEventListener('change',e=>{companyIndex=Number(e.target.value);selectedCell=null;render();});
$g('add').addEventListener('click',()=>{rows.push(companySeed('','ООО',{2025:'',2026:''},{workers:0,staff:0,variable:0,fixed:0},{workers:0,staff:0,variable:0,fixed:0}));companyIndex=rows.length-1;selectedCell=null;cards(companyIndex);render();});
$g('print').addEventListener('click',()=>window.print());
const init=new URLSearchParams(location.search).get('year');if(init==='2026'){$g('group-year').value=init;year=2026;}
cards();render();
