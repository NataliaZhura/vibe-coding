(()=>{
 'use strict';
 const roadmap=document.getElementById('roadmap-dialog'),tasks=document.getElementById('tasks-dialog'),serviceDialog=document.getElementById('service-dialog'),detailDialog=document.getElementById('experience-dialog');
 const header=document.querySelector('body>header');
 const open=dialog=>{if(!dialog.open)dialog.showModal()};
 const full=dialog=>{dialog.style.setProperty('--section-width',document.documentElement.clientWidth+'px');open(dialog)};
 function closeMenu(){document.body.classList.remove('menu-open');const t=document.querySelector('.menu-toggle');t.setAttribute('aria-expanded','false');t.setAttribute('aria-label','Открыть меню');document.querySelector('.menu-shade').hidden=true}
 function showTasks(key='recognition'){closeMenu();for(const panel of tasks.querySelectorAll('[data-task-panel]'))panel.hidden=panel.dataset.taskPanel!==key;for(const tab of tasks.querySelectorAll('[data-task-tab]'))tab.setAttribute('aria-selected',String(tab.dataset.taskTab===key));full(tasks);tasks.scrollTop=0}
 let currentDetail=null,detailHistory=[],currentService=null,serviceHistory=[],serviceScroll=0,serviceTrigger=null;
 function renderDetail(id){const t=document.getElementById('detail-'+id);if(!t)return;document.getElementById('experience-content').replaceChildren(t.content.cloneNode(true));currentDetail=id;detailDialog.querySelector('[data-detail-back]').hidden=!detailHistory.length;detailDialog.classList.toggle('contains-full-section',!!detailDialog.querySelector('.detail-section'));detailDialog.scrollTop=0}
 function showDetail(id){if(detailDialog.open)detailHistory.push(currentDetail);else detailHistory=[];renderDetail(id);open(detailDialog)}
 function renderService(id){const d=document.getElementById(id);if(!d||d.tagName!=='DETAILS')return;document.getElementById('service-popup-title').textContent=d.querySelector('summary span').textContent;document.getElementById('service-popup-content').replaceChildren(d.querySelector('.service-body').cloneNode(true));currentService=id;serviceDialog.querySelector('[data-service-back]').hidden=!serviceHistory.length;serviceDialog.scrollTop=0}
 function showService(id){if(serviceDialog.open)serviceHistory.push(currentService);else{serviceHistory=[];const overview=document.querySelector('.services-overview');const fits=overview&&innerWidth>700&&overview.getBoundingClientRect().height<=innerHeight-header.getBoundingClientRect().height;serviceScroll=fits?0:window.scrollY;serviceTrigger=document.getElementById(id)?.querySelector('summary')}renderService(id);open(serviceDialog);window.scrollTo({top:serviceScroll,behavior:'instant'})}
 document.addEventListener('click',e=>{
  const task=e.target.closest('[data-open-tasks]');if(task){e.preventDefault();e.stopPropagation();showTasks(task.dataset.openTasks||'recognition');return}
  const tab=e.target.closest('[data-task-tab]');if(tab){showTasks(tab.dataset.taskTab);return}
  const work=e.target.closest('[data-open-roadmap]');if(work){e.preventDefault();e.stopPropagation();closeMenu();full(roadmap);return}
  const summary=e.target.closest('summary');if(summary&&document.body.classList.contains('services-page')){e.preventDefault();e.stopPropagation();showService(summary.parentElement.id);return}
  const ai=e.target.closest('a[href="#service-ai-tools"]');if(ai&&serviceDialog.contains(ai)){e.preventDefault();showService('service-ai-tools');return}
  const detail=e.target.closest('[data-detail]');if(detail){e.preventDefault();e.stopPropagation();closeMenu();showDetail(detail.dataset.detail);return}
  if(e.target.closest('[data-detail-back]')){const id=detailHistory.pop();if(id)renderDetail(id);return}
  if(e.target.closest('[data-service-back]')){const id=serviceHistory.pop();if(id)renderService(id);return}
  const lead=e.target.closest('[data-lead-form]');if(lead&&(detailDialog.contains(lead)||serviceDialog.contains(lead))){e.preventDefault();open(document.getElementById('lead-modal'));return}
  const page=e.target.closest('a[href="services.html"],a[href="experience.html"]');if(page)for(const d of [roadmap,tasks,detailDialog])if(d.open)d.close();
 },true);
 for(const tab of tasks.querySelectorAll('[data-task-tab]'))tab.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const all=[...tasks.querySelectorAll('[data-task-tab]')],i=all.indexOf(tab),next=all[(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length];showTasks(next.dataset.taskTab);next.focus()});
 serviceDialog.addEventListener('close',()=>{currentService=null;serviceHistory=[];serviceTrigger?.focus({preventScroll:true});window.scrollTo({top:serviceScroll,behavior:'instant'})});detailDialog.addEventListener('close',()=>{currentDetail=null;detailHistory=[]});
 window.addEventListener('resize',()=>{for(const d of [roadmap,tasks])if(d.open)d.style.setProperty('--section-width',document.documentElement.clientWidth+'px')});
 function deepLink(){const hash=location.hash;if(hash==='#work')full(roadmap);if(hash==='#tasks')showTasks();if(document.body.classList.contains('services-page')&&hash.startsWith('#service-')){const d=document.getElementById(hash.slice(1));if(d){d.open=false;showService(d.id)}}}
 window.addEventListener('hashchange',deepLink);deepLink();
})();
