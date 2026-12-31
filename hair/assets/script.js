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

/* hair: length and centimetres on the figure, price and time by length, what fits in the day */
(function(){
  var d=document,M=SITE.msg,$=function(i){return d.getElementById(i)},all=function(q){return [].slice.call(d.querySelectorAll(q))};
  var form=$('richiesta'),lens=all('input[name=len]'),cm=$('cm'),svcs=all('[data-svc]'),by={},day=$('day'),bands=all('input[name=band]'),who=$('who'),room=$('room');
  svcs.forEach(function(x){by[x.dataset.svc]=x});
  function txt(t){var h=Math.floor(t/60),m=t%60;return (h?h+' '+M.h+(m?' ':''):'')+(m||!h?m+' '+M.m:'')}
  function clock(t){return ('0'+Math.floor(t/60)).slice(-2)+':'+('0'+t%60).slice(-2)}
  function mins(s){s=s.split(':');return s[0]*60+ +(s[1]||0)}
  var total=0;
  /* the kit chooses the next open day. Any colour needs a test 48 hours before, so with colour we move on to the first day that leaves time for it, until the visitor chooses a day */
  var chosen=false,colour=null;
  function settle(){if(chosen)return;var g={},H=SITE.hours,i,o,at=-1;
    new Intl.DateTimeFormat('en-GB',{timeZone:SITE.tz,weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){g[x.type]=x.value});
    var wd=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(g.weekday),now=g.hour%24*60+ +g.minute;
    for(i=0;i<16;i++){var s=H[(wd+i)%7]||[];if(!s.length)continue;var a=i*1440+mins(s[0][0]),z=i*1440+mins(s[s.length-1][1]);
      if(at<0){if(z-now<=60)continue;at=Math.max(a,now);if(!colour)break}else if(a>=at+2880)break}
    for(o=0;o<day.options.length;o++)if(+day.options[o].dataset.i===(wd+i)%7)day.selectedIndex=o}
  function draw(){
    var l=lens.filter(function(x){return x.checked})[0]||lens[2],i=+l.dataset.i,from=+l.dataset.cm;
    cm.max=from-20;var off=Math.min(+cm.value,from-20),left=from-off,cut=by.cut.checked;if(!cut)left=from;
    cm.disabled=!cut;if(cut)cm.name='cm';else cm.removeAttribute('name'); /* no cut, no centimetres in the message */
    $('cm-n').firstElementChild.textContent=cut?off:0;
    var y=40+left*9;$('keep-r').setAttribute('height',y);$('had-r').setAttribute('height',40+from*9);$('edge').setAttribute('transform','translate(0 '+y+')');
    $('where').textContent=M.where.filter(function(w){return left<=w[0]})[0][1];$('left').textContent=left+' '+M.cm;
    var p=0,t=0,got=[];svcs.forEach(function(x){var P=x.dataset.p.split(',')[i],T=x.dataset.m.split(',')[i],o=x.parentNode.querySelector('[data-price]');if(o)o.textContent=P+' '+SITE.cur;if(x.checked){p+=+P;t+=+T;got.push(x.parentNode.querySelector('b').textContent)}});
    total=t;all('[data-sum]').forEach(function(o){o.textContent=p+' '+SITE.cur});all('[data-dur]').forEach(function(o){o.textContent=t?txt(t):M.none});$('total').value=p+' '+SITE.cur+', '+txt(t);
    var dye=by.root.checked||by.light.checked;$('test').hidden=!dye;if(dye!==colour){colour=dye;settle()} /* any colour needs the allergy test two days before */
    var ul=$('got');ul.textContent='';got.forEach(function(g){ul.appendChild(d.createElement('li')).textContent=g});
    $('got-len').textContent=l.parentNode.querySelector('b').textContent+(cut?M.sep+M.off.replace('%',off):'');fit()}
  /* which part of the day still leaves time to finish before closing */
  function fit(){var o=day.options[day.selectedIndex],spans=SITE.hours[+o.dataset.i],last=-1;spans.forEach(function(s){last=Math.max(last,mins(s[1])-total)});
    var any=false;bands.forEach(function(b){var h=b.dataset.h.split('-'),a=mins(h[0]),z=mins(h[1]),ok=spans.some(function(s){return Math.max(a,mins(s[0]))<z&&Math.max(a,mins(s[0]))<=mins(s[1])-total});b.disabled=!ok;if(!ok)b.checked=false;any=any||ok});
    $('fits').textContent=!total?'':(any?M.last:M.long).replace('%',txt(total)).replace('#',(M.days||[])[+o.dataset.i]).replace('*',clock(last))}
  /* the cut already has a blow-dry in it */
  /* a haircut is ticked to start with. Whoever comes for a braid or a wedding and never touched the cut doesn't pay for one */
  var asked=false,lifted=false,knots=svcs.filter(function(x){return x.closest('.knot')});
  function knot(x){if(x.checked&&!asked&&by.cut.checked){by.cut.checked=false;lifted=true}else if(!x.checked&&lifted&&!asked&&!svcs.some(function(s){return s.checked})){by.cut.checked=true;lifted=false}}
  svcs.forEach(function(x){x.addEventListener('change',function(){if(knots.indexOf(x)>-1)knot(x);else asked=true;if(x.checked){if(x===by.cut)by.blow.checked=false;if(x===by.blow)by.cut.checked=false}draw()})});
  lens.forEach(function(x){x.addEventListener('change',draw)});cm.addEventListener('input',function(){asked=true;draw()});day.addEventListener('change',function(e){if(e.isTrusted)chosen=true;else settle();fit()});
  /* in the closed room only two of the three work */
  var wish='',why=$('who-n');
  function rooms(){if(!room.checked&&wish){[].forEach.call(who.options,function(o){if(o.textContent===wish){o.disabled=false;o.selected=true}});wish=''}why.textContent='';[].forEach.call(who.options,function(o){if(o.dataset.t==='2'){o.disabled=room.checked;if(room.checked&&o.selected)who.selectedIndex=0}});$('note').textContent=room.checked?M.roomWho:note}
  var note=$('note').textContent;room.addEventListener('change',rooms);who.addEventListener('change',function(){wish='';why.textContent=''});
  all('[data-room]').forEach(function(a){a.addEventListener('click',function(){room.checked=true;rooms()})});
  all('[data-who]').forEach(function(a){a.addEventListener('click',function(){var o=[].filter.call(who.options,function(o){return o.textContent===a.dataset.who})[0];if(!o)return;wish='';why.textContent='';if(!o.disabled)o.selected=true;else{wish=a.dataset.who;why.textContent=M.notRoom.replace(/%/g,wish)}})});
  form.addEventListener('submit',function(e){if(!svcs.some(function(x){return x.checked})){e.preventDefault();e.stopImmediatePropagation();$('note').textContent=$('note').dataset.none;by.cut.focus()}},true);
  draw();
  /* phones: the bar at the bottom steps aside while the hero, the scene or the request form is on screen */
  var bar=$('bar');if(window.IntersectionObserver){var on=[];var io=new IntersectionObserver(function(l){l.forEach(function(x){var k=on.indexOf(x.target);if(x.isIntersecting&&k<0)on.push(x.target);if(!x.isIntersecting&&k>-1)on.splice(k,1)});bar.classList.toggle('away',on.length>0)},{rootMargin:'-20% 0px -20% 0px'});all('[data-quiet]').forEach(function(s){io.observe(s)})}
})();
