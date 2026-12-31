/* kit: scroll driver, open-now, menu, WhatsApp request. No library. */
var SITE=JSON.parse(document.getElementById('site').textContent);
SITE.and=SITE.lang==='ar'?'\u060c ':', ';
(function(){
  var d=document,list=[].slice.call(d.querySelectorAll('[data-scrolly]')),calm=matchMedia('(prefers-reduced-motion: reduce)');
  var native=!!(window.CSS&&CSS.supports&&CSS.supports('animation-timeline: view()')&&CSS.supports('animation-range: contain')),on=false,busy=false;
  function draw(){busy=false;list.forEach(function(s){var r=s.getBoundingClientRect(),run=r.height-innerHeight;if(r.bottom<-200||r.top>innerHeight+200||run<=0)return;s.style.setProperty('--p',Math.min(1,Math.max(0,-r.top/run)).toFixed(4))})}
  function ask(){if(!busy){busy=true;requestAnimationFrame(draw)}}
  function short(){return innerHeight<520} /* a phone on its side: keep the still page */
  function set(){var still=calm.matches||short();list.forEach(function(s){if(still)s.removeAttribute('data-scroll');else s.setAttribute('data-scroll',native?'native':'js')});
    var need=!still&&!native&&list.length;if(need&&!on)addEventListener('scroll',ask,{passive:true});if(!need&&on)removeEventListener('scroll',ask);on=need;if(need)ask()}
  if(calm.addEventListener)calm.addEventListener('change',set);var wide=innerWidth;addEventListener('resize',function(){if(innerWidth!==wide){wide=innerWidth;set()}});set(); /* width only: a phone keyboard changes the height */
  /* open now, in the shop's own time zone */
  var f=new Intl.DateTimeFormat('en-GB',{timeZone:SITE.tz,weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g={};
  f.forEach(function(x){g[x.type]=x.value});var day=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(g.weekday),now=(g.hour%24)*60+ +g.minute;
  function min(s){s=s.split(':');return s[0]*60+ +s[1]}
  var open=null;(SITE.hours[day]||[]).forEach(function(s){var a=min(s[0]),b=min(s[1]);if(now>=a&&(now<b||b<=a))open=s[1]});(SITE.hours[(day+6)%7]||[]).forEach(function(s){if(min(s[1])<=min(s[0])&&now<min(s[1]))open=s[1]}); /* 16:00 to 01:00 is allowed */
  var next='';if(!open)for(var i=0;i<8&&!next;i++)(SITE.hours[(day+i)%7]||[]).some(function(s){if(i||min(s[0])>now){next=[i,s[0],(day+i)%7];return true}});
  d.querySelectorAll('[data-open]').forEach(function(e){var m=SITE.msg;e.textContent=open?m.open.replace('%',open):(next[0]===0?m.opens:m.opensLater).replace('%',next[1]).replace('#',(m.days||[])[next[2]]||'');e.dataset.open=open?'yes':'no';e.hidden=false});
  d.querySelectorAll('[data-day="'+day+'"]').forEach(function(e){e.setAttribute('aria-current','date')});
  /* a request starts from the next day the shop is open (today if there is still an hour left), after the sample's own script has run */
  setTimeout(function(){for(var i=0,go=-1;i<8&&go<0;i++)if((SITE.hours[(day+i)%7]||[]).some(function(s){var b=min(s[1]);if(b<=min(s[0]))b+=1440;return i||b-now>60}))go=(day+i)%7;
    d.querySelectorAll('form[data-ask]').forEach(function(fm){var mine=[],when=[].filter.call(fm.querySelectorAll('select'),function(s){return [].some.call(s.options,function(o){return 'i' in o.dataset})})[0];if(!when)return;
      /* today: times that are already over can't be asked for */
      function late(){var o=when.options[when.selectedIndex];if(!o||o.dataset.i!==String(day))return;
        fm.querySelectorAll('input[type=radio],select option').forEach(function(x){var m=x.value.replace(/^(\d\d?)-(\d\d?)$/,'$1:00-$2:00').match(/(\d\d?:\d\d)(?:\s*-\s*(\d\d?:\d\d))?$/);if(!m||x.disabled||min(m[2]||m[1])>now+(m[2]?30:0))return;x.disabled=true;mine.push(x);
          if(x.checked){x.checked=false;var n=[].filter.call(fm.querySelectorAll('input[type=radio]'),function(y){return y.name===x.name&&!y.disabled&&!y.closest('[hidden]')&&min((y.value.replace(/^(\d\d?)-(\d\d?)$/,'$2:00').match(/(\d\d?:\d\d)$/)||[0,'24:00'])[1])>now+30})[0];if(n)n.checked=true}
          if(x.selected&&x.parentNode.value===x.value){var q=[].filter.call(x.parentNode.options,function(y){return !y.disabled&&min((y.value.match(/^\d\d?:\d\d$/)||['24:00'])[0])>now})[0];if(q)q.selected=true}});
        /* nothing left today: go to the next open day */
        var all=[].filter.call(fm.querySelectorAll('input[type=radio],select option'),function(x){return x.parentNode!==when&&/^\d\d?(:\d\d)?(-\d\d?(:\d\d)?)?$|, \d\d?:\d\d(-\d\d?:\d\d)?$|\s\d\d?:\d\d-\d\d?:\d\d$/.test(x.value.trim())&&!/^\d\d?$/.test(x.value)});
        if(all.length&&!all.some(function(x){return !x.disabled&&!x.closest('[hidden]')}))for(var i=1;i<8;i++){var t=[].filter.call(when.options,function(y){return y.dataset.i===String((day+i)%7)&&!y.disabled})[0];if(t&&(SITE.hours[(day+i)%7]||[]).length){t.selected=true;when.dispatchEvent(new Event('change',{bubbles:true}));break}}}
      fm.addEventListener('change',function(){mine.forEach(function(x){x.disabled=false});mine=[]},true);fm.addEventListener('change',late);
      if(when.options.length&&'i' in when.options[0].dataset&&when.selectedIndex<1)[].forEach.call(when.options,function(o){if(+o.dataset.i===go&&!o.selected){o.selected=true;when.dispatchEvent(new Event('change',{bubbles:true}))}});late()})},0);
  /* small screen menu */
  var b=d.querySelector('[data-menu]');if(b){var n=d.getElementById(b.getAttribute('aria-controls'));var shut=function(){b.setAttribute('aria-expanded','false');n.removeAttribute('data-on')};
    b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!o));n.toggleAttribute('data-on',!o)});
    n.addEventListener('click',function(e){if(e.target.closest('a'))shut()});d.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.hasAttribute('data-on')){shut();b.focus()}})}
  /* a request form that opens WhatsApp with the message written; the visitor presses send */
  d.querySelectorAll('form[data-ask]').forEach(function(fm){fm.addEventListener('submit',function(e){e.preventDefault();var l=[SITE.msg.hello];
    [].forEach.call(fm.elements,function(x){if(!x.name||x.disabled||x.type==='submit'||((x.type==='radio'||x.type==='checkbox')&&!x.checked)||!x.value.trim())return;var lab=x.dataset.label||(x.labels&&x.labels[0]&&x.labels[0].dataset.t)||x.name;l.push(lab+': '+x.value.trim())});
    var u='https://wa.me/'+SITE.wa+'?text='+encodeURIComponent(l.join('\n'));fm.dataset.sent=u;window.open(u,'_blank','noopener')})});
})();

/* gym: plate calculator, timetable links, price discs, phone bar */
/* >>> drawing, also used by tools/room.mjs for the first picture */
/* one loaded bar seen from the front, in millimetres. list: [{c,dia,th}] from the inside out; fresh: how many plates from the end have just arrived */
function loadSvg(list, fresh, bar){
  var H=500,m=H/2,W=2240,S=655,o='',n=list.length,dy=bar===10?0:0; /* S: half of the grip part */
  function r(k,x,y,w,h,q){return '<rect class="'+k+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+q+'"/>'}
  function sideOf(s){var x=S+34,g='';for(var i=0;i<n;i++){var p=list[i],l=s>0?W/2+x:W/2-x-p.th,e=Math.round(p.th*.34);
      g+='<g class="pl-'+p.c+(i>=n-(fresh||0)?' new'+(s>0?' r':' l'):'')+'">'+r('fc',l,m-p.dia/2,p.th,p.dia,9)+r('rim',s>0?l+p.th-e:l,m-p.dia/2,e,p.dia,7)+r('gl2',l+(s>0?5:p.th-10),m-p.dia/2+22,5,p.dia-44,2.5)+'</g>';x+=p.th+3}
    var c=s>0?W/2+x+2:W/2-x-46;return g+(n?r('st3',c,m-46,44,92,14)+r('st',c+12,m-46,8,92,4):'')}
  o+=r('st',W/2-S-6,m-14,2*S+12,28,14)+r('kn',W/2-420,m-14,300,28,4)+r('kn',W/2+120,m-14,300,28,4);
  [-1,1].forEach(function(s){o+=r('st2',s>0?W/2+S+10:10,m-25,s>0?W/2-S-20:W/2-S-20,50,8)+r('st3',s>0?W/2+S:W/2-S-28,m-40,28,80,10);o+=sideOf(s)});
  return '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true" focusable="false">'+o+'</svg>'}
/* <<< */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))};
  /* ---- calculator */
  var box=d.querySelector('.calc'),inp=$('c-in'),max=+box.dataset.max,step=+box.dataset.step,total=+box.dataset.start,was=0;
  var plates=all('.add',box).map(function(b){return {b:b,kg:+b.dataset.kg,c:b.dataset.c,dia:+b.dataset.dia,th:+b.dataset.th,pairs:+b.dataset.pairs}}).sort(function(a,b){return b.kg-a.kg});
  function bar(){return +box.querySelector('[name=bar]:checked').value}
  function fmt(v){return String(Math.round(v*100)/100).replace('.',SITE.msg.dec)}
  function fit(t){var side=(t-bar())/2,l=[];plates.forEach(function(p){for(var i=0;i<p.pairs&&side>=p.kg-1e-6;i++){l.push(p);side-=p.kg}});return {list:l,rest:side}}
  function put(t,quiet){var b=bar();t=b+Math.round((Math.min(max,Math.max(b,t))-b)/step)*step;if(t>max)t-=step;var f=fit(t),note='';if(f.rest>1e-6){t-=f.rest*2;note=' '+SITE.msg.max.replace('%',fmt(t))}
    total=t;var l=f.list,same=0;while(was&&same<l.length&&was[same]===l[same])same++;
    $('c-bar').innerHTML=loadSvg(l,was?l.length-same:0,b);was=l;$('c-big').textContent=fmt(t);if(!quiet)inp.value=fmt(t);
    $('c-say').innerHTML='<span class="sr">'+fmt(t)+' '+(box.querySelector('.calc-total span').textContent)+'. </span>'+(l.length?'<span>'+SITE.msg.side+':</span> <b class="ltr">'+l.map(function(p){return fmt(p.kg)}).join(' + ')+'</b>':'<b>'+SITE.msg.only+'</b>')+note;
    $('c-less').disabled=t<=b;$('c-more').disabled=t>=max;plates.forEach(function(p){p.b.disabled=t+2*p.kg>max})}
  $('c-less').addEventListener('click',function(){put(total-step)});$('c-more').addEventListener('click',function(){put(total+step)});$('c-clear').addEventListener('click',function(){put(0)});
  plates.forEach(function(p){p.b.addEventListener('click',function(){put(total+2*p.kg)})});
  function read(){return parseFloat(inp.value.replace(',','.').replace(/[^\d.]/g,''))}
  inp.addEventListener('input',function(){var v=read();if(v>=bar()&&v<=max)put(v,true)});
  inp.addEventListener('change',function(){var v=read();put(isNaN(v)?total:v)});
  inp.addEventListener('keydown',function(e){var k={ArrowUp:step,ArrowDown:-step,PageUp:10,PageDown:-10}[e.key];if(k){e.preventDefault();put(total+k)}else if(e.key==='Enter'){e.preventDefault();var v=read();put(isNaN(v)?total:v)}});
  all('[name=bar]',box).forEach(function(r){r.addEventListener('change',function(){put(total)})});
  put(total);
  /* ---- the area of a price disc follows its price, also after the owner changes it */
  var pr=all('[data-eur]'),top=Math.max.apply(0,pr.map(function(x){return +x.dataset.eur}));pr.forEach(function(x){x.style.setProperty('--k',Math.max(.34,Math.sqrt(x.dataset.eur/top)).toFixed(3))});
  /* ---- request: bands follow the opening hours, a plate from the rack fills the form */
  var f=d.querySelector('form[data-ask]'),day=$('day'),bands=all('[name=band]',f);
  function mins(t){t=t.split(':');return t[0]*60+ +t[1]}
  function fitBands(){var h=SITE.hours[day.options[day.selectedIndex].dataset.i]||[];bands.forEach(function(b){var ok=h.some(function(s){return Math.min(mins(b.dataset.b),mins(s[1]))-Math.max(mins(b.dataset.a),mins(s[0]))>=60});b.parentNode.hidden=!ok;b.disabled=!ok;if(!ok)b.checked=false})}
  day.addEventListener('change',fitBands);fitBands();
  all('.slab').forEach(function(a){a.addEventListener('click',function(){[].forEach.call(day.options,function(o){if(o.dataset.i===a.dataset.d)o.selected=true});day.dispatchEvent(new Event('change',{bubbles:true}));
    [].forEach.call($('grp').options,function(o){if(o.dataset.g===a.dataset.g)o.selected=true});var t=mins(a.dataset.t);bands.forEach(function(b){if(!b.disabled&&t>=mins(b.dataset.a)&&t<mins(b.dataset.b))b.checked=true})})});
  /* ---- the phone bar waits while the hero, the scene or the request is on screen */
  var pb=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});pb.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-15% 0px -15% 0px'});all('.hero,.month,.try').forEach(function(x){io.observe(x)})}
})();
