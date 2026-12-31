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

/* dentist: the tooth map, the phone hint for urgent requests, times that follow the day, and the phone bar */
(function(){
  var d=document,M=SITE.msg,$=function(i){return d.getElementById(i)},teeth=[].slice.call(d.querySelectorAll('.t')),areas=[].slice.call(d.querySelectorAll('[data-area]')),pic=d.querySelector('.map-pic');
  /* 36 = area 3 (lower left), sixth tooth from the middle */
  function name(n){var q=+n[0],t=M.teeth[n[1]-1],f=t.f?1:0;return M.name.replace('{n}',t.n).replace('{j}',M.jaw[q>2?1:0][f]).replace('{s}',M.side[q===1||q===4?0:1][f])}
  function show(num,title,does,say){$('hit-n').textContent=num;$('hit-t').textContent=title;$('hit-sr').textContent=(num?num+SITE.and:'')+title;$('hit-d').textContent=does;$('hit-s').textContent=say}
  function clear(){areas.forEach(function(a){a.setAttribute('aria-pressed','false')});pic.removeAttribute('data-gum');teeth.forEach(function(t){t.classList.remove('z')})}
  function pick(t,focus){clear();teeth.forEach(function(x){x.setAttribute('aria-checked',String(x===t));x.setAttribute('tabindex',x===t?'0':'-1')});var n=t.dataset.t,w=name(n);show(n,w,M.teeth[n[1]-1].d,M.say.replace('#',n).replace('%',w));if(focus)t.focus()}
  teeth.forEach(function(t,i){t.setAttribute('aria-label',t.dataset.t+SITE.and+name(t.dataset.t));t.addEventListener('click',function(){pick(t)});
    /* the list runs once around the mouth: 18 to 28, then 38 to 48. Left and right follow the picture, up and down change jaw */
    t.addEventListener('keydown',function(e){var up=i<16,k=e.key,j=-1;if(k==='ArrowRight')j=up?(i+1)%16:(i===16?31:i-1);else if(k==='ArrowLeft')j=up?(i+15)%16:(i===31?16:i+1);else if(k==='ArrowUp'||k==='ArrowDown')j=31-i;else if(k==='Home')j=0;else if(k==='End')j=31;else if(k==='Enter'||k===' '){e.preventDefault();pick(t);return}
      if(j>-1){e.preventDefault();pick(teeth[j],true)}})});
  areas.forEach(function(a){a.addEventListener('click',function(){var id=a.dataset.area;clear();a.setAttribute('aria-pressed','true');teeth.forEach(function(t){t.setAttribute('aria-checked','false');t.classList.toggle('z',t.dataset.t[0]===id)});
    if(id==='g'){pic.setAttribute('data-gum','');show('',a.textContent,M.gumDoes,M.sayGum)}else show('',a.textContent,M.areaDoes,M.sayArea.replace('%',M.areas[id]))})});
  var u=$('urgent');d.querySelectorAll('[name=reason]').forEach(function(r){r.addEventListener('change',function(){u.hidden=r.dataset.r!=='4'})});
  /* times of day follow the opening hours of the chosen day; with no day chosen the general words come back */
  var day=$('day'),bands=[].slice.call(d.querySelectorAll('[name=band]'));
  bands.forEach(function(b){b._v=b.value;b._h=b.parentNode.querySelector('small').textContent});
  function times(){var i=day.options[day.selectedIndex].dataset.i,h=i==null?null:SITE.hours[+i]||[];
    bands.forEach(function(b){var small=b.parentNode.querySelector('small'),from='',to='',a=b.dataset.from,z=b.dataset.to;
      if(!h){b.parentNode.hidden=false;b.value=b._v;small.textContent=b._h;small.removeAttribute('dir');return}
      h.forEach(function(s){var x=s[0]>a?s[0]:a,y=s[1]<z?s[1]:z;if(x<y){from=from||x;to=y}});
      b.parentNode.hidden=!from;if(!from){b.checked=false;return}
      small.textContent=from+'-'+to;small.dir='ltr';b.value=b._v.replace(b._h,from+'-'+to)})}
  day.addEventListener('change',times);times();
  /* phone bar: out of the way while the opening or the pinned scene is on screen */
  var bar=d.querySelector('.bar'),seen=[];
  if(bar&&window.IntersectionObserver){var io=new IntersectionObserver(function(l){l.forEach(function(e){var k=seen.indexOf(e.target);if(e.isIntersecting&&k<0)seen.push(e.target);if(!e.isIntersecting&&k>-1)seen.splice(k,1)});
      bar.classList.toggle('away',seen.some(function(s){return s.className==='hero'||s.hasAttribute('data-scroll')}))});
    d.querySelectorAll('.hero,.tooth').forEach(function(s){io.observe(s)})}
})();
