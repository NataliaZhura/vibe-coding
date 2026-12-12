(()=>{
 'use strict';
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const header=$('body>header');
 if(header&&window.ResizeObserver){new window.ResizeObserver(()=>document.documentElement.style.setProperty('--home-header-height',Math.ceil(header.getBoundingClientRect().height)+'px')).observe(header)}
 const menu=$('.menu-toggle'), nav=$('#primary-menu'), shade=$('.menu-shade');
 function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');document.body.classList.toggle('menu-open',open);shade.hidden=!open;if(open)nav.querySelector('a').focus()}
 menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
 shade.addEventListener('click',()=>{setMenu(false);menu.focus()});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
 const lead=$('#lead-modal'),privacy=$('#privacy-modal'),picture=$('#picture-modal');
 function openModal(dialog){if(!dialog.open)dialog.showModal()}
 $$('[data-lead-form]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();setMenu(false);openModal(lead)}));
 $$('.privacy-open').forEach(a=>a.addEventListener('click',()=>openModal(privacy)));

 const stageModal=$('#stage-modal');
 $$('[data-stage-open]').forEach(button=>button.addEventListener('click',()=>{
  $('#stage-modal-title').textContent=button.dataset.stageTitle;
  stageModal.querySelectorAll('[data-stage-panel]').forEach(panel=>panel.hidden=panel.dataset.stagePanel!==button.dataset.stageOpen);
  openModal(stageModal);
 }));
 $$('dialog').forEach(dialog=>{
  dialog.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dialog.close()));
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
  dialog.addEventListener('close',()=>{if(dialog===lead){$('#consult-form').reset();$('.form-status').textContent=''}});
 });
 $('#consult-form').addEventListener('submit',e=>{
  e.preventDefault();
  if(!e.currentTarget.reportValidity())return;
  $('.form-status').textContent='Поля заполнены. В режиме предпросмотра заявка не отправляется.';
 });
 // Native details remain functional even without JavaScript.
 $$('.service-group').forEach(group=>{
  const details=[...group.querySelectorAll('details')],summaries=details.map(d=>d.querySelector('summary'));
  details.forEach(detail=>detail.addEventListener('toggle',()=>{
   if(!detail.open)return;
   details.forEach(other=>{if(other!==detail)other.open=false});
  }));
  summaries.forEach(s=>s.addEventListener('click',e=>{
   e.preventDefault();
   const detail=s.parentElement,top=s.getBoundingClientRect().top,open=!detail.open;
   details.forEach(other=>{if(other!==detail)other.open=false});
   detail.open=open;
   s.focus({preventScroll:true});
   const delta=s.getBoundingClientRect().top-top;
   if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
  }));
  summaries.forEach((s,i)=>s.addEventListener('keydown',e=>{
   let target=null;if(e.key==='ArrowDown')target=(i+1)%summaries.length;if(e.key==='ArrowUp')target=(i-1+summaries.length)%summaries.length;if(e.key==='Home')target=0;if(e.key==='End')target=summaries.length-1;
   if(target!==null){e.preventDefault();summaries[target].focus()}
   if(e.key==='Escape'){s.parentElement.open=false;s.focus()}
  }));
 });
 $$('.carousel').forEach(carousel=>{
  const slides=[...carousel.querySelectorAll('[data-slide]')],dots=[...carousel.querySelectorAll('[data-dot]')];
  let current=0,start=null;
  function show(index){
   current=(index+slides.length)%slides.length;
   slides.forEach((slide,i)=>{slide.hidden=i!==current});
   dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===current)));
   carousel.querySelector('.slide-status').textContent='Слайд '+(current+1)+' из '+slides.length;
  }
  carousel.querySelector('[data-prev]').addEventListener('click',()=>show(current-1));
  carousel.querySelector('[data-next]').addEventListener('click',()=>show(current+1));
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i)));
  carousel.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();show(e.key==='Home'?0:e.key==='End'?slides.length-1:current+(e.key==='ArrowLeft'?-1:1))}});
  carousel.addEventListener('pointerdown',e=>{start=null;if(e.pointerType==='mouse'||e.target.closest('button,a,input,textarea,summary'))return;start={x:e.clientX,y:e.clientY||0}});
  carousel.addEventListener('pointerup',e=>{if(start){const dx=e.clientX-start.x,dy=(e.clientY||0)-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)show(current+(dx<0?1:-1))}start=null});
  carousel.addEventListener('pointercancel',()=>start=null);show(0);
 });
 const pictures=['photo-biz-jacket.webp','photo-hero-roll.webp'];let imageIndex=0;
 function showImage(i){imageIndex=(i+pictures.length)%pictures.length;picture.querySelector('img').src=pictures[imageIndex]}
 $$('[data-picture]').forEach(b=>b.addEventListener('click',()=>{showImage(pictures.indexOf(b.dataset.picture));openModal(picture)}));
 $('[data-image-prev]').addEventListener('click',()=>showImage(imageIndex-1));
 $('[data-image-next]').addEventListener('click',()=>showImage(imageIndex+1));
 picture.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showImage(imageIndex+(e.key==='ArrowLeft'?-1:1))}});
 const cookie=$('.cookie-notice');
 try{cookie.hidden=localStorage.getItem('zhuna-prototype-cookie')==='accepted'}catch{}
 $('[data-cookie]').addEventListener('click',()=>{cookie.hidden=true;try{localStorage.setItem('zhuna-prototype-cookie','accepted')}catch{}});
 const up=$('.to-top');
 function scrollState(){
  const portfolio=$('#portfolio');let onSlides=false;
  if(portfolio&&window.innerHeight&&portfolio.getBoundingClientRect){const r=portfolio.getBoundingClientRect();onSlides=r.top<window.innerHeight/2&&r.bottom>window.innerHeight/2}
  up.hidden=window.scrollY<350||onSlides;
 }
 window.addEventListener('scroll',scrollState,{passive:true});window.addEventListener('resize',scrollState);scrollState();
 up.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'}));
 // Reveals apply only once an observer is ready, so content remains visible as a fallback.
 if('IntersectionObserver' in window&&!reduced()){
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target)}}),{threshold:.12});
  $$('[data-reveal],.directions>div,.roadmap-grid article,.section-title').forEach(e=>{e.classList.add('reveal-ready');reveal.observe(e)});
 }
 if('IntersectionObserver' in window){
  const active=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)nav.querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+e.target.id))}),{rootMargin:'-20% 0px -55% 0px'});
  $$('main section[id]').forEach(e=>active.observe(e));
 }
 function deepLink(){const id=location.hash.slice(1);const el=id?document.getElementById(id):null;if(el?.tagName==='DETAILS')el.open=true}
 window.addEventListener('hashchange',deepLink);deepLink();
})();
