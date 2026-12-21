(function(){
  var d=document, root=d.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  var KEY='np_lang';
  function apply(lang){
    root.lang=lang;
    var t=d.querySelector('title');
    if(t&&t.dataset[lang]) d.title=t.dataset[lang];
    var m=d.querySelector('meta[name="description"]');
    if(m&&m.dataset[lang]) m.setAttribute('content',m.dataset[lang]);
    d.querySelectorAll('img[data-alt-'+lang+']').forEach(function(im){im.alt=im.getAttribute('data-alt-'+lang);});
    d.querySelectorAll('[data-set-lang]').forEach(function(b){
      var on=b.getAttribute('data-set-lang')===lang;
      b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
    });
    try{localStorage.setItem(KEY,lang)}catch(e){}
  }
  d.querySelectorAll('[data-set-lang]').forEach(function(b){
    b.addEventListener('click',function(){apply(b.getAttribute('data-set-lang'))});
  });
  apply(root.lang==='ru'?'ru':'en');

  /* ---------- reveals ---------- */
  var els=[].slice.call(d.querySelectorAll('[data-reveal]'));
  if(reduce||!('IntersectionObserver' in window)){
    els.forEach(function(el){el.classList.add('is-in')});
  }else{
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}
      });
    },{rootMargin:'0px 0px -8% 0px',threshold:0.06});
    els.forEach(function(el,i){
      if(!el.style.getPropertyValue('--d')&&!el.hasAttribute('data-d')){
        var k=parseFloat(el.getAttribute('data-delay')||'0');
        if(k) el.style.setProperty('--d',(k*0.09)+'s');
      }
      io.observe(el);
    });
  }

  /* ---------- header + progress ---------- */
  var head=d.querySelector('.site-head'), bar=d.querySelector('.progress');
  function onScroll(){
    var y=window.pageYOffset||root.scrollTop;
    if(head) head.classList.toggle('solid',y>28);
    if(bar){
      var h=d.body.scrollHeight-window.innerHeight;
      bar.style.width=(h>0?(y/h*100):0)+'%';
    }
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* ---------- hero parallax ---------- */
  var heroMedia=d.querySelector('.hero-media');
  if(heroMedia&&!reduce){
    var ticking=false;
    function parallax(){
      var y=window.pageYOffset||0;
      if(y<window.innerHeight*1.2){
        heroMedia.style.transform='translate3d(0,'+(y*0.18)+'px,0)';
      }
      ticking=false;
    }
    window.addEventListener('scroll',function(){
      if(!ticking){ticking=true;requestAnimationFrame(parallax);}
    },{passive:true});
  }

  /* ---------- panels ---------- */
  [].slice.call(d.querySelectorAll('[data-panel-toggle]')).forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.preventDefault();
      var panel=btn.closest('.panel');
      var open=panel.hasAttribute('data-open');
      d.querySelectorAll('.panel[data-open]').forEach(function(p){
        p.removeAttribute('data-open');
        var b=p.querySelector('[data-panel-toggle]'); if(b) b.setAttribute('aria-expanded','false');
      });
      if(!open){panel.setAttribute('data-open','');btn.setAttribute('aria-expanded','true');}
    });
  });

  /* ---------- panel lift = tray height ---------- */
  var panels=[].slice.call(d.querySelectorAll('.panel'));
  function measure(){
    panels.forEach(function(p){
      var tray=p.querySelector('.panel-tray'), pin=p.querySelector('.panel-in');
      if(!tray||!pin) return;
      var h=tray.offsetHeight, ih=pin.offsetHeight, ph=p.offsetHeight;
      if(!h) return;
      var v=h+26;
      if(ph-ih-10<v) v=Math.max(h+6,ph-ih-10);
      p.style.setProperty('--lift',Math.round(v)+'px');
    });
  }
  measure();
  window.addEventListener('load',measure);
  var rt;
  window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(measure,180)},{passive:true});

  /* ---------- lightbox ---------- */
  var links=[].slice.call(d.querySelectorAll('.gallery a[href$=".webp"],.gallery a[href$=".jpg"],.gallery a[href$=".png"]'));
  if(links.length){
    var dlg=d.createElement('dialog');
    dlg.className='lb';
    dlg.innerHTML='<form method="dialog"><button class="lb-close" aria-label="Close">×</button></form>'
      +'<button class="lb-nav prev" aria-label="Previous">‹</button>'
      +'<img alt=""><p class="lb-cap"></p>'
      +'<button class="lb-nav next" aria-label="Next">›</button>';
    d.body.appendChild(dlg);
    var big=dlg.querySelector('img'), cap=dlg.querySelector('.lb-cap'), i=0;
    function show(n){
      i=(n+links.length)%links.length;
      var a=links[i], im=a.querySelector('img');
      big.src=a.getAttribute('href');
      big.alt=im?im.alt:'';
      var fig=a.closest('figure'), fc=fig?fig.querySelector('figcaption'):null, txt='';
      if(fc){
        var sp=fc.querySelector('span[lang="'+root.lang+'"]');
        txt=(sp?sp.textContent:fc.textContent).trim();
      }
      cap.textContent=txt;
    }
    links.forEach(function(a,n){
      a.addEventListener('click',function(e){
        if(e.metaKey||e.ctrlKey||e.shiftKey) return;
        e.preventDefault(); show(n);
        if(dlg.showModal) dlg.showModal();
      });
    });
    dlg.querySelector('.prev').addEventListener('click',function(){show(i-1)});
    dlg.querySelector('.next').addEventListener('click',function(){show(i+1)});
    dlg.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){show(i-1);e.preventDefault();}
      if(e.key==='ArrowRight'){show(i+1);e.preventDefault();}
    });
  }

  /* ---------- cursor glow ---------- */
  if(!reduce&&window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    var g=d.createElement('div'); g.className='glow'; d.body.appendChild(g);
    var tx=0,ty=0,cx=0,cy=0,run=false;
    d.addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;
      if(!run){run=true;requestAnimationFrame(loop);}
      d.body.classList.add('has-cursor');
    },{passive:true});
    function loop(){
      cx+=(tx-cx)*0.12; cy+=(ty-cy)*0.12;
      g.style.transform='translate3d('+cx+'px,'+cy+'px,0)';
      if(Math.abs(tx-cx)>0.5||Math.abs(ty-cy)>0.5){requestAnimationFrame(loop);}else{run=false;}
    }
  }

  /* ---------- A/B switch ---------- */
  var abBtns=d.querySelectorAll('[data-ab]');
  if(abBtns.length){
    function setVariant(v){
      d.body.setAttribute('data-variant',v);
      abBtns.forEach(function(b){
        var on=b.getAttribute('data-ab')===v;
        b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
      });
      try{history.replaceState(null,'','#'+v.toUpperCase())}catch(e){}
    }
    abBtns.forEach(function(b){b.addEventListener('click',function(){setVariant(b.getAttribute('data-ab'))})});
    d.addEventListener('keydown',function(e){
      if(e.key==='1')setVariant('a');
      if(e.key==='2')setVariant('b');
    });
    var h=(location.hash||'').replace('#','').toLowerCase();
    setVariant(h==='b'?'b':'a');
  }
})();
