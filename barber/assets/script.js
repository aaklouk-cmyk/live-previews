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

/* barber: price sum, times that fit, style picker, phone bar */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))};
  var f=$('prezzi'),s=$('sum'),m=$('sum-min'),st=$('style'),ch=$('chosen'),err=$('err'),day=$('day'),none=$('noslot'),boxes=all('.row input',f),times=all('.times input',f);
  boxes.forEach(function(b){b.value=b.closest('.row').querySelector('b').textContent});
  function mins(t){t=t.split(':');return t[0]*60+ +t[1]}
  /* a time is offered only if the whole visit ends before the shop closes or stops for lunch */
  function slots(t){var h=SITE.hours[day.options[day.selectedIndex].dataset.i]||[],n=0;times.forEach(function(x){var a=mins(x.value),ok=h.some(function(p){return a>=mins(p[0])&&a+t<=mins(p[1])});x.disabled=!ok;x.parentNode.hidden=!ok;if(ok)n++;else x.checked=false});none.hidden=n>0}
  function sum(){var p=0,t=0;boxes.forEach(function(b){if(b.checked){p+=+b.dataset.price;t+=+b.dataset.min}});s.textContent=p+' '+SITE.cur;m.textContent=t+' '+SITE.msg.min;if(t)err.textContent='';slots(t)}
  /* cut, fade and "both" replace each other; the rest adds up */
  function row(id){return f.querySelector('.row[data-id="'+id+'"] input')}
  function noStyle(){st.value='';ch.hidden=true;all('.pick').forEach(function(x){x.setAttribute('aria-pressed','false')})}
  f.addEventListener('change',function(e){var r=e.target.closest('.row');if(r&&e.target.checked){var id=r.dataset.id,out={cut:['fade','both','kid'],fade:['cut','both','kid'],both:['cut','fade','beard','kid'],beard:['both'],kid:['cut','fade','both']}[id]||[];
    boxes.forEach(function(b){if(out.indexOf(b.closest('.row').dataset.id)>-1)b.checked=false});
    /* a style that needs a fade can't stay with a plain cut: 'both' becomes fade and beard */
    var p=f.ownerDocument.querySelector('.pick[aria-pressed=true]');if(p&&id==='both'&&p.dataset.service==='fade'){row('both').checked=false;row('fade').checked=row('beard').checked=true}else if(p&&(id==='kid'||id==='cut'&&p.dataset.service==='fade'))noStyle()}else if(r&&r.dataset.id!=='beard'&&r.dataset.id!=='neck'&&!row('cut').checked&&!row('fade').checked&&!row('both').checked)noStyle();sum()});
  all('.pick').forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';all('.pick').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed',String(on));
    st.value=on?b.dataset.style:'';ch.hidden=!on;ch.lastElementChild.textContent=st.value;if(on){var t=row(b.dataset.service),was=row('both').checked;if(t&&!t.checked&&!(was&&b.dataset.service==='cut')){if(was)row('beard').checked=true;t.checked=true;t.dispatchEvent(new Event('change',{bubbles:true}))}}})});
  all('[data-who]').forEach(function(a){a.addEventListener('click',function(){$('who').value=a.dataset.who})});
  f.addEventListener('submit',function(e){if(!boxes.some(function(b){return b.checked})){e.preventDefault();e.stopImmediatePropagation();err.textContent=SITE.msg.none;boxes[0].focus({preventScroll:true});err.scrollIntoView({block:'center'})}},true);
  sum();
  /* the phone bar waits while the hero (it has its own button) or the scene is on screen */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-20% 0px -20% 0px'});all('.hero,.cut').forEach(function(x){io.observe(x)})}
})();
