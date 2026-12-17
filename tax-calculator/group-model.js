"use strict";
const GROUP_API = (() => {
 const base=typeof module==='undefined'?{compute,TAX_YEARS}:require('./model.js');
 const months=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
 const regimes={
  ud:'УСН «Доходы»',up:'УСН «Доходы минус расходы»',ad:'АУСН «Доходы»',ap:'АУСН «Доходы минус расходы»',o:'ОСНО'
 };
 const money=n=>Math.round(n*100)/100;
 const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1e10;
 function period(k,year){return months[k%12]+' '+(year+Math.floor(k/12));}
 function plan(annual, monthly){
  if(monthly&&monthly.length){if(monthly.length!==12||!monthly.every(valid))throw Error('Нужны 12 неотрицательных сумм.');return monthly.map(money);}
  if(!valid(annual))throw Error('Укажи годовой доход или суммы по месяцам.');
  const total=Math.round(annual*100),unit=Math.floor(total/12);
  return Array.from({length:12},(_,i)=>(unit+(i<total%12?1:0))/100);
 }
 function company(row,year){
  const c=base.TAX_YEARS[year]; if(!c)throw Error('Выбери 2026 или 2027 год.');
  const r={name:row.name,regime:row.regime,rates:[],firstVat:null,shift:null,loss:null,calendar:'',estimate:null,issues:[]};
  const warn=s=>r.issues.push(s);
  const isU=row.regime==='ud'||row.regime==='up',isA=row.regime==='ad'||row.regime==='ap',isO=row.regime==='o';
  if(!isU&&!isA&&!isO){warn('Укажи действующий налоговый режим.');return r;}
  const prior=isO?0:row.prior;
  if(!isO&&!valid(prior)){warn('Нет налогового дохода за '+(year-1)+' год.');return r;}
  let sales;try{sales=plan(row.annual,row.monthly);}catch(e){warn(e.message);return r;}
  r.sales=sales; r.annual=money(sales.reduce((a,b)=>a+b,0));
  if(!Number.isInteger(row.workers)||!valid(row.workers)){warn('Проверь численность сотрудников.');return r;}
  if(isU&&row.workers>c.usnWorkers){warn('Превышен лимит численности для УСН. Проверь, с какого месяца утрачено право.');return r;}
  if(isA&&(!row.autoOK||row.workers>c.ausnWorkers||prior>c.ausnLimit)){
   warn('АУСН: проверь регион, численность, доход прошлого года и право на режим.');return r;
  }
  let accumulated=0, gateMonth=null;
  for(let m=0;m<12;m++){
   let rate=0;
   const after=money(accumulated+sales[m]);
   if((isU&&after>c.usnLimit)||(isA&&after>c.ausnLimit)){
    r.loss=m;warn('Лимит '+(isU?'УСН':'АУСН')+' превышен: утрата режима с начала месяца («'+period(m,year)+'»). Налог и НДС после смены режима здесь не рассчитаны.');break;
   }
   if(isO)rate=c.vatNormal;
   if(isU&&(prior>c.exemption||accumulated>c.exemption)){
    if(gateMonth===null)gateMonth=m;
    if(row.vatPolicy==='normal')rate=c.vatNormal;
    if(row.vatPolicy==='special')rate=prior>c.priorLowLimit||accumulated>c.lowLimit?c.vatHigh:c.vatLow;
    if(!rate)rate=null;
   }
   if(rate>0&&r.firstVat===null)r.firstVat=m;
   if(m>0&&rate===c.vatHigh&&r.rates[m-1]===c.vatLow)r.shift=m;
   r.rates.push(rate);accumulated=after;
  }
  if(r.loss!==null){
   r.calendar=(gateMonth===null?'':'НДС с '+period(gateMonth,year)+'; ')+'утрата режима: '+period(r.loss,year);
   return r;
  }
  if(isU){
   if(gateMonth!==null){
    r.calendar=(gateMonth===0?'С января: ':'После превышения: ')+period(gateMonth,year)+(r.firstVat!==null?', '+r.rates[r.firstVat]+'%':' (ставка не выбрана)')+(r.shift!==null?' → '+c.vatHigh+'% с '+period(r.shift,year):'');
    if(r.firstVat===null){warn('Возникает обязанность по НДС. Выбери применимую ставку для расчёта сумм.');return r;}
   } else if(accumulated>c.exemption){
    r.calendar='С января '+(year+1)+' по итогам '+year;
   } else r.calendar='Освобождение весь '+year+' год';
  } else r.calendar=isA?'Без обычного НДС, пока действует АУСН':'Общий НДС с января, если нет отдельной льготы';
  if(![row.variable,row.fixed,row.staff,row.variableVat,row.fixedVat,row.inputRate].every(valid)||[row.variableVat,row.fixedVat,row.inputRate].some(n=>n>100)||(row.workers===0&&row.staff>0)){
   warn('Для расчёта сумм проверь расходы, взносы и доли НДС.');return r;
  }
  const id=isU?(gateMonth===null?row.regime+'0':row.regime+(row.vatPolicy==='normal'?'N':'L')):isO?'oN':row.regime;
  // Unlike the single-company form, group scenarios start from revenue excluding VAT.
  const gross=sales.map((n,k)=>n*(1+r.rates[k]/100));
  const scenario=base.compute({year,form:row.form,prior,revenue:0,monthly:gross,variable:row.variable,variableVat:row.variableVat,fixed:row.fixed,fixedVat:row.fixedVat,staff:row.staff,workers:row.workers,inputRate:row.inputRate,autoOK:row.autoOK,usnOK:true,vatChoiceOK:true,osnoFree:false}).find(x=>x.id===id);
  // A November crossing followed by no December sales can make the old comparison UI hide the VAT scenario.
  const noPostSales=gateMonth!==null&&sales.slice(gateMonth).every(n=>n===0);
  if(noPostSales&&scenario?.reasons?.length){warn('После возникновения обязанности продаж не запланировано. Проверь отдельно возможные вычеты; итог по компании не рассчитан.');return r;}
  if(!scenario||scenario.reasons.length){warn('За этим режимом не получен полный расчёт суммы.');return r;}
  r.estimate={profit:money(scenario.profit),tax:money(scenario.tax),vat:money(scenario.vatTotal)};
  return r;
 }
 function group(rows,year){
  const companies=rows.map(r=>company(r,year)),covered=companies.filter(x=>x.estimate),complete=companies.length>0&&companies.every(x=>x.estimate);
  const totals=complete?Object.fromEntries(['tax','vat','profit'].map(k=>[k,money(covered.reduce((a,x)=>a+x.estimate[k],0))])):null;
  return {companies,totals,complete,calculated:covered.length};
 }
 // Simulations under the same budget. We never change an actual regime selected by the owner.
 function alternatives(row,year){
  const cols=['ud','up','o','ad','ap'], types=['free','special','normal'];
  const matrix=types.map(type=>cols.map(regime=>{
   if(regime==='o'&&type!=='normal'||regime.startsWith('a')&&type!=='free')return null;
   const v=company({...row,regime,vatPolicy:type==='free'?'':type},year);
   if(regime.startsWith('u')){
    const exempt=v.firstVat===null&&v.estimate;
    if((type==='free'&&!exempt)||(type!=='free'&&exempt))return null;
   }
   return v.estimate?{...v,type}:null;
  }));
  const applicable=matrix.flat().filter(Boolean).sort((a,b)=>b.estimate.profit-a.estimate.profit);
  const best=applicable[0]??null,worst=applicable[applicable.length-1]??null;
  return {matrix,best,worst,applicable};
 }
 return {company,group,alternatives,regimes,months,period,plan};
})();
if(typeof module!=='undefined')module.exports=GROUP_API;
