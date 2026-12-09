(function(){
  var EMAIL='zhurnatalia@mail.ru';
  var css='#mf{margin:auto;max-height:calc(100% - 32px);overflow:auto;border:0;padding:0;max-width:520px;width:calc(100% - 32px);background:#F6F1EA;color:#2B2420;box-shadow:0 24px 60px rgba(43,36,32,.35)}'+
  '#mf::backdrop{background:rgba(43,36,32,.55)}'+
  '#mf form{padding:28px 28px 24px;display:grid;gap:14px;font:400 16px/1.5 "Montserrat",system-ui,sans-serif}'+
  '#mf h3{font-family:"Playfair Display",Georgia,serif;font-weight:500;font-size:26px;margin:0}'+
  '#mf p.sub{margin:-6px 0 4px;color:#7A6B60;font-size:14px}'+
  '#mf label{display:grid;gap:6px;font-size:14px;color:#5C4F46}'+
  '#mf input[type=text],#mf textarea{font:inherit;font-size:16px;padding:11px 12px;border:1px solid #D8CBBE;background:#fff;color:#2B2420;border-radius:0;width:100%;box-sizing:border-box}'+
  '#mf textarea{min-height:130px;resize:vertical}'+
  '#mf .ok{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:#7A6B60}'+
  '#mf .ok input{margin-top:3px}'+
  '#mf .ok a{color:inherit}'+
  '#mf .row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:4px}'+
  '#mf .go{min-height:50px;padding:0 26px;border:0;background:#C0895F;color:#fff;font:500 14px/1 "Montserrat",sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}'+
  '#mf .go:disabled{opacity:.45;cursor:default}'+
  '#mf .cp{background:none;border:0;color:#7A6B60;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;padding:0}'+
  '#mf .x{position:absolute;top:10px;right:14px;background:none;border:0;font-size:28px;line-height:1;color:#7A6B60;cursor:pointer}'+
  '#mf .hint{font-size:13px;color:#7A6B60;margin:0}';
  var html='<form method="dialog" novalidate>'+
  '<button type="button" class="x" aria-label="Закрыть">×</button>'+
  '<h3>Написать на почту</h3>'+
  '<p class="sub">Заполните поля — письмо откроется в вашей почте уже готовым, останется нажать «Отправить».</p>'+
  '<label>Как к вам обращаться<input type="text" name="n" autocomplete="name" placeholder="Имя"></label>'+
  '<label>Как с вами связаться<input type="text" name="c" placeholder="Телефон, Telegram или почта"></label>'+
  '<label>Что нужно сделать<textarea name="t" placeholder="Например: нужен отчёт о движении денег для двух компаний, сейчас всё в Excel. Хочу видеть остатки и прогноз на месяц."></textarea></label>'+
  '<label class="ok"><input type="checkbox" name="a"><span>Согласна(ен) на <a href="consent.html" target="_blank">обработку персональных данных</a> по <a href="privacy.html" target="_blank">политике</a></span></label>'+
  '<div class="row"><button type="submit" class="go" disabled>Открыть письмо</button><button type="button" class="cp">Скопировать текст</button></div>'+
  '<p class="hint">Если почта не открылась, скопируйте текст и отправьте его на '+EMAIL+'</p>'+
  '</form>';
  function build(){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var d=document.createElement('dialog');d.id='mf';d.innerHTML=html;document.body.appendChild(d);
    var f=d.querySelector('form'),go=f.querySelector('.go');
    function check(){go.disabled=!(f.a.checked&&f.t.value.trim())}
    f.addEventListener('input',check);f.addEventListener('change',check);
    function body(){return 'Имя: '+f.n.value.trim()+'\nКонтакт: '+f.c.value.trim()+'\n\nЗадача:\n'+f.t.value.trim()}
    f.addEventListener('submit',function(e){e.preventDefault();if(go.disabled)return;
      location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Задача с сайта')+'&body='+encodeURIComponent(body());});
    f.querySelector('.cp').addEventListener('click',function(){
      var b=this;try{navigator.clipboard.writeText(body()).then(function(){b.textContent='Скопировано'},function(){b.textContent='Не получилось скопировать'})}catch(_){b.textContent='Не получилось скопировать'}});
    f.querySelector('.x').addEventListener('click',function(){d.close()});
    d.addEventListener('click',function(e){if(e.target===d)d.close()});
    return d;
  }
  var dlg=null;
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a.btn[href^="mailto:"]');
    if(!a||typeof HTMLDialogElement!=='function')return;
    e.preventDefault();dlg=dlg||build();dlg.showModal();
    var n=dlg.querySelector('input[name=n]');if(n)n.focus();
  });
})();
