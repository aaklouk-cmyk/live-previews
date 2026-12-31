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

/* pilates: spring finder, timetable, request, phone bar */
(function(){
  var d=document,$=function(s){return d.querySelector(s)},all=function(s){return [].slice.call(d.querySelectorAll(s))},M=SITE.msg,form=$('#ask'),A=$('#answer'),now={};
  function fill(t,o){return t.replace(/\{(\w)\}/g,function(_,k){return o[k]})}
  function chip(id,text){$('#f-'+id).value=text;var p=$('#p-'+id);p.hidden=!text;p.firstElementChild.textContent=text}
  all('.picked button').forEach(function(b){b.addEventListener('click',function(){if(b.parentNode.id==='p-slot')noSlot();else chip(b.parentNode.id.slice(2),'');$('#f-class').focus()})});
  function noSlot(){chip('slot','');all('.slot[aria-current]').forEach(function(s){s.removeAttribute('aria-current')})}
  $('#f-class').addEventListener('change',noSlot);all('[name=band]').forEach(function(b){b.addEventListener('change',noSlot)});
  /* spring finder */
  function find(){var e=$('[name=t-exp]:checked'),w=$('[name=t-want]:checked'),t=$('[name=t-week]:checked'),id=e.dataset[w.value],h=$('.hg-'+id);
    now={id:id,plan:fill(M.plan,{w:t.nextElementSibling.textContent,c:t.dataset.cost})};A.dataset.lv=h.dataset.lv;$('#a-name').textContent=h.querySelector('h3').textContent;$('#a-why').textContent=h.querySelector('p').textContent;
    $('#a-cost').textContent=t.dataset.cost+' '+SITE.cur;$('#a-how').textContent=fill(M.how,{n:t.dataset.n,p:t.dataset.pack,e:t.dataset.each})}
  $('.ask').addEventListener('change',find);find();
  function pickClass(id){all('#f-class option').forEach(function(o){o.selected=o.dataset.id===id})}
  $('#a-use').addEventListener('click',function(){noSlot();pickClass(now.id);chip('plan',now.plan)});
  /* days and times that the studio is really open */
  var day=$('#f-day'),bands=all('[name=band]');
  function end(t){var m=+t.slice(0,2)*60+ +t.slice(3)+50;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
  /* each part of the day shows the classes of the chosen day, first start to last end; none that day or closed: it can't be picked */
  function hours(){var i=day.selectedOptions[0].dataset.i,open=SITE.hours[i]||[],l=all('.slot[data-slot="'+i+'"]').map(function(a){return a.dataset.time}).filter(function(t){return open.some(function(s){return s[0]<=t&&s[1]>=end(t)})}).sort();
    bands.forEach(function(b){var m=l.filter(function(t){return t>=b.dataset.from&&t<=b.dataset.to}),x=b.nextElementSibling;b.disabled=!m.length;if(!m.length){b.checked=false;return}var r=m[0]+'-'+end(m[m.length-1]);x.querySelector('i').textContent=r;b.value=x.querySelector('b').textContent+' '+r})}
  day.addEventListener('change',function(){hours();noSlot()});hours();
  all('.slot').forEach(function(a){a.addEventListener('click',function(){all('.slot[aria-current]').forEach(function(s){s.removeAttribute('aria-current')});a.setAttribute('aria-current','true');pickClass(a.dataset.class);
    all('#f-day option').forEach(function(o){o.selected=o.dataset.i===a.dataset.slot});hours();bands.forEach(function(b){b.checked=!b.disabled&&b.dataset.from<=a.dataset.time&&b.dataset.to>=a.dataset.time});
    chip('slot',a.querySelector('b').textContent+(SITE.lang==='ar'?'، ':', ')+day.value+' '+a.dataset.time)})});
  /* today's tab on the phone */
  var t=$('.tt thead [aria-current]');if(t){var r=$('#dy-'+t.dataset.day);if(r)r.checked=true}
  /* phone bar: away while the hero, the scene or the form are on screen */
  var bar=$('#bar');if('IntersectionObserver' in window){var on=[],io=new IntersectionObserver(function(l){l.forEach(function(x){var i=on.indexOf(x.target);if(x.isIntersecting&&i<0)on.push(x.target);if(!x.isIntersecting&&i>-1)on.splice(i,1)});bar.classList.toggle('away',on.length>0)},{rootMargin:'-12% 0px -12% 0px'});all('[data-quiet]').forEach(function(s){io.observe(s)})}
})();
