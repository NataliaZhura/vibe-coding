"use strict";
const STANDARD = {
  usnIncome: 6, usnProfit: 15, usnMinimum: 1, ausnIncome: 8, ausnProfit: 20, ausnMinimum: 3,
  corporate: 25, vatNormal: 22, vatLow: 5, vatHigh: 7, exemption: 20000000, priorLowLimit: 250000000, lowLimit: 272500000,
  osnoQuarterExemption: 2000000, usnLimit: 490500000, ausnLimit: 60000000, usnWorkers: 130, ausnWorkers: 5,
  ausnAccident: 2959, ipFixed: 57390, ipThreshold: 300000, ipAdditional: 1, ipCap: 321818, usnReduction: 50,
  ndfl: [[2400000,13],[5000000,15],[20000000,18],[50000000,20],[null,22]]
};
// 2027: Order No. 732 (USN deflator 1.153); Art. 430; Resolution No. 1663.
const TAX_YEARS = Object.freeze({
  2026: STANDARD,
  2027: Object.freeze({
    ...STANDARD, priorLowLimit: 272500000, lowLimit: 288250000,
    usnLimit: 518850000, ipFixed: 61154, ipCap: 342923, ausnAccident: 3160
  })
});
const sum = a => a.reduce((t,n)=>t+n,0);
const percent = (base,r) => base*r/100;
function ndfl(base,steps) {
  let last=0,tax=0;
  for (const [cap,rate] of steps) {
    const top=Math.min(cap??Infinity,base);
    tax+=percent(Math.max(0,top-last),rate);
    if (cap===null || base<=cap) break;
    last=cap;
  }
  return tax;
}
function compute(i,c=TAX_YEARS[i.year??2026]){
  if(!c)throw new RangeError("Неподдерживаемый год расчёта.");
  const modes=[
    ["ud0","УСН · Доходы","Без НДС","ud","none"],
    ["up0","УСН · Доходы минус расходы","Без НДС","up","none"],
    ["udL","УСН · Доходы","НДС 5% / 7%","ud","special"],
    ["upL","УСН · Доходы минус расходы","НДС 5% / 7%","up","special"],
    ["udN","УСН · Доходы","Общий НДС","ud","normal"],
    ["upN","УСН · Доходы минус расходы","Общий НДС","up","normal"],
    ["o0","ОСНО","Без НДС по освобождению","o","none"],
    ["oN","ОСНО","Общий НДС","o","normal"],
    ["ad","АУСН · Доходы","Без НДС","ad","none"],
    ["ap","АУСН · Доходы минус расходы","Без НДС","ap","none"]
  ];
  const monthly = i.monthly?.length ? i.monthly : Array(12).fill(i.revenue/12);
  const annual = sum(monthly);
  const splitEPS=.005;
  return modes.map(([id,title,sub,taxType,policy])=>{
    const usn=taxType.charAt(0)==="u", auto=taxType.charAt(0)==="a", osno=taxType==="o";
    const result={id,title,sub,reasons:[],rates:[]};
    const reason=x=>result.reasons.push(x);
    if (auto && (!i.autoOK || i.workers>c.ausnWorkers || Math.max(i.prior,annual)>c.ausnLimit+splitEPS)) reason("АУСН недоступна по введённым условиям или право не подтверждено.");
    if (osno && policy==="none" && !i.osnoFree) reason("Освобождение ОСНО по ст. 145 НК РФ не подтверждено.");
    if (usn && (!i.usnOK || i.workers>c.usnWorkers)) reason("Право на УСН не подтверждено или превышен лимит работников.");

    let accumulated=0, vatOut=0, vatIn=0, vCredit=0, fCredit=0, lost=false, obligation=false;
    const netMonth=[], profitMonth=[];
    for(const gross of monthly){
      const reference=Math.max(i.prior,accumulated);
      const vatActive=!usn || reference>c.exemption+splitEPS;
      if(usn && vatActive)obligation=true; let rate=0;
      if(vatActive && policy==="normal") rate=c.vatNormal;
      if(vatActive && policy==="special") rate=(i.prior>c.priorLowLimit+splitEPS || accumulated>c.lowLimit+splitEPS)?c.vatHigh:c.vatLow;
      const net=gross/(1+rate/100);
      if(usn && accumulated+net>c.usnLimit+splitEPS)lost=true;
      accumulated+=net;
      vatOut+=gross-net;
      result.rates.push(rate);
      const recoverable=policy==="normal" && vatActive;
      const proportion=(i.inputRate??c.vatNormal)/(100+(i.inputRate??c.vatNormal));
      const vc=recoverable?percent(i.variable,i.variableVat)*proportion/12:0;
      const fc=recoverable?percent(i.fixed,i.fixedVat)*proportion/12:0;
      vCredit+=vc;fCredit+=fc;vatIn+=vc+fc;
      netMonth.push(net);profitMonth.push(net-i.variable/12-i.fixed/12+vc+fc);
    }
    if(usn && lost)reason("Превышен лимит УСН: переход на ОСНО в течение года этот сценарий не моделирует.");
    if(usn && policy==="none" && obligation) reason("Доход выше порога освобождения УСН; проверь сценарии с НДС.");
    if(usn && policy!=="none" && !result.rates.some((n,k)=>n>0 && monthly[k]>0)) reason("В модели НДС в этом году не начисляется: освобождение действует во все месяцы с продажами.");
    if (usn && policy!=="none" && !i.vatChoiceOK) reason("Право выбирать ставку НДС не подтверждено.");
    if (taxType==="o" && policy==="none" && i.osnoFree &&
        monthly.some((_,k)=>k>=2&&sum(monthly.slice(k-2,k+1))>c.osnoQuarterExemption+splitEPS)) reason("Превышено 2 млн ₽ выручки за три последовательных месяца; сценарий полного освобождения не показан.");
    if(result.reasons.length)return result;
    const net=sum(netMonth), op=sum(profitMonth);
    const staff = auto ? (i.workers>0 ? (i.accident??c.ausnAccident) : 0) : i.staff;
    const baseOne = taxType==="ud"?net:net-(i.variable+i.fixed-vCredit-fCredit)-staff;
    const own = i.form==="ИП"&&!auto?c.ipFixed+Math.min(c.ipCap,percent(Math.max(0,baseOne-c.ipThreshold),c.ipAdditional)):0;
    const earnings=op-staff-own;
    let tax=0,reduction=0,minTax=0;
    if(taxType==="ud"){
      const grossTax=percent(net,c.usnIncome);
      const limit=i.form==="ИП" && i.workers===0 ? grossTax : percent(grossTax,c.usnReduction);
      reduction=Math.min(staff+own,limit); tax=Math.max(0,grossTax-reduction);
    } else if(taxType==="up"){
      minTax=percent(net,c.usnMinimum);tax=Math.max(percent(earnings,c.usnProfit),minTax);
    } else if(osno){
      tax=i.form==="ООО"?percent(Math.max(0,earnings),c.corporate):ndfl(earnings,c.ndfl);
    } else if(taxType==="ad"){
      tax=percent(net,c.ausnIncome);
    } else {
      minTax=percent(net,c.ausnMinimum);
      let taxCarry=0;
      for(let k=0; k<profitMonth.length; k++){
        const pnl=profitMonth[k]-staff/12;
        const adjusted=pnl-taxCarry;
        const regular=percent(Math.max(0,adjusted),c.ausnProfit);
        const minimum=percent(netMonth[k],c.ausnMinimum);
        const due=Math.max(regular,minimum);
        tax+=due;
        // No opening losses. The minimum-tax difference is recognized in the next period, assuming timely payment.
        taxCarry=Math.max(0,-adjusted)+(due-regular);
      }
      result.ausnCarry=taxCarry;
    }
    const rates=[...new Set(result.rates.filter((n,k)=>monthly[k]>0 || policy==="none"))];
    if(policy!=="none"&&rates.length)result.sub=rates.map(n=>n===0?"без НДС":n+"%").join(" → ");
    const vNo=i.variable-percent(i.variable,i.variableVat), fNo=i.fixed-percent(i.fixed,i.fixedVat);
    Object.assign(result,{profit:earnings-tax, net, op, earnings, staff, own, tax, minTax,reduction,
      vatOut,vatIn,vatTotal:vatOut-vatIn, margin:net?100*(earnings-tax)/net:null,
      lines:[
        ["Поступления от покупателей",annual],["Исходящий НДС",vatOut],["Выручка без НДС",net],
        ["Переменные расходы: расходы с входящим НДС, за вычетом принятого НДС",i.variable-vNo-vCredit],
        ["Переменные расходы: без НДС",vNo],["Валовая прибыль",net-i.variable+vCredit],
        ["Постоянные расходы: с входящим НДС, за вычетом принятого НДС",i.fixed-fNo-fCredit],
        ["Постоянные расходы: без НДС",fNo],["Операционная прибыль до взносов",op],
        ["Взносы за сотрудников",staff],["Взносы ИП за себя",own],
        ["Прибыль до налога",earnings],[osno?(i.form==="ИП"?"НДФЛ ИП":"Налог на прибыль ООО"):"Налог по режиму",tax],
        ["Чистая прибыль по модели",earnings-tax], ...(taxType==="ap" ? [["АУСН: остаток убытка и разницы минимального налога",result.ausnCarry]] : []),["Принятый к вычету входящий НДС",vatIn],
        ["Сальдо НДС (отрицательное не означает автоматический возврат)",vatOut-vatIn]
      ]});
    return result;
  });
}
if(typeof module!=="undefined")module.exports={compute,ndfl,STANDARD,TAX_YEARS};
