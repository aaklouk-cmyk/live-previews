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

/* Pianta: filter for the homes, room picker, request form. Everything flows into the WhatsApp message */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},M=SITE.msg,each=function(l,f){[].forEach.call(l,f)};
  var money=function(n){var s=String(Math.round(+n)).replace(/\B(?=(\d{3})+$)/g,SITE.lang==='it'?'.':',');return SITE.lang==='en'?SITE.cur+s:s+' '+SITE.cur};
  /* homes: deal, bedrooms, floor */
  var fil=$('filter'),cards=$('cards');
  function val(f,n){var r=f.querySelector('[name='+n+']:checked');return r?r.value:''}
  function filter(){var deal=val(fil,'deal'),rooms=val(fil,'rooms'),fl=val(fil,'floor'),n=0,last;
    each(cards.children,function(c){var s=c.dataset,r=+s.rooms,ok=(!deal||s.deal===deal)&&(!rooms||(rooms==='1'?r<2:rooms==='2'?r===2:r>2))&&(!fl||(fl==='easy'?s.lift==='true'||+s.floor===0:+s.floor>3));
      c.hidden=!ok;c.removeAttribute('data-last');c.removeAttribute('data-odd');if(ok){n++;c.dataset.n=(n-1)%6+1;last=c}});
    cards.dataset.js=1;if(last&&n%2){last.dataset.last='';last.dataset.odd=''}
    $('none').hidden=n>0;$('count').textContent=(M.found[Math.min(n,3)]).replace('%',n)}
  fil.addEventListener('change',filter);fil.addEventListener('submit',function(e){e.preventDefault()});filter();
  /* how many rooms: answers -> rooms -> square metres -> which homes fit */
  var nd=$('need'),D=nd.dataset,cash=$('cash'),keep={},was='rent',N={};['rent','buy'].forEach(function(k){keep[k]=D[k].split(',').map(Number)});
  function on(n){return nd.elements[n].checked}
  function picker(){var who=val(nd,'who'),kids=+val(nd,'kids'),how=val(nd,'how'),two=who==='mates',people=(who==='one'?1:2)+kids;
    if(how!==was){keep[was][3]=+cash.value;was=how;cash.min=keep[how][0];cash.max=keep[how][1];cash.step=keep[how][2];cash.value=keep[how][3]}
    var small=(two?1:0)+(kids===0?0:kids===3?2:1),bath2=(people>4||on('guests'))&&!on('g-bath2');
    var show={bed:1,living:1,kitchen:1,bath:1,kid:small>0,kid2:small>1,study:on('work'),hobby:on('hobby'),bath2:bath2,balcony:!on('g-balcony'),lift:!on('g-lift'),car:!on('g-car')};
    each($('tiles').querySelectorAll('[data-room]'),function(t){t.toggleAttribute('data-off',!show[t.dataset.room])});
    var beds=who==='pair'?+D.two:+D.one;if(two)beds+=+D.one;beds+=kids===0?0:kids===1?+D.one:kids===2?+D.two:+D.two+ +D.one;
    var m=+D.living+Math.max(0,people-2)*D.per+(on('guests')?+D.guests:0)+ +D.kitchen+(on('cook')?+D.cook:0)+beds+(on('work')?+D.study:0)+(on('hobby')?+D.hobby:0)+ +D.bath+(bath2?+D.bath2:0);
    m=Math.round(m*D.pass/5)*5;var rooms=1+small+(on('work')?1:0)+(on('hobby')?1:0),alone=who==='one'&&rooms===1;
    $('n-m2').textContent=m;$('n-rooms').textContent=rooms;$('cash-out').textContent=money(cash.value);cash.setAttribute('aria-valuetext',money(cash.value));
    N={m:m,rooms:rooms,how:how};
    each($('fits').children,function(li){var h=li.dataset,no=[],say=li.querySelector('.say');
      if(h.deal!==how)no.push(M.why.deal[how],'','');else{
        if(+h.price>+cash.value)no.push(M.why.price.replace('%',money(h.price-cash.value)));
        if(+h.rooms<rooms&&!(alone&&+h.m2>=28))no.push(M.why.rooms);
        if(+h.m2<m*.85&&!(alone&&+h.m2>=28))no.push(M.why.m2);
        if(show.balcony&&h.balcony!=='true')no.push(M.why.balcony);
        if(show.lift&&h.lift!=='true'&&+h.floor>0)no.push(M.why.lift);
        if(show.car&&h.car!=='true')no.push(M.why.car);
        if(bath2&&+h.baths<2)no.push(M.why.bath2)}
      var k=no.length===0?'yes':no.length===1?'near':'no',why=no.filter(Boolean);li.dataset.ok=k;
      say.textContent='';var b=d.createElement('strong');b.textContent=k==='yes'?M.ok:k==='near'?M.near:M.no;say.append(b,' ',why.slice(0,2).join(M.and))})}
  nd.addEventListener('input',picker);nd.addEventListener('submit',function(e){e.preventDefault()});picker();
  /* request */
  var ask=$('ask'),home=$('q-home'),zone=$('q-zone'),need=$('q-need'),note=$('chosen'),day=$('q-day');
  function kind(k){if(k)each(ask.elements.kind,function(r){r.checked=r.dataset.k2===k});var look=ask.querySelector('[name=kind]:checked').dataset.k2==='look';$('f-home').hidden=!look;home.disabled=!look;need.disabled=!look;note.hidden=!look||!need.value}
  each(ask.elements.kind,function(r){r.addEventListener('change',function(){kind()})});
  d.addEventListener('click',function(e){var a=e.target.closest('[data-home],[data-kind]');if(!a)return;if(a.dataset.home){kind('look');each(home.options,function(o){if(o.dataset.id===a.dataset.home)o.selected=true})}else kind(a.dataset.kind)});
  $('put').addEventListener('click',function(){need.value=M.sum.replace('%',N.m).replace('#',N.rooms)+M.and+M[N.how]+M.and+M.upto.replace('%',money(cash.value));note.textContent=need.value;home.selectedIndex=0;kind('look')});kind();
  /* a time band can be picked only when the office is open for an hour of it */
  function mins(s){s=s.split(':');return s[0]*60+ +s[1]}
  function slots(){var h=SITE.hours[day.selectedOptions[0].dataset.i],all=[].slice.call(ask.elements.band);
    all.forEach(function(b){var t=b.value.split('-').map(mins);b.disabled=!h.some(function(s){return Math.min(t[1],mins(s[1]))-Math.max(t[0],mins(s[0]))>=60})});
    if(!all.some(function(b){return b.checked&&!b.disabled})){var f=all.filter(function(b){return !b.disabled})[0];if(f)f.checked=true}}
  day.addEventListener('change',slots);slots();
  /* phone: the bar steps aside while the hero, the pinned scene or the form fills the screen */
  var bar=$('bar'),seen=new Map();
  if(window.IntersectionObserver){var io=new IntersectionObserver(function(l){l.forEach(function(e){seen.set(e.target,e.isIntersecting)});var away=false;seen.forEach(function(v){if(v)away=true});bar.classList.toggle('away',away)},{rootMargin:'-20% 0px -20% 0px'});
    each(d.querySelectorAll('.hero,.scene,.ask'),function(x){io.observe(x)})}
})();
