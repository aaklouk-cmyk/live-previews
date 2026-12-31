/* Section library. Section code and prompts live in data/<id>.js and load only when a card comes near the screen. */
var LIBAT=document.currentScript.src.replace(/library\.js.*$/,'');
window.LIB={d:{},w:{},got:function(o){LIB.d[o.id]=o;(LIB.w[o.id]||[]).forEach(function(f){f(o)});LIB.w[o.id]=[]},
  need:function(id,ok,bad){if(LIB.d[id])return ok(LIB.d[id]);if(!LIB.w[id]){LIB.w[id]=[];var s=document.createElement('script');s.src=LIBAT+'data/'+id+'.js';s.onerror=function(){LIB.w[id]=null;s.remove();if(bad)bad()};document.head.appendChild(s)}LIB.w[id].push(ok)}};
(function(){
  var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
  var T=JSON.parse($('#t').textContent),page=document.documentElement.lang,calm=matchMedia('(prefers-reduced-motion: reduce)'),cards=$$('.card');
  /* links inside a preview must not leave it */
  var HOLD='<script>document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("a"))e.preventDefault()})<\/script></body>';
  function doc(html){/* previews load their fonts from this site; the copied code keeps its own link */html=html.replace(/<link[^>]*fonts\.(?:gstatic|googleapis)\.com[^>]*>/g,'').replace('</head>','<link rel="stylesheet" href="'+LIBAT+'fonts.css"></head>');return html.replace(/<\/body>\s*<\/html>\s*$/,function(){return HOLD+'</html>'})}
  function size(f,box,w){var k=box.clientWidth/w;f.style.width=w+'px';f.style.height=Math.ceil(box.clientHeight/k)+'px';f.style.transform='scale('+k+')'}

  function wide(box){return innerWidth<=560?430:1440}

  /* ---- cards ---- */
  function mount(c){if(c.f)return;var box=$('.pv',c),f=c.f=document.createElement('iframe');f.title='';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.inert=true;
    LIB.need(c.dataset.id,function(o){if(c.f!==f)return;size(f,box,wide(box));f.onload=function(){if(c.f===f){f.classList.add('on');hush(f);play()}};f.srcdoc=doc(o[page].code);box.insertBefore(f,box.firstChild)},function(){c.f=null})}
  function drop(c){if(c.f){c.f.remove();c.f=null}}
  /* scroll sections play by themselves while their card is on screen */
  var seen=[],raf=0;
  function tick(t){raf=0;var any=false;seen.forEach(function(c){if(!c.f||!c.f.contentWindow||c.dataset.scroll!=='1')return;try{var w=c.f.contentWindow,run=w.document.documentElement.scrollHeight-w.innerHeight;if(run<40)return;any=true;
      var s=((t-(c.t0||(c.t0=t)))/1000)%14,k=s<1?0:s<7?(s-1)/6:s<8.5?1:s<12.5?1-(s-8.5)/4:0;w.scrollTo(0,run*k)}catch(e){}});if(any&&!still&&!document.hidden&&!vw.open)raf=requestAnimationFrame(tick)}
  /* sections that wait for a finger get a gentle demonstration */
  function next(d,sel){var a=$$(sel,d),i=a.findIndex(function(x){return x.checked||x.getAttribute('aria-pressed')==='true'});if(a.length)a[(i+1)%a.length].click()}
  function slide(d,list,n){var r=$('input[type=range]',d);if(r){r.value=list[n%list.length];r.dispatchEvent(new r.ownerDocument.defaultView.Event('input',{bubbles:true}))}}
  var SHOW={popsicle:function(d){next(d,'input')},loupe:function(d){next(d,'button')},board:function(d){next(d,'button')},day:function(d,n){slide(d,[9,12,16,20,7],n)},wide:function(d,n){slide(d,[20,45,70,95,60],n)}},beat=0;
  setInterval(function(){if(still||calm.matches||vw.open||document.hidden)return;beat++;seen.forEach(function(c){var f=SHOW[c.dataset.id];if(f&&c.f&&c.f.classList.contains('on'))try{f(c.f.contentDocument,beat)}catch(e){}})},2600);
  function hush(f){try{var d=f.contentDocument,x=d.getElementById('hush');if(still&&!x){x=d.createElement('style');x.id='hush';x.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';d.head.appendChild(x)}else if(!still&&x)x.remove()}catch(e){}}
  var still=false,stop=$('.stop');stop.addEventListener('click',function(){still=!still;cards.forEach(function(c){if(c.f)hush(c.f)});$('span',stop).textContent=still?T.go:T.stop;play()});
  function play(){if(!raf&&!calm.matches&&!still)raf=requestAnimationFrame(tick)}
  document.addEventListener('visibilitychange',play);
  if('IntersectionObserver' in window){
    var near=new IntersectionObserver(function(e){e.forEach(function(x){x.isIntersecting?mount(x.target):drop(x.target)})},{rootMargin:'300px 0px'});
    var live=new IntersectionObserver(function(e){e.forEach(function(x){var i=seen.indexOf(x.target);if(x.isIntersecting&&i<0){x.target.t0=0;seen.push(x.target)}if(!x.isIntersecting&&i>=0)seen.splice(i,1)});play()},{threshold:.5});
    cards.forEach(function(c){near.observe(c);live.observe(c)})
  }else cards.forEach(mount);
  var width=innerWidth;addEventListener('resize',function(){if(vw.open)fit();if(innerWidth===width)return;width=innerWidth;cards.forEach(function(c){if(c.f){var b=$('.pv',c);size(c.f,b,wide(b))}})});

  /* ---- filters ---- */
  var on={kind:'all',mood:'all',move:'all'};
  function filter(){var n=0;cards.forEach(function(c){var ok=Object.keys(on).every(function(k){return on[k]==='all'||c.dataset[k]===on[k]});c.hidden=!ok;if(ok)n++});$('.cnt').textContent=T.count[n]||T.count.n.replace('#',n);$('.none').hidden=n>0;
    var plain=Object.keys(on).every(function(k){return on[k]==='all'});cards.forEach(function(c){c.classList.toggle('big',plain&&c.hasAttribute('data-big'));if(c.f&&!c.hidden){var b=$('.pv',c);size(c.f,b,wide(b))}})}
  $$('.chips').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.g){var was=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',!was);on[b.dataset.g]=was?'all':b.value;return filter()}
    on[g.dataset.g]=b.value;$$('button:not([data-g])',g).forEach(function(x){x.setAttribute('aria-pressed',x===b)});filter()})});

  /* ---- copy ---- */
  function old(text){var a=document.createElement('textarea');a.value=text;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;font-size:16px';var host=vw.open?vw:$('.libr');host.appendChild(a);a.focus();a.select();a.setSelectionRange(0,text.length);var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
  function copy(text,b){var back=document.activeElement;function done(ok){if(back&&back.focus)back.focus();say(b,ok)}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(function(){done(true)},function(){done(old(text))});else done(old(text))}
  var note=$('#live');function toast(t,ok){(vw.open?vw:$('.libr')).appendChild(note);note.textContent='';clearTimeout(note.t);setTimeout(function(){note.textContent=t;note.classList.add('on')},40);note.t=setTimeout(function(){note.classList.remove('on')},ok?2400:7000)}
  function say(b,ok){var s=$('span',b);if(!b.dataset.was)b.dataset.was=s.textContent;clearTimeout(b.t);b.classList.toggle('ok',ok);s.textContent=ok?T.copied:T.fail;toast(ok?T.said:T.failsaid,ok);
    b.t=setTimeout(function(){b.classList.remove('ok');s.textContent=b.dataset.was;b.dataset.was=''},2200)}
  $('.grid').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var c=b.closest('.card'),id=c.dataset.id;
    if(b.dataset.copy)LIB.need(id,function(o){copy(o[page][b.dataset.copy],b)},function(){say(b,false)});else show(id,b)});

  /* ---- viewer ---- */
  var vw=$('dialog'),frame=$('.vw__f iframe'),box=$('.vw__f'),stage=$('.vw__s'),cur=null,lang=page,tab='prompt',dev=innerWidth<700?390:1280,from=null;
  function press(sel,v){$$(sel+' button').forEach(function(b){b.setAttribute('aria-pressed',b.value===String(v))})}
  /* never shorter than a real screen of that kind, or the scroll sections would show their still version */
  var pin=false,TALL={390:700,768:960,1280:760};
  function fit(){var k=Math.min(1,stage.clientWidth/dev,pin?stage.clientHeight/TALL[dev]:1),w=Math.round(dev*k);box.style.width=w+'px';box.style.height=stage.clientHeight+'px';box.style.marginLeft=-w/2+'px';frame.style.width=dev+'px';frame.style.height=Math.ceil(stage.clientHeight/k)+'px';frame.style.transform='scale('+k+')'}
  function load(){/* a fresh iframe each time, so nothing lands in the browser history */var n=frame.cloneNode(false);n.srcdoc=doc(cur[lang].code);frame.replaceWith(n);frame=n;text()}
  function text(){var p=$('.vw__p pre');p.textContent=cur[lang][tab];p.scrollTop=0;var b=$('.vw__p .btn');clearTimeout(b.t);b.classList.remove('ok');b.dataset.was='';$('span',b).textContent=T.copy[tab];press('.seg--t',tab)}
  function show(id,b){LIB.need(id,function(o){var c=cards.filter(function(x){return x.dataset.id===id})[0];cur=o;pin=c.dataset.scroll==='1';lang=page;from=b||null;$('.vw__h h2').textContent=$('h2',c).textContent;frame.title=$('h2',c).textContent;$('.vw__n').textContent=c.dataset.note;
      if(!vw.open){if(vw.showModal)vw.showModal();else vw.setAttribute('open','')}document.documentElement.style.overflow='hidden';press('.seg--d',dev);press('.seg--l',lang);fit();load();try{history.replaceState(null,'','#'+id)}catch(e){}},function(){toast(T.gone,false)})}
  function shut(){document.documentElement.style.overflow='';var n=frame.cloneNode(false);n.removeAttribute('srcdoc');frame.replaceWith(n);frame=n;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(from)from.focus();play()}
  vw.addEventListener('close',shut);
  vw.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var g=b.parentNode.dataset.s;
    if(g==='dev'){dev=+b.value;press('.seg--d',dev);fit();load()}else if(g==='lang'){lang=b.value;press('.seg--l',lang);load()}else if(g==='tab'){tab=b.value;text()}
    else if(b.dataset.do==='copy')copy(cur[lang][tab],b);else if(b.dataset.do==='again')load();else if(b.dataset.do==='read'){var o=$('.vw').classList.toggle('read');b.setAttribute('aria-expanded',o);if(!o)fit()}else if(b.dataset.do==='shut'){if(vw.close)vw.close();else{vw.removeAttribute('open');shut()}}});
  var h=location.hash.slice(1);if(cards.some(function(c){return c.dataset.id===h}))show(h);
  filter();
})();
