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

/* rooms: which key, prices by night, a day from here, request form, phone bar */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))},M=SITE.msg,DOG=+d.body.dataset.dog,LEAST=d.body.dataset.least.split(',').map(Number);
  var price={},seasonOf=all('.year li').map(function(x){return {low:0,mid:1,high:2}[x.className.slice(2)]});
  all('tr[data-id]').forEach(function(r){price[r.dataset.id]=r.dataset.p.split(',').map(Number)});
  function word(n){return n===1?M.night1:n===2?M.night2:n<11?M.nights:M.nightsMany}
  function some(n){return SITE.lang==='ar'&&n<3?word(n):n+' '+word(n)}
  function eur(n){return n+' '+SITE.cur}
  /* which key */
  var t=$('tool'),n=+$('n').textContent,room='';
  function val(k){return t.querySelector('[name='+k+']:checked').value}
  function pick(swing){var who=val('who'),s=+val('season'),hit;all('#why p').forEach(function(p){var on=p.dataset.w===who+'-'+val('what');p.hidden=!on;if(on)hit=p});room=hit.dataset.room;
    all('.pegs li').forEach(function(l){var on=l.dataset.id===room;l.toggleAttribute('data-on',on);if(on)$('res-n').textContent=l.querySelector('span').textContent});
    var p=price[room][s],dog=who==='dog'?DOG*n:0;$('b-n').textContent=some(n)+' × '+eur(p);$('b-p').textContent=eur(p*n);$('b-dog').hidden=!dog;$('b-dog').lastElementChild.textContent=eur(dog);$('b-t').textContent=eur(p*n+dog);$('n').textContent=n}
  t.addEventListener('change',pick);t.addEventListener('submit',function(e){e.preventDefault()});
  all('[data-step]',t).forEach(function(b){b.addEventListener('click',function(){n=Math.min(21,Math.max(1,n+ +b.dataset.step));pick()})});pick();
  /* the request */
  var rs=$('room'),pe=$('people'),a=$('in'),b=$('out'),dg=$('dog'),err=$('err'),DAY=864e5;
  function iso(x){return new Date(x).toISOString().slice(0,10)}
  var today=new Intl.DateTimeFormat('en-CA',{timeZone:SITE.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());a.min=today;b.min=iso(Date.parse(today)+DAY);
  function setRoom(id){all('option',rs).forEach(function(o){if(o.dataset.id===id)rs.value=o.value})}
  function idNow(){return rs.options[rs.selectedIndex].dataset.id}
  function est(){var id=idNow(),x=Date.parse(a.value),y=Date.parse(b.value),k=x&&y?Math.round((y-x)/DAY):0,sum=0,m='',i,c=k,note='';
    /* one month has a minimum stay (minStay in client.json): fewer nights are counted as the minimum, and we say so */
    if(k>0&&k<LEAST[1])for(i=0;i<k;i++)if(new Date(x+i*DAY).getUTCMonth()===LEAST[0]-1){c=LEAST[1];note=M.least.replace(/%/g,c)}
    if(k>0&&k<91&&id){for(i=0;i<c;i++)sum+=price[id][seasonOf[new Date(x+i*DAY).getUTCMonth()]];if(dg.checked)sum+=DOG*c}
    $('f-n').value=k>0?k:'';$('f-e').value=sum?eur(sum)+(c>k?' ('+some(c)+')':''):'';$('est').hidden=!sum;$('est-h').hidden=!!sum;$('est').textContent=sum?eur(sum):'';
    if(x&&y&&k<1)m=M.order;else if(+pe.value>2&&id&&id!=='fiore')m=M.many;else if(+pe.value>1&&id==='stella')m=M.one;else if(dg.checked&&id&&id!=='fiore'&&id!=='trifoglio')m=M.dogs;err.textContent=m||(note&&sum?note+' '+M.leastEst.replace('%',c):note);return !m}
  a.addEventListener('change',function(){var x=Date.parse(a.value);if(!x)return;b.min=iso(x+DAY);if(!b.value||b.value<=a.value)b.value=iso(x+n*DAY)});
  $('ask').addEventListener('change',est);
  $('ask').addEventListener('submit',function(e){if(!est()){e.preventDefault();e.stopImmediatePropagation();err.scrollIntoView({block:'center'})}},true);
  $('take').addEventListener('click',function(){var w=val('who');setRoom(room);pe.value=w==='one'?'1':w==='child'?'3':'2';if(w==='child'&&room!=='fiore'){pe.value='2';d.querySelector('[name=cot]').checked=true}dg.checked=w==='dog';var x=Date.parse(a.value);if(x)b.value=iso(x+n*DAY);est()});
  all('a[data-room]').forEach(function(l){l.addEventListener('click',function(){setRoom(l.dataset.room);if(l.dataset.room==='stella')pe.value='1';est()})});
  /* a day from here */
  var pl=all('#places li'),pins=all('#map .pin');all('[name=fit]').forEach(function(r){r.addEventListener('change',function(){pl.forEach(function(l,i){var on=r.value==='all'||l.dataset.fit.split(' ').indexOf(r.value)>-1;l.hidden=!on;pins[i].toggleAttribute('data-dim',!on)})})});
  /* the phone bar waits while the hero (it has its own button), the scene or the form is on screen */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-20% 0px -20% 0px'});all('.hero,.turn,.req').forEach(function(x){io.observe(x)})}
})();
