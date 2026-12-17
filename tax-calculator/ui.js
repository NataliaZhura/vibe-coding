"use strict";
const $=id=>document.getElementById(id);
const currency=n=>Math.round(n).toLocaleString("ru-RU")+"\u00a0₽";
const percentText=n=>n===null?"—":new Intl.NumberFormat("ru-RU",{maximumFractionDigits:1}).format(n)+"%";
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const inputKeys=["workers","prior","revenue","variable","variableVat","fixed","fixedVat","staff","inputRate","accident"];
const flags=["usnOK","vatChoiceOK","autoOK","osnoFree"];
let config=JSON.parse(JSON.stringify(STANDARD));let available=[];
const params=$("settings"), outputError=$("error");
params.value=JSON.stringify(config,null,2);
function parseParams(){
 const x=JSON.parse(params.value);
 for(const k of Object.keys(STANDARD).filter(x=>x!=="ndfl")){
   if(!Number.isFinite(x[k])||x[k]<0)throw Error("Некорректный параметр: "+k);
 }
 if(!(x.exemption<x.priorLowLimit&&x.priorLowLimit<=x.lowLimit&&x.lowLimit<x.usnLimit))throw Error("Проверь порядок лимитов УСН и НДС.");
 for(const k of ["usnIncome","usnProfit","usnMinimum","ausnIncome","ausnProfit","ausnMinimum","corporate","vatNormal","vatLow","vatHigh","ipAdditional","usnReduction"]){
   if(x[k]>100)throw Error("Ставка не может превышать 100%: "+k);
 }
 if(!Array.isArray(x.ndfl)||x.ndfl.length!==5||x.ndfl.some((s,i)=>!Array.isArray(s)||s.length!==2||!Number.isFinite(s[1])||s[1]<0||s[1]>100||(i===4?s[0]!==null:(!Number.isFinite(s[0])||s[0]<=(i?x.ndfl[i-1][0]:0)))))throw Error("Проверь пять ступеней НДФЛ; последний верхний предел должен быть null.");
 return x;
}
function read(){
 const form=$("form"), fd=new FormData(form), i={form:fd.get("form")};
 for(const k of inputKeys)i[k]=Number(fd.get(k));
 for(const k of flags)i[k]=fd.has(k);
 if(i.workers===0&&i.staff>0)throw Error("Взносы за сотрудников введены, но сотрудников указано 0. Исправь одно из полей.");
 const raw=String(fd.get("monthly")).trim();
 if(raw){
  const a=raw.split(/\n/).map(x=>x.trim().replace(/[ \u00a0\u202f]/g,"").replace(",","."));
  if(a.length!==12||a.some(x=>!/^\d+(?:\.\d{1,2})?$/.test(x)||+x>1e10))throw Error("Продажи по месяцам: нужны 12 неотрицательных сумм, по одной в строке.");
  i.monthly=a.map(Number);
 }
 return i;
}
function tr(t){return make("tr",undefined,t)}
function renderPNL(){
 const root=$("pnl");root.replaceChildren();
 const row=available.find(x=>x.id===$("selected").value);
 if(!row)return;
 for(const [label,amount] of row.lines){
  const line=tr(label==="Чистая прибыль по модели"?"winner":"");
  line.append(make("td",label),make("td",currency(amount),"amount"),make("td",percentText(row.net?100*amount/row.net:null),"amount"));
  root.append(line);
 }
}
function run(){
 try{const all=compute(read(),config);
  outputError.textContent="";
  const priorSelection=$("selected").value;
  available=all.filter(x=>!x.reasons.length).sort((a,b)=>b.profit-a.profit);
  const best=available[0], peak=Math.max(1,...available.map(x=>Math.abs(x.profit)));
  const hi=$("highlight"),body=$("rows"),chart=$("chart"),scope=$("excluded"),sel=$("selected");
  hi.replaceChildren();body.replaceChildren();chart.replaceChildren();scope.replaceChildren();sel.replaceChildren();
  if(best){
    hi.append(make("span","Максимальная чистая прибыль по введённым условиям"),make("strong",currency(best.profit)),make("span",best.title+" · "+best.sub));
  } else { hi.append(make("span","Нет доступных сценариев по выбранным условиям.")); }
  for(const row of available){
    const top=best && Math.abs(row.profit-best.profit)<.005;
    const first=make("td",row.title);first.append(make("small",row.sub));
    const t=tr(top?"winner":"");t.append(first,make("td",currency(row.tax),"amount"),make("td",currency(row.vatTotal),"amount"),make("td",currency(row.profit),"amount"));body.append(t);
    const series=make("div",undefined,"series"+(top?" best":""));
    const track=make("div",undefined,"track");const bar=make("span",undefined,"fill"+(row.profit<0?" negative":""));
    bar.style.width=(Math.abs(row.profit)*100/peak)+"%";track.append(bar);
    series.append(make("span",row.title+" · "+row.sub),track,make("b",currency(row.profit)));chart.append(series);
    const opt=make("option",row.title+" · "+row.sub);opt.value=row.id;sel.append(opt);
  }
  if(available.some(x=>x.id===priorSelection))sel.value=priorSelection;
  else if(best)sel.value=best.id;
  const missing=all.filter(x=>x.reasons.length);
  if(missing.length){
    const details=make("details");details.append(make("summary","Почему не вошли другие сценарии ("+missing.length+")"));
    const ul=make("ul");
    for(const x of missing)ul.append(make("li",x.title+" · "+x.sub+": "+x.reasons.join(" ")));
    details.append(ul);scope.append(details);
  }
  renderPNL();
 }catch(e){ outputError.textContent=e.message; }
}
$("form").addEventListener("submit",e=>{e.preventDefault();run()});
$("selected").addEventListener("change",renderPNL);
$("apply").addEventListener("click",()=>{try{config=parseParams();$("setting-error").textContent="";if($("form").reportValidity())run();}catch(e){$("setting-error").textContent=e.message;}});
$("restore").addEventListener("click",()=>{config=JSON.parse(JSON.stringify(STANDARD));params.value=JSON.stringify(config,null,2);$("setting-error").textContent="";if($("form").reportValidity())run();});
run();
