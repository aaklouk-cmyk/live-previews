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

/* garage: the chosen light goes to the answer and to the request; today's date on the tyre */
(function(){
  var d=document,p=d.getElementById('spie'),sel=d.getElementById('f-light'),lamp=d.getElementById('desk-lamp'),dash=d.getElementById('dash-lamp'),say=d.getElementById('desk-say');
  var start=[say.firstElementChild.textContent,say.lastElementChild.textContent];
  function pick(id,from){
    var a=id&&p.querySelector('[data-ans="'+id+'"]');
    if(a){p.dataset.on=id;var r=p.querySelector('input[value="'+id+'"]');if(r)r.checked=true;
      if(from!==sel)[].forEach.call(sel.options,function(o){if(o.dataset.id===id)o.selected=true});
      lamp.className='desk-lamp '+(a.classList.contains('lamp-red')?'lamp-red':'lamp-amber');lamp.replaceChildren(a.querySelector('.ans-lamp svg').cloneNode(true));
      dash.className='glow '+(a.classList.contains('lamp-red')?'lamp-red':'lamp-amber');dash.replaceChildren(a.querySelector('.ans-lamp svg').cloneNode(true));
      say.firstElementChild.textContent=a.querySelector('h3').textContent;say.lastElementChild.textContent=a.querySelector('.verdict').textContent;
      d.querySelectorAll('.tell a').forEach(function(x){x.classList.toggle('on',x.dataset.light===id)})}
    else{var o=sel.selectedOptions[0];lamp.className='desk-lamp lamp-off';say.firstElementChild.textContent=sel.value?o.textContent:start[0];say.lastElementChild.textContent=sel.value?o.dataset.say||'':start[1]}}
  p.addEventListener('change',function(e){if(e.target.name!=='light')return;pick(e.target.value);
    /* small screens: the answer sits under the grid, bring it into view */
    var a=p.querySelector('.answers'),t=a.getBoundingClientRect().top;if(t>innerHeight*.6)a.scrollIntoView({block:'start'})});
  d.querySelectorAll('[data-light]').forEach(function(a){a.addEventListener('click',function(){pick(a.dataset.light)})});
  sel.addEventListener('change',function(){pick(sel.selectedOptions[0].dataset.id,sel)});
  d.querySelectorAll('[data-job]').forEach(function(a){a.addEventListener('click',function(){var o=sel.querySelector('[data-job="'+a.dataset.job+'"]');if(o)o.selected=true;pick('',sel)})});
  /* the phone bar steps aside while the dashboard or the pinned car is on screen */
  var bar=d.querySelector('.bar'),seen=new Map();
  if(bar&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(e){seen.set(e.target,e.isIntersecting)});
      var away=false;seen.forEach(function(on,el){if(on&&(el.className==='dash'||el.hasAttribute('data-scroll')))away=true});bar.classList.toggle('away',away)},{rootMargin:'-40% 0px 0px 0px'});
    d.querySelectorAll('.dash,.apart').forEach(function(el){io.observe(el)})}
  /* where we are in the tyre year, in the garage's own time zone */
  var g={};new Intl.DateTimeFormat('en-GB',{timeZone:SITE.tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(function(x){g[x.type]=+x.value});
  var k=g.month*100+g.day,s=k>=1015&&k<1115?0:k>=1115||k<=415?1:k<=515?2:3,m=SITE.msg.tyre&&SITE.msg.tyre[s],h=d.getElementById('hand');
  if(m){d.getElementById('hub-k').textContent=m[0];d.getElementById('hub-t').textContent=m[1];
    h.style.setProperty('--a',((Date.UTC(g.year,g.month-1,g.day)-Date.UTC(g.year,0,1))/864e5/365*360).toFixed(1)+'deg');h.hidden=false}
})();
