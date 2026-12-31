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

/* beauty: shade picker, skin tone, half-hour sum, voucher preview, week chart */
(function(){
  var d=document,root=d.documentElement,$=function(i){return d.getElementById(i)},all=function(s){return [].slice.call(d.querySelectorAll(s))},M=SITE.msg;
  function paint(r){root.style.setProperty('--shade','var(--'+r.dataset.c+')');root.style.setProperty('--on','var(--'+r.dataset.on+')');var v={n:r.value,p:r.dataset.note,t:r.dataset.t};all('[data-shade]').forEach(function(e){e.textContent=v[e.dataset.shade]})}
  all('input[name=shade]').forEach(function(r){r.addEventListener('change',function(){paint(r)})});
  all('input[name=skin]').forEach(function(r){r.addEventListener('change',function(){['','d','l'].forEach(function(k){root.style.setProperty('--skin'+(k?'-'+k:''),'var(--'+r.value+k+')')})})});
  /* a browser that goes back may keep the old choice ticked: paint what is ticked */
  function sync(){var a=d.querySelector('input[name=shade]:checked'),b=d.querySelector('input[name=skin]:checked');if(a)paint(a);if(b)b.dispatchEvent(new Event('change'));sum();times();gift()}
  /* half hours */
  var f=$('richiesta'),box=[].slice.call(f.querySelectorAll('.slot input')),halves=$('halves');
  function sum(){var h=0,p=0;box.forEach(function(b){if(b.checked){h+=+b.dataset.h;p+=+b.dataset.price}});var t=M.dur[h]||(h*30+' '+M.min),m=p+' '+SITE.cur;
    $('dur').textContent=t;$('sum').textContent=m;$('total').value=h?m+SITE.and+t:'';halves.textContent='';for(var i=0;i<Math.max(4,h);i++){var n=d.createElement('i');if(i<h)n.className='f';halves.appendChild(n)}colour();return h}
  /* the colour goes in the message only when a nail gets polish */
  function colour(){var on=box.some(function(b){return b.checked&&b.dataset.polish!==undefined});$('sum-shade').hidden=!on;all('input[name=shade]').forEach(function(r){if(on)r.setAttribute('form','richiesta');else r.removeAttribute('form')})}
  f.addEventListener('change',function(e){if(e.target.closest('.slot')){sum();$('note').textContent=note}});
  var note=$('note').textContent;
  f.addEventListener('submit',function(e){if(!sum()){e.preventDefault();e.stopImmediatePropagation();$('note').textContent=M.none;box[0].focus()}},true);
  /* only the times of day when the studio is open on the chosen day, cut to its hours */
  var day=$('day'),bands=[].slice.call(f.querySelectorAll('input[name=band]')),mins=function(s){s=s.split(':');return s[0]*60+ +s[1]};
  function times(){var H=SITE.hours[+day.options[day.selectedIndex].dataset.i]||[];bands.forEach(function(r){var b=r.dataset.h.split('-'),best=null;H.forEach(function(s){var a=mins(s[0])>mins(b[0])?s[0]:b[0],z=mins(s[1])<mins(b[1])?s[1]:b[1];if(mins(z)-mins(a)>=30)best=a+'-'+z});
    r.closest('label').hidden=!best;if(!best)r.checked=false;else{r.value=r.dataset.n+SITE.and+best;r.nextElementSibling.querySelector('small').textContent=best}})}
  day.addEventListener('change',times);
  /* voucher */
  var g=$('buono');function gift(){[['g-to','g-to-o'],['g-from','g-from-o']].forEach(function(x){var o=$(x[1]);o.textContent=$(x[0]).value.trim()||o.dataset.any});var w=g.querySelector('input[name=worth]:checked');if(w)$('g-v').textContent=w.value}
  g.addEventListener('input',gift);g.addEventListener('change',gift);
  /* week drawn to scale, in half hours */
  var H=SITE.hours,half=function(s){s=s.split(':');return s[0]*2+s[1]/30},a=99,z=0;H.forEach(function(x){x.forEach(function(s){a=Math.min(a,half(s[0]));z=Math.max(z,half(s[1]))})});
  if(z>a){var ol=$('days');ol.style.setProperty('--rows',z-a);ol.classList.add('drawn');all('#days li').forEach(function(li,i){if(!H[i].length)return;var b=li.querySelector('.day-b');b.textContent='';H[i].forEach(function(s){var e=d.createElement('b'),x=d.createElement('span'),y=d.createElement('span');e.className='ltr';var span=(half(s[0])-a+1)+' / '+(half(s[1])-a+1);e.style.gridRow=span;e.style.setProperty('--c',span);x.textContent=s[0];y.textContent=s[1];e.appendChild(x);e.appendChild(y);b.appendChild(e)})})}
  /* the phone bar waits while the hero, the scene or the request is on screen */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-12% 0px -12% 0px'});all('.hero,.scene,.ask').forEach(function(x){io.observe(x)})}
  sync();addEventListener('pageshow',function(e){if(e.persisted)sync()});
})();
