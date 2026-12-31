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

/* clinic: friendly times, opening line, age guide, request, phone bar */
(function(){
  var d=document,M=SITE.msg;
  function $(s,r){return (r||d).querySelector(s)}function all(s,r){return [].slice.call((r||d).querySelectorAll(s))}
  /* 16:00 becomes 4:00 pm where the language uses twelve hours */
  function t12(s){return M.am?s.replace(/(\d\d):(\d\d)/g,function(_,h,m){h=+h;return (h%12||12)+':'+m+'\u00a0'+(h<12?M.am:M.pm)}):s}
  function span(p){return M.am?p.map(t12).join(' - '):p.join('-')}
  all('[data-open]').forEach(function(e){e.textContent=t12(e.textContent)});
  /* the day as a line, drawn again from the real opening hours (same formula as tools/small.mjs) */
  function X(t){t=t.split(':');return (+t[0]+t[1]/60-8)/16*1000}
  var now=new Date(new Date().toLocaleString('en-US',{timeZone:SITE.tz})),today=(now.getDay()+6)%7;
  all('[data-days]').forEach(function(li){var i=+li.dataset.days,h=SITE.hours[i],p='M-20 120';
    h.forEach(function(s){var x=X(s[0]),y=X(s[1]);p+='H'+(x-26)+'L'+(x-14)+' 134L'+(x+6)+' 14L'+(x+26)+' 62L'+(x+36)+' 44H'+(y-20)+'Q'+y+' 44 '+y+' 64V100Q'+y+' 120 '+(y+20)+' 120'});
    $('path',li).setAttribute('d',p+'H1020');var box=$('.times',li);if(h.length){box.textContent='';h.forEach(function(s){var e=d.createElement('span');if(!M.am||SITE.lang!=='ar')e.className='ltr';e.textContent=span(s);box.appendChild(e)})}
    if(i===today||(i===6&&today<4))li.setAttribute('aria-current','date')});
  all('.ram-t span').forEach(function(e){if(SITE.lang==='ar')e.className='';e.textContent=span(e.textContent.split('-'))});
  all('.ticks span').forEach(function(e){if(M.am){var h=+e.textContent;e.textContent=(h%12||12)+' '+(h%24<12?M.am:M.pm)}});
  /* age guide */
  var ages=all('.ages-row label'),ask=$('#ask');
  function show(id){all('.age').forEach(function(a){a.hidden=a.dataset.id!==id})}
  function person(w,id){var f=null;ages.forEach(function(l){var on=l.dataset.who===w;l.hidden=!on;if(on&&(id?$('input',l).value===id:!f))f=$('input',l)});f.checked=true;show(f.value)}
  person($('[name=g-who]:checked').value,$('[name=g-age]:checked').value);
  $('.guide').addEventListener('change',function(e){if(e.target.name==='g-who')person(e.target.value);else if(e.target.name==='g-age')show(e.target.value)});
  function set(name,id){var x=$('[name='+name+'][data-id='+id+']',ask);if(x)x.checked=true}
  $('#use').addEventListener('click',function(){var a=$('.age:not([hidden])');set('band',a.dataset.band);set('why',a.dataset.why);sync();$('#request').scrollIntoView();$('[name=with]',ask).focus({preventScroll:true})});
  all('[data-with]').forEach(function(a){a.addEventListener('click',function(){set('with',a.dataset.with)})});
  /* samples are taken in the morning only; a day without a morning session can't be asked for in the morning */
  function morning(i){return SITE.hours[i].some(function(s){return +s[0].slice(0,2)<12})}
  function sync(){var lab=$('[name=why][data-id=lab]',ask).checked,am=$('[name=period][data-id=am]',ask),pm=$('[name=period][data-id=pm]',ask),off=[];
    all('[name=day]',ask).forEach(function(x){var no=lab&&!morning(+x.dataset.d);x.disabled=no;if(no){x.checked=false;off.push(x.value)}});
    var day=$('[name=day]:checked',ask);am.disabled=!!day&&!morning(+day.dataset.d);pm.disabled=lab;
    if(lab)am.checked=true;else if(am.disabled)pm.checked=true;
    var note=lab?M.lab+(off.length?' '+M.labOff.replace('%',SITE.lang==='it'?off.join(', ').toLowerCase():off.join(SITE.lang==='ar'?'، ':', ')):''):'',box=$('.lab-note',ask);if(box.textContent!==note)box.textContent=note}
  ask.addEventListener('change',sync);sync();
  /* phone bar: away while the hero or the scene is on screen */
  var bar=$('.bar');if('IntersectionObserver' in window){var seen=new Set(),io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.classList.toggle('away',seen.size>0)},{rootMargin:'-20% 0px -20% 0px'});all('[data-quiet],#request').forEach(function(s){io.observe(s)})}
})();
