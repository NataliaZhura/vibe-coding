"use strict";
const $g=id=>document.getElementById(id);
const fs=GROUP_API, mfmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
const mny=n=>n==null?'—':mfmt.format(n)+' ₽';
const el=(tag,s,cls)=>{const n=document.createElement(tag);if(s!==undefined)n.textContent=s;if(cls)n.className=cls;return n;};
const nums=['annual','prior','workers','staff','variable','fixed','variableVat','fixedVat','inputRate'];
let year=2027;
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
  const state=()=>{prior.disabled=modes.value==='o';vat.disabled=!modes.value.startsWith('u');auto.disabled=!modes.value.startsWith('a');};
  for(const input of f.querySelectorAll('[data-key]')){
   const k=input.dataset.key,v=fieldsValue(row,k);
   if(input.type==='checkbox')input.checked=v;else input.value=v??'';
   input.addEventListener('input',()=>{setField(row,k,input.type==='checkbox'?input.checked:input.value);if(k==='name')title.textContent=row.name||'Компания '+(i+1);state();render();});
  }
  state();
  const del=f.querySelector('[data-remove]');del.disabled=rows.length<2;
  del.addEventListener('click',()=>{rows.splice(i,1);cards(Math.min(i,rows.length-1));render();});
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
function render(){
 $g('report-year').textContent=year;
 const g=fs.group(rows.map((row,i)=>{
  const p=row.plans[year];const out={...p,name:row.name.trim()||'Компания '+(i+1),form:row.form,prior:row.history[year-1],monthly:parse(p.monthly)};
  for(const k of nums){const n=out[k];out[k]=(n===''||n===undefined||n===null)?null:Number(n);}
  return out;
 }),year);
 const totals=$g('totals'),cmp=$g('comparison'),cal=$g('calendar'),warnings=$g('warnings');
 for(const n of [totals,cmp,cal,warnings])n.replaceChildren();
 for(const [title,key] of [['Налог по режимам','tax'],['Сальдо НДС по группе','vat'],['Чистая прибыль','profit']]){
  const n=el('div',undefined,'metric');n.append(el('span',title),el('strong',mny(g.totals?.[key])));totals.append(n);
 }
 if(!g.complete){const n=el('p','Итог не показан: полный расчёт есть по '+g.calculated+' из '+g.companies.length+' компаний. Проверь предупреждения.','notice');warnings.append(n);}
 for(const c of g.companies){
  const tr=el('tr'),name=el('th',undefined,'name');name.scope='row';name.append(el('strong',c.name),el('small',fs.regimes[c.regime]));tr.append(name);
  for(const val of [c.annual,c.estimate?.tax,c.estimate?.vat,c.estimate?.profit])tr.append(el('td',mny(val),'rub'));
  tr.append(el('td',c.calendar||'Не определено','event'+(c.issues.length?' alert':'') ));cmp.append(tr);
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
$g('group-year').addEventListener('change',e=>{year=Number(e.target.value);cards();render();});
$g('add').addEventListener('click',()=>{rows.push(companySeed('','ООО',{2025:'',2026:''},{workers:0,staff:0,variable:0,fixed:0},{workers:0,staff:0,variable:0,fixed:0}));cards(rows.length-1);render();});
$g('print').addEventListener('click',()=>window.print());
const init=new URLSearchParams(location.search).get('year');if(init==='2026'){$g('group-year').value=init;year=2026;}
cards();render();
