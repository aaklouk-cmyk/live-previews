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

/* trattoria: shapes into the request, the strip of today, pasta by weight, phone bar */
(function(){
  var d=document,M=SITE.msg,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))};
  /* a shape from the plate goes into the table request, and shows there as ticked */
  function mark(){all('[data-pick]').forEach(function(c){all('[data-add="'+c.dataset.pick+'"]').forEach(function(a){a.toggleAttribute('data-on',c.checked)})})}
  all('[data-add]').forEach(function(a){a.addEventListener('click',function(e){var c=d.querySelector('[data-pick="'+a.dataset.add+'"]');if(!c.checked){e.preventDefault();c.checked=true;mark()}})});
  all('[data-pick]').forEach(function(c){c.addEventListener('change',mark)});mark();
  /* the week: one strip open at a time, today first */
  var list=d.querySelector('.strips'),strips=all('.strip'),today=strips.filter(function(s){return s.hasAttribute('aria-current')})[0]||strips[1];
  function open(s){strips.forEach(function(x){var on=x===s;x.toggleAttribute('data-on',on);x.querySelector('button').setAttribute('aria-expanded',String(on))})}
  strips.forEach(function(s,i){var h=s.querySelector('h3'),b=d.createElement('button'),m=s.querySelector('.d-more');b.type='button';m.id='day-'+i;b.setAttribute('aria-controls',m.id);while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);s.addEventListener('click',function(){open(s)})});
  list.setAttribute('data-live','');open(today);
  /* only the times the kitchen is open that day */
  function mins(t){t=t.split(':');return t[0]*60+ +t[1]}
  function fits(day,v){var a=v.split('-');return (SITE.hours[day.options[day.selectedIndex].dataset.i]||[]).some(function(h){return mins(a[0])>=mins(h[0])&&mins(a[1])<=mins(h[1])})}
  var td=$('t-day'),times=all('#ask [name=time]');function slots(){times.forEach(function(x){var ok=fits(td,x.value);x.disabled=!ok;x.parentNode.hidden=!ok;if(!ok)x.checked=false})}
  td.addEventListener('change',slots);slots();
  var hd=$('h-day'),ht=$('h-time');function pick(){all('option',ht).forEach(function(o){var ok=fits(hd,o.value);o.disabled=!ok;o.hidden=!ok});if(ht.selectedOptions[0]&&ht.selectedOptions[0].disabled){var f=all('option',ht).filter(function(o){return !o.disabled})[0];if(f)f.selected=true}}
  hd.addEventListener('change',pick);pick();
  /* pasta by weight: grams for the people at the table, one portion drawn for each */
  var n=$('h-n'),tray=$('tray'),kinds=all('[name=kind]'),what=$('h-what');
  function money(v){return v.toFixed(2).replace('.',M.dec)+' '+SITE.cur}
  function weigh(){var k=kinds.filter(function(x){return x.checked})[0],q=Math.max(1,Math.min(12,Math.round(+n.value)||1)),g=q*k.dataset.g,w=g>=1000?String(g/1000).replace('.',M.dec)+' '+M.kg:g+' '+M.g,e=money(g/1000*k.dataset.kg);
    $('h-g').textContent=w;$('h-e').textContent=e;$('h-sum').value=w+SITE.and+e;what.value=k.dataset.n;
    all('li',tray).forEach(function(li,i){li.toggleAttribute('data-on',i<q);var im=li.firstChild,u=im.getAttribute('src').replace(/[^/]+$/,k.value+'.svg');if(im.getAttribute('src')!==u)im.src=u})}
  tray.parentNode.setAttribute('data-live','');kinds.forEach(function(x){x.addEventListener('change',weigh)});n.addEventListener('input',weigh);n.addEventListener('change',function(){n.value=Math.max(1,Math.min(12,Math.round(+n.value)||1));weigh()});
  all('[data-step]').forEach(function(b){b.hidden=false;b.addEventListener('click',function(){n.value=Math.max(1,Math.min(12,(+n.value||1)+ +b.dataset.step));weigh()})});weigh();
  /* the round table is laid for the people you say */
  var round=$('tondo'),seats=all('i',round);function lay(){var g=d.querySelector('#ask [name=guests]:checked'),q=g?+g.value:4;round.style.setProperty('--n',q);seats.forEach(function(s,i){s.toggleAttribute('data-on',i<q)})}
  round.setAttribute('data-live','');all('#ask [name=guests]').forEach(function(x){x.addEventListener('change',lay)});lay();
  /* the radio of the shape is only for the page, the message carries its name */
  kinds.forEach(function(x){x.form.addEventListener('submit',function(){kinds.forEach(function(y){y.disabled=true});setTimeout(function(){kinds.forEach(function(y){y.disabled=false})},0)},true)});
  /* the phone bar waits while the hero, the scene or a form is on screen */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-20% 0px -20% 0px'});all('.hero,.cut,.home,.table').forEach(function(x){io.observe(x)})}
})();
