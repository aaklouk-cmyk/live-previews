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

/* bakery: the counter now, the cake composer, the tray, the request, the phone bar */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))},M=SITE.msg;
  var css=function(k){return k==='none'?'transparent':'var(--'+k+')'},words=function(s){return s.trim().split(/\s+/).filter(Boolean)};
  function min(s){s=s.split(':');return s[0]*60+ +s[1]}
  function pair(s){return words(s).map(function(x){return x.split(':').map(Number)})}
  function last(list,n){return list.filter(function(x){return n>=x[0]}).pop()[1]}
  function money(v,cents){return M.money[0]+(cents&&!(M.whole&&v%1===0)?v.toFixed(2).replace('.',M.money[1]):Math.round(v))+M.money[2]}
  /* the clock on the bakery's wall, whatever the visitor's time zone: kept as a UTC date */
  var g={};new Intl.DateTimeFormat('en-GB',{timeZone:SITE.tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){g[x.type]=x.value});
  var now=new Date(Date.UTC(g.year,g.month-1,g.day,g.hour%24,g.minute)),day=function(t){return (t.getUTCDay()+6)%7},mins=now.getUTCHours()*60+now.getUTCMinutes();
  var long=new Intl.DateTimeFormat(SITE.lang==='ar'?'ar-EG-u-nu-latn':SITE.lang==='en'?'en-GB':SITE.lang,{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'});

  /* what is usually on the counter at this hour */
  var open=(SITE.hours[day(now)]||[]).some(function(s){return mins>=min(s[0])&&mins<min(s[1])}),from=390,span=780;
  if(open){var n=$('now');$('day').style.setProperty('--t',Math.min(1,Math.max(0,(mins-from)/span)).toFixed(4));$('now-h').textContent=g.hour+':'+g.minute;n.hidden=false;all('.shelves>li').forEach(function(li){li.toggleAttribute('data-on',mins>=min(li.dataset.f)&&mins<min(li.dataset.t))})}else $('vt-closed').hidden=false;

  /* the cake */
  var ck=$('ck'),turn=$('turn'),people=$('k-people'),text=$('k-text'),kday=$('k-day'),qday=$('q-day'),time=$('q-time'),notice=$('k-notice'),steps=pair(notice.dataset.steps),tiers=pair(notice.dataset.tiers),lab=words(ck.dataset.lab),names={};
  all('.has li,.maybe li').forEach(function(li,i){names[lab[i]]=li.textContent});
  var order={cake:false,tray:false},state={};
  function chosen(n){return ck.querySelector('input[name="'+n+'"]:checked')}
  function label(i){var s=i.nextElementSibling.cloneNode(true),t=s.querySelector('small');if(t)t.textContent='('+t.textContent+')';return s.textContent.trim().replace(/\s+/g,' ')}
  function guests(n){return n+' '+(n>10?M.many:M.people)}
  function cake(){
    var n=+people.value,sp=chosen('k-sponge'),fi=chosen('k-filling'),fn=chosen('k-finish'),kg=Math.round(n*ck.dataset.grams/100)/10,t=1;tiers.forEach(function(x,i){if(n>=x[0])t=i+1});
    var price=Math.round(kg*(+ck.dataset.base+ +sp.dataset.add+ +fi.dataset.add+ +fn.dataset.add)+last(tiers,n)),st=turn.style,nude=fn.dataset.coat==='nude';
    turn.dataset.tiers=t;turn.dataset.deco=fn.dataset.deco;turn.dataset.nude=nude?'yes':'no';turn.dataset.drip=fn.dataset.drip==='none'?'no':'yes';
    st.setProperty('--sp',css(sp.dataset.c));st.setProperty('--fi',css(fi.dataset.c));st.setProperty('--fi2',css(fi.dataset.c2));st.setProperty('--coat',nude?css(sp.dataset.c):css(fn.dataset.coat));st.setProperty('--drip',css(fn.dataset.drip));st.setProperty('--ctop',nude?css(sp.dataset.c):css(fn.dataset.top));
    var a=tiers[t-1][0],b=tiers[t]?tiers[t][0]-1:+people.max;st.setProperty('--z',(.84+.16*(n-a)/(b-a)).toFixed(3)); /* wider as guests are added, then one more tier */
    var w=text.value.trim(),tx=turn.querySelector('.b-text');tx.textContent=w;turn.querySelector('.b-sign').style.display=w?'':'none';
    st.setProperty('--fs',Math.min(SITE.lang==='ar'?62:38,(SITE.lang==='ar'?980:410)/Math.max(1,w.length))+'px');
    var kgs=(kg.toFixed(1)).replace('.',M.dec)+' '+M.kg;$('k-out').textContent=n;$('k-kg').textContent=kgs;$('k-n').textContent=n;$('k-t').textContent=t;$('k-p').textContent=money(price);people.setAttribute('aria-valuetext',guests(n));
    var has=[];[sp,fi,fn].forEach(function(i){words(i.dataset.a).forEach(function(x){if(has.indexOf(x)<0)has.push(x)})});
    [['k-has',function(x){return has.indexOf(x)>-1}],['k-maybe',function(x){return has.indexOf(x)<0}]].forEach(function(p){var u=$(p[0]);u.textContent='';lab.filter(p[1]).forEach(function(x){var li=d.createElement('li');li.textContent=names[x];u.appendChild(li)})});
    state={n:n,hours:last(steps,n),text:guests(n)+M.sep+M.approx+' '+kgs+' · '+[sp,fi,fn].map(label).join(' · ')+' · '+(w?M.write+': "'+w+'"':M.none)+' · '+M.approx+' '+money(price)};dates();show()}

  /* days that leave enough notice and on which the shop is open */
  var form=$('ask'),picked=false,rides=words(form.dataset.delivery).map(Number),HOUR=36e5,DAY=864e5;
  function hoursOf(t){return SITE.hours[day(t)][0]}
  function first(h){return new Date(+now+h*HOUR)}
  function daysFrom(h){var a=first(h),l=[];for(var i=0;l.length<14&&i<40;i++){var t=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth(),a.getUTCDate()+i)),s=hoursOf(t);if(!s)continue;if(i===0&&a.getUTCHours()*60+a.getUTCMinutes()>min(s[1])-60)continue;l.push(t)}return l}
  function fill(sel,h){var keep=sel.value,l=daysFrom(h);sel.textContent='';l.forEach(function(t){var o=d.createElement('option');o.textContent=long.format(t);o.value=o.textContent;o.dataset.t=+t;sel.appendChild(o)});l.some(function(t,i){if(long.format(t)===keep){sel.selectedIndex=i;return true}})}
  function need(){return order.cake?state.hours:(now.getUTCHours()>=17?31:24-now.getUTCHours()+6)} /* bread and small pastries: tomorrow, if asked by 17:00 */
  function dates(){fill(kday,state.hours);fill(qday,need());if(order.cake)qday.value=kday.value;if(!picked)firstDay();notice.textContent=M.notice.replace('#',state.hours).replace('%',kday.options[0].textContent);times()}
  /* the times open for a day, from the notice the order needs: delivery has its own days and hours */
  function free(o){var t=new Date(+o.dataset.t),ride=form.querySelector('[data-way=ride]').checked,s=hoursOf(t),lo=min(ride?form.dataset.dfrom:form.dataset.pfrom),hi=ride?min(form.dataset.dto):min(s[1])-30,soon=first(need());
    if(soon-t>0&&soon-t<DAY)lo=Math.max(lo,soon.getUTCHours()*60+soon.getUTCMinutes());if(ride&&rides.indexOf(day(t))<0)hi=-1;
    return function(x){var m=min(x.textContent);return m>=lo&&m<=hi}}
  /* start from the first day that has a time, unless the visitor picked the day */
  function firstDay(){[].some.call(qday.options,function(o,i){if([].some.call(time.options,free(o))){qday.selectedIndex=i;if(order.cake)kday.value=qday.value;return true}})}
  function times(){var o=qday.options[qday.selectedIndex];if(!o)return;var is=free(o),n=0;
    [].forEach.call(time.options,function(x){var y=is(x);x.hidden=x.disabled=!y;if(y&&!n++&&(time.options[time.selectedIndex]||x).disabled)time.value=x.textContent});
    if(time.selectedIndex<0||time.options[time.selectedIndex].disabled)[].some.call(time.options,function(x,i){if(!x.disabled){time.selectedIndex=i;return true}});
    $('q-warn').textContent=n?'':form.dataset.none}

  /* the tray */
  var tray=$('tray'),no=$('t-no'),add=$('t-add'),swap=all('.t-baba svg',tray).map(function(s){return s.innerHTML}),other=tray.querySelector('.t-frutta svg').innerHTML;
  function size(){return d.querySelector('input[name="t-size"]:checked')}
  function trays(){var s=size();tray.dataset.n=s.dataset.n;$('t-n').textContent=s.dataset.n;$('t-price').textContent=money(s.dataset.g/1000*$('t-price').dataset.kg,true);all('.t-baba svg',tray).forEach(function(x,i){x.innerHTML=no.checked?other:swap[i]});d.querySelector('.key li:last-child').hidden=no.checked;show()}

  /* the request */
  function show(){var s=size(),tr=s.value+M.sep+M.approx+' '+s.dataset.n+' '+M.pieces+(no.checked?M.sep+M.noBaba:'')+' · '+$('t-price').textContent;
    [['cake',state.text],['tray',tr]].forEach(function(p){var on=order[p[0]];$('q-'+p[0]).value=on?p[1]:'';var l=$('q-'+p[0]+'-l');l.hidden=!on;l.children[1].textContent=on?p[1]:''});
    var some=order.cake||order.tray,q=$('q-note'),l=$('q-note-l');$('q-none').hidden=some;q.required=!some;l.textContent=some?l.dataset.more:l.dataset.need;q.dataset.label=l.textContent;add.setAttribute('aria-pressed',String(order.tray));add.textContent=order.tray?add.dataset.on:add.dataset.off}
  function put(k,on){order[k]=on;dates();show()}
  ck.addEventListener('input',function(e){if(e.target===kday)picked=true;cake()});ck.addEventListener('change',function(e){if(e.target===kday){if(order.cake){qday.value=kday.value;times()}}});
  all('[data-step]',ck).forEach(function(b){b.addEventListener('click',function(){people.value=+people.value+ +b.dataset.step;cake()})});
  $('k-send').addEventListener('click',function(){put('cake',true)});add.addEventListener('click',function(){put('tray',!order.tray)});
  all('[data-drop]').forEach(function(b){b.addEventListener('click',function(){put(b.dataset.drop,false);$('q-note').focus()})});
  all('input[name="t-size"]').concat(no).forEach(function(x){x.addEventListener('change',trays)});
  qday.addEventListener('change',function(){picked=true;if(order.cake)kday.value=qday.value;times()});all('[data-way]',form).forEach(function(x){x.addEventListener('change',function(){if(!picked)firstDay();times()})});
  form.addEventListener('submit',function(e){if($('q-warn').textContent){e.preventDefault();e.stopImmediatePropagation();qday.focus()}},true);
  cake();trays();

  /* the phone bar steps aside while the hero, the scene, the composer or the form is on screen */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-12% 0px -12% 0px'});all('.hero,.make,.torta .look,.torta .pickers,.slip,.end').forEach(function(x){io.observe(x)})}
})();
