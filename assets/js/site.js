(function(){
  var KEY='np_lang';
  function apply(lang){
    document.documentElement.lang=lang;
    var t=document.querySelector('title');
    if(t&&t.dataset[lang]) document.title=t.dataset[lang];
    var d=document.querySelector('meta[name="description"]');
    if(d&&d.dataset[lang]) d.setAttribute('content',d.dataset[lang]);
    document.querySelectorAll('img[data-alt-'+lang+']').forEach(function(im){
      im.alt=im.getAttribute('data-alt-'+lang);
    });
    document.querySelectorAll('[data-set-lang]').forEach(function(b){
      var on=b.getAttribute('data-set-lang')===lang;
      b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
    });
    try{localStorage.setItem(KEY,lang)}catch(e){}
  }
  document.querySelectorAll('[data-set-lang]').forEach(function(b){
    b.addEventListener('click',function(){apply(b.getAttribute('data-set-lang'))});
  });
  apply(document.documentElement.lang==='ru'?'ru':'en');

  // lightbox
  var dlg=document.createElement('dialog');
  dlg.className='lb';
  dlg.innerHTML='<form method="dialog"><button aria-label="Close">×</button></form><img alt="">';
  document.body.appendChild(dlg);
  var big=dlg.querySelector('img');
  document.querySelectorAll('.gallery a[href$=".webp"],.gallery a[href$=".jpg"],.gallery a[href$=".png"]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey) return;
      e.preventDefault();
      big.src=a.getAttribute('href');
      var im=a.querySelector('img');
      big.alt=im?im.alt:'';
      if(dlg.showModal) dlg.showModal();
    });
  });
})();
