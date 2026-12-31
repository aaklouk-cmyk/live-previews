(function(){
'use strict';
var L=document.documentElement.lang,A=L==='ar',$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var T=window.PP.t,ROOT=window.PP.root,TOOLS=window.PP.tools,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---- toast + copy ---- */
var toast=$('.toast'),tt;
function say(x){toast.textContent=x;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},3600)}
function copy(text){
  function old(){var a=document.createElement('textarea');a.value=text;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(text).then(function(){return true},function(){return old()});
  return Promise.resolve(old());
}
function pick(){var b=$('.prompt');if(!b)return;var r=document.createRange(),s=getSelection();r.selectNodeContents(b);s.removeAllRanges();s.addRange(r);b.focus({preventScroll:true})}
function done(ok,msg){if(!ok)pick();say(ok?msg:T.nocopy)}
/* ---- saved list, on this device only ---- */
var KEY='pp-saved';
function saved(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function paint(){var s=saved();$$('.sv').forEach(function(b){var on=s.indexOf(b.dataset.s)>=0;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?T.unsave:T.save)});var n=$('.savedn');if(n)n.textContent=s.length?' '+s.length:''}
document.addEventListener('click',function(e){var b=e.target.closest('.sv');if(!b)return;var s=saved(),i=s.indexOf(b.dataset.s);if(i>=0)s.splice(i,1);else s.push(b.dataset.s);try{localStorage.setItem(KEY,JSON.stringify(s))}catch(x){}paint();say(i>=0?T.unsaved:T.saved);if(window.refilter)refilter()});
/* ---- live previews: mount near the screen, drop far away ---- */
function mount(p){if(p.f)return;var s=p.dataset.live;if(/\.mp4$/.test(s)){var v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.src=s;v.style.cssText='position:absolute;inset:0';v.addEventListener('playing',function(){v.style.opacity=1});v.style.opacity=0;p.appendChild(v);p.f=v;var q=v.play();if(q&&q.catch)q.catch(function(){})}
  else{var f=document.createElement('iframe');f.src=s;f.title='';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.opacity=0;f.onload=function(){setTimeout(function(){f.style.opacity=1},500)};p.appendChild(f);p.f=f}}
function drop(p){if(p.f){p.f.remove();p.f=null}}
var still=false;try{still=localStorage.getItem('pp-still')==='1'}catch(e){}
var io,autos=$$('video[data-auto]');
function motion(){$$('.still').forEach(function(b){b.setAttribute('aria-pressed',still)});if(io)$$('[data-live]').forEach(function(p){still?(io.unobserve(p),drop(p)):io.observe(p)});autos.forEach(function(v){if(still||calm)v.pause();else{var q=v.play();if(q&&q.catch)q.catch(function(){})}})}
$$('.still').forEach(function(b){if(calm)b.hidden=true;b.addEventListener('click',function(){still=!still;try{localStorage.setItem('pp-still',still?'1':'0')}catch(e){}motion()})});
if('IntersectionObserver' in window&&!calm){io=new IntersectionObserver(function(es){es.forEach(function(x){x.isIntersecting?mount(x.target):drop(x.target)})},{threshold:.25})}
motion();
/* ---- before / after ---- */
$$('.ba input').forEach(function(r){var b=r.parentNode;function f(){b.style.setProperty('--x',r.value+'%')}r.addEventListener('input',f);f()});
/* ---- sounds ---- */
var au;$$('.snd button').forEach(function(b){b.addEventListener('click',function(){if(au){au.pause();$$('.snd .on').forEach(function(x){x.classList.remove('on')})}au=new Audio(b.dataset.src);b.classList.add('on');au.onended=function(){b.classList.remove('on')};au.play().catch(function(){b.classList.remove('on');say(T.nosound)})})});
/* ---- open a tool ---- */
function openTool(id,text){var t=TOOLS[id],u=t[1];if(t[2]){var q=t[2]+encodeURIComponent(text);if(q.length<7000)u=q}return u}
/* ---- item page ---- */
var box=$('.prompt');
if(box&&window.ITEM){var I=window.ITEM,lang=L,vals={ar:{},en:{}};
  I.vars.forEach(function(v){vals.ar[v.key]=v.ar.def;vals.en[v.key]=v.en.def});
  var parts=function(){return I.p[lang].split(/(\{\{\w+\}\})/)};
  var text=function(){return parts().map(function(x){var m=/^\{\{(\w+)\}\}$/.exec(x);return m?(vals[lang][m[1]]||'').trim()||'['+label(m[1])+']':x}).join('')};
  var label=function(k){var v=I.vars.filter(function(v){return v.key===k})[0];return v?v[lang].label:k};
  var LAT=/[#@%.\-\/]?[A-Za-z0-9][A-Za-z0-9_.\-+\/=:#@×%]*(?: [A-Za-z][A-Za-z0-9_.\-+\/=:]*)*/g;
  var put=function(el,s){if(lang!=='ar'){el.appendChild(document.createTextNode(s));return}var i=0,m;LAT.lastIndex=0;while((m=LAT.exec(s))){var w=m[0].replace(/[.:\-\/=]+$/,'');if(/^\d*$/.test(w))continue;el.appendChild(document.createTextNode(s.slice(i,m.index)));var b=document.createElement('bdi');b.dir='ltr';b.textContent=w;el.appendChild(b);i=m.index+w.length}el.appendChild(document.createTextNode(s.slice(i)))};
  var draw=function(){box.textContent='';box.lang=lang;box.dir=lang==='ar'?'rtl':'ltr';parts().forEach(function(x){var m=/^\{\{(\w+)\}\}$/.exec(x);if(!m)return put(box,x);var k=document.createElement('mark'),v=(vals[lang][m[1]]||'').trim();put(k,v||'['+label(m[1])+']');if(!v)k.className='empty';box.appendChild(k)})};
  var fields=$('.blanks');
  var form=function(){if(!fields)return;fields.textContent='';I.vars.forEach(function(v,n){var d=document.createElement('div');d.className='blank';d.lang=lang;d.dir=lang==='ar'?'rtl':'ltr';var l=document.createElement('label');l.textContent=v[lang].label;l.htmlFor='b'+n;var i=document.createElement('input');i.id='b'+n;i.value=vals[lang][v.key];i.dir='auto';i.autocomplete='off';i.addEventListener('input',function(){vals[lang][v.key]=i.value;draw()});var o=document.createElement('div');o.className='opts';[v[lang].def].concat(v[lang].opts).forEach(function(x){var b=document.createElement('button');b.type='button';b.dir='auto';b.textContent=x;b.addEventListener('click',function(){i.value=vals[lang][v.key]=x;draw()});o.appendChild(b)});d.appendChild(l);d.appendChild(i);d.appendChild(o);fields.appendChild(d)})};
  $$('.seg button').forEach(function(b){b.addEventListener('click',function(){lang=b.value;$$('.seg button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});form();draw()})});
  var blank=function(){return I.vars.some(function(v){return !(vals[lang][v.key]||'').trim()&&I.p[lang].indexOf('{{'+v.key+'}}')>=0})};
  $('.docopy').addEventListener('click',function(){copy(text()).then(function(ok){done(ok,blank()?T.copiedblank:T.copied)})});
  $$('.uses a[data-t]').forEach(function(a){a.addEventListener('click',function(){var x=text();a.href=openTool(a.dataset.t,x);var n=TOOLS[a.dataset.t][0],full=a.href.indexOf('=')>0;copy(x).then(function(ok){if(!ok&&full)return say(T.opened.replace('#',n));done(ok,T.usemsg.replace('#',n))})})});
  form();draw();
}
$$('[data-cmd]').forEach(function(b){b.addEventListener('click',function(){copy(b.dataset.cmd).then(function(ok){done(ok,T.copiedcmd)})})});
/* ---- card copy: loads the text on demand ---- */
var wait=null;
function texts(cb){if(window.PP.p)return cb(true);if(!wait){wait=[];var s=document.createElement('script');s.src=ROOT+L+'/prompts.js';s.onload=function(){wait.forEach(function(f){f(true)});wait=null};s.onerror=function(){wait.forEach(function(f){f(false)});wait=null;s.remove()};document.head.appendChild(s)}wait.push(cb)}
function cardCopy(slug){texts(function(ok){var x=ok&&window.PP.p[slug];if(!x)return say(T.nocopy);copy(x).then(function(k){done(k,T.copied)})})}
if($('[data-copy]')||$('.say'))window.addEventListener('load',function(){setTimeout(function(){texts(function(){})},400)});
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b)cardCopy(b.dataset.copy)});
/* ---- search that understands how people describe what they saw ---- */
var IX=window.PP.ix;
function norm(s){return(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0600-\u06FFa-z0-9]+/g,' ').trim()}
var STOP={};'في من على الي الى عن مع هاد هذا هذه هاي شي اشي انه انو كيف كنت بدي عايز عاوز ابي ابغى فيها فيه يعني زي مثل اللي the a an of to for in on with my i that this it is and how do want like some'.split(' ').forEach(function(w){STOP[norm(w)]=1});
function stem(w){w=w.replace(/^(وال|بال|عال|لل|ال)(?=.{3})/,'').replace(/(ات|ين|ها|يه)$/,function(m,_,o){return o>=3?'':m});return w.replace(/(ing|es|s)$/,function(m,_,o){return o>=3?'':m})}
function toks(s){return norm(s).split(' ').filter(function(w){return w&&!STOP[w]}).map(stem)}
if(IX)IX.forEach(function(x){x.a=toks(x.t);x.b=toks(x.s);x.c=toks(x.d)});
function hit(w,arr){var m=0;for(var i=0;i<arr.length;i++){var y=arr[i];if(y===w)return 1;if(w.length>2&&y.length>2&&(y.indexOf(w)===0||w.indexOf(y)===0))m=Math.max(m,.7);else if(w.length>3&&y.indexOf(w)>0)m=Math.max(m,.45)}return m}
function find(q){var w=toks(q);if(!w.length)return[];return IX.map(function(x){var s=0,n=0;w.forEach(function(k){var v=Math.max(hit(k,x.a)*3,hit(k,x.b)*2.4,hit(k,x.c)*1);if(v>.6)n++;s+=v});return{x:x,s:s*(n/w.length)}}).filter(function(r){return r.s>.9}).sort(function(a,b){return b.s-a.s})}
window.PP.find=find;
var form0=$('.say form');
if(form0){var inp=$('input',form0),rep=$('.reply');
  var answer=function(q){var ul=$('ul',rep),p=$('p',rep);if(!q.trim()){p.textContent=T.hello;ul.textContent='';return}var r=find(q).slice(0,3);p.textContent=r.length?T.found:T.nofound;ul.textContent='';r.forEach(function(o){var x=o.x,li=document.createElement('li');li.className='hit';li.style.setProperty('--g',x.g);var m;if(x.i){m=document.createElement('img');m.src=x.i;m.alt='';m.loading='lazy'}else{m=document.createElement('span');m.className='th'}var a=document.createElement('a');a.href=x.u;a.textContent=x.t;if(x.n){var sm=document.createElement('small');sm.textContent=T.sk;a.appendChild(sm)}li.appendChild(m);li.appendChild(a);if(!x.r){var b=document.createElement('button');b.type='button';b.textContent=T.copy;b.dataset.copy=x.k;b.setAttribute('aria-label',T.copy+': '+x.t);li.appendChild(b)}ul.appendChild(li)})};
  inp.addEventListener('input',function(){answer(inp.value);if(!inp.value.trim()&&q0){q0='';refilter()}});
  form0.addEventListener('submit',function(e){e.preventDefault();answer(inp.value);q0=inp.value;refilter();$('#all').scrollIntoView()});
  $$('.words button').forEach(function(b){b.addEventListener('click',function(){inp.value=b.dataset.q||b.textContent;answer(inp.value);inp.focus({preventScroll:true})})});
}
/* ---- filters ---- */
var q0='',cat='',tested=false,tool='',mine=location.hash==='#saved',cards=$$('#all .card');
window.refilter=function(){if(!cards.length)return;var order=null;if(q0.trim()){order={};find(q0).forEach(function(r,i){order[r.x.k]=i})}
  var s=saved(),n=0,grid=$('#all .grid');
  cards.forEach(function(c){var ok=(!cat||c.dataset.cat===cat)&&(!tested||c.dataset.ok==='1')&&(!tool||(' '+c.dataset.tools+' ').indexOf(' '+tool+' ')>=0)&&(!order||c.dataset.k in order)&&(!mine||s.indexOf(c.dataset.k)>=0);c.hidden=!ok;if(ok)n++});
  if(order)cards.slice().sort(function(a,b){return(order[a.dataset.k]||0)-(order[b.dataset.k]||0)}).forEach(function(c){grid.appendChild(c)});else cards.forEach(function(c){grid.appendChild(c)});
  $('.cnt').textContent=mine?T.mine:(q0.trim()?T.results:cat||tested||tool?T.some:T.all).replace('#',n);var z=$('.none');z.hidden=n>0;if(!n){$('p',z).textContent=mine?T.nomine:T.nothing}
  var cl=$('.clear');cl.hidden=!(cat||tested||tool||q0.trim()||mine)};
if(cards.length){
  $$('button.sw').forEach(function(b){b.addEventListener('click',function(){cat=cat===b.value?'':b.value;$$('button.sw').forEach(function(x){x.setAttribute('aria-pressed',x.value===cat)});refilter()})});
  var tg=$('.tog.t');if(tg)tg.addEventListener('click',function(){tested=!tested;tg.setAttribute('aria-pressed',tested);refilter()});
  var se=$('.pick select');if(se)se.addEventListener('change',function(){tool=se.value;refilter()});
  $('.clear').addEventListener('click',function(){cat=tool=q0='';tested=mine=false;if(location.hash)history.replaceState(null,'',location.pathname);$$('button.sw').forEach(function(x){x.setAttribute('aria-pressed',false)});if(tg)tg.setAttribute('aria-pressed',false);if(se)se.value='';if(form0){$('input',form0).value='';}refilter()});
  addEventListener('hashchange',function(){mine=location.hash==='#saved';refilter();if(mine)$('#all').scrollIntoView()});
  refilter();if(mine)setTimeout(function(){$('#all').scrollIntoView()},60);
  $$('a[href$="#saved"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();history.replaceState(null,'','#saved');mine=true;refilter();$('#all').scrollIntoView()})});
}
paint();
})();
