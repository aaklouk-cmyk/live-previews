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

/* driving school: the road to the licence, the crossings, the request, the phone bar */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))},M=SITE.msg,it=SITE.lang==='it';
  function pair(a){return a.split(',').map(Number)}
  /* euros are written as on the page: 1.340 € or €1,340 */
  var euroFirst=$('outC').textContent.trim().charAt(0)===SITE.cur;
  function euro(t){return euroFirst?SITE.cur+t:t+' '+SITE.cur}
  function money(n){return it?String(n).replace(/\B(?=(\d{3})+$)/g,'.'):String(n).replace(/\B(?=(\d{3})+$)/g,',')}
  /* how far is the licence: the length of each stretch is its number of weeks */
  var far=$('far'),road=$('farRoad'),tw=pair(road.dataset.tw),ww=pair(road.dataset.ww),est=$('est'),chosen=$('chosen'),sel=$('lic');
  function on(n){return far.querySelector('[name='+n+']:checked')}
  function sum(){var l=on('lic').dataset,done=on('theory').value==='1',per=+on('per').value,t=done?[0,0]:tw,g=[Math.ceil(l.lo/per),Math.ceil(l.hi/per)],tot=[t[0]+g[0]+ww[0],t[1]+g[1]+ww[1]],base=(done?+road.dataset.ep:+l.enrol)+ +l.exam,cost=[base+l.lo*l.hour,base+l.hi*l.hour];
    [t,g,ww].forEach(function(p,i){all('.seg')[i].style.setProperty('--w',(p[0]+p[1])/2);$('s'+(i+1)).textContent=p[0]===p[1]?p[0]:p[0]+'-'+p[1];$('s'+(i+1)).nextElementSibling.textContent=p[1]>10?M.many:M.few});road.classList.toggle('done',done);
    $('outW').textContent=tot[0]+'-'+tot[1];$('outH').textContent=+l.min||l.lo+'-'+l.hi;$('outHt').textContent=$('outHt').dataset[+l.min?'law':'usual'];$('outC').textContent=euro(money(cost[0])+'-'+money(cost[1]));
    return [tot[0]+'-'+tot[1]+' '+(tot[1]>10?M.weeks:M.few2),M.perWeek+': '+per,done&&M.theoryDone,$('outC').textContent].filter(Boolean).join(SITE.lang==='ar'?'، ':', ')}
  far.addEventListener('change',sum);far.addEventListener('submit',function(e){e.preventDefault()});sum();
  function pick(id){all('option',sel).forEach(function(o){if(o.dataset.id===id)o.selected=true})}
  function forget(){est.value='';chosen.hidden=true}
  $('farUse').addEventListener('click',function(){est.value=sum();pick(on('lic').value);chosen.hidden=false;chosen.lastElementChild.textContent=est.value});sel.addEventListener('change',forget);
  all('[data-lic]').forEach(function(a){a.addEventListener('click',function(){far.querySelector('[value="'+a.dataset.lic+'"]').checked=true;sum();pick(a.dataset.lic);forget()})});
  /* crossings: the reason shows after an answer */
  all('.cx').forEach(function(c){var why=c.querySelector('.why'),text=why.textContent,left=0;c.classList.add('live');why.textContent='';
    c.addEventListener('click',function(e){var b=e.target.closest('.veh');if(!b||c.classList.contains('ok'))return;var ok=b.dataset.v===c.dataset.right;b.classList.add(ok?'yes':'no');if(ok)c.classList.add('ok');
      why.textContent=(ok?M.yes:M.no)+' '+text;c.classList.add('told')})});
  /* a time band is offered only when the school is open for at least an hour of it */
  var day=$('day'),bands=all('.bands input');function mins(s){s=s.split(':');return s[0]*60+ +s[1]}
  function times(){var h=SITE.hours[day.options[day.selectedIndex].dataset.i]||[];bands.forEach(function(b){var t=b.value.split('-').map(mins),ok=h.some(function(s){return Math.min(t[1],mins(s[1]))-Math.max(t[0],mins(s[0]))>=60});b.disabled=!ok;b.parentNode.hidden=!ok;if(!ok)b.checked=false});
    if(!bands.some(function(b){return b.checked})){var f=bands.filter(function(b){return !b.disabled})[0];if(f)f.checked=true}}
  day.addEventListener('change',times);times();
  var sp=all('[name=speak]'),me={it:0,en:1,ar:2}[SITE.lang];if(sp[me])sp[me].checked=true;
  /* the phone bar steps aside for the hero, the parking scene and the form */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-12% 0px -12% 0px'});all('.hero,.park,.ask').forEach(function(x){io.observe(x)})}
})();
