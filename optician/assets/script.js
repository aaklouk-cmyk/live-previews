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

/* optician: frame picker, times that fit the day, phone bar */
(function(){
  var d=document,$=function(i){return d.getElementById(i)},all=function(q,r){return [].slice.call((r||d).querySelectorAll(q))},M=SITE.msg;
  /* which frame: shapes that balance a face, best first */
  var SEP=SITE.lang==='ar'?'\u060c ':', ',SUIT={ovale:['pantos','gatto','rett','avio'],tondo:['quadro','rett','esa','gatto'],quadrato:['tondo','pantos','avio','grande'],cuore:['pantos','avio','tondo','rett'],lungo:['grande','quadro','avio','tondo']};
  var FIRST={drive:'avio',out:'avio'},LOW={rett:1},fit=$('fit'),now=null,data={};
  all('#fitdata li').forEach(function(l){data[l.dataset.id]={n:l.textContent,p:l.dataset.price}});
  function val(n){return fit.querySelector('input[name='+n+']:checked').value}
  function r1(v){return Math.round(v*10)/10}
  /* same drawing as tools/frames.mjs: two sides and half a bridge each */
  function front(k,b,c){var g=$('fr-'+k),j=g.dataset.j.split(' ').map(Number),m=g.dataset.m,q=m?j[4]:5.4,e=r1(-b/2-.15),y=r1(j[1]-j[4]/2),z=r1(j[3]-q/2);
    var bar=k==='avio'?'M'+e+' '+r1(j[1]-9.5)+'Q'+r1(-b/4)+' '+r1(j[1]-9.5)+' 5 '+r1(j[1]-8)+'v1.9Q'+r1(-b/4)+' '+r1(j[1]-7.5)+' '+e+' '+r1(j[1]-7.5)+'z':'';
    var s='<g transform="translate('+b/2+')"><use href="#fr-'+k+'"/><path d="M'+e+' '+y+'Q'+r1((j[0]-b/2)/2)+' '+y+' '+j[0]+' '+j[1]+'L'+j[2]+' '+j[3]+'Q'+r1((j[2]-b/2)/2)+' '+z+' '+e+' '+z+'z'+bar+'"/></g>';
    return '<g '+(c==='hav'?'fill="url(#hv)"':'class="f-'+c+'"')+'>'+s+'<g transform="scale(-1 1)">'+s+'</g></g>'}
  function show(){var face=val('face'),b=+val('nose'),use=val('use'),c=val('col'),l=SUIT[face].slice();
    if(use==='read')l=l.filter(function(k){return !LOW[k]&&$('fr-'+k).dataset.h>=40});if(FIRST[use]&&l.indexOf(FIRST[use])>0){l.splice(l.indexOf(FIRST[use]),1);l.unshift(FIRST[use])}
    l=l.slice(0,3);if(l.indexOf(now)<0)now=l[0];
    all('.pick').forEach(function(p,i){var k=l[i];p.hidden=!k;if(!k)return;p.dataset.id=k;p.setAttribute('aria-pressed',String(k===now));p.querySelector('svg').innerHTML=front(k,b,c);p.querySelector('b').textContent=data[k].n});
    var arm=face==='tondo'||face==='quadrato'?145:140,w=$('fr-'+now).dataset.w;
    $('m-face').setAttribute('href','#face-'+face);$('m-frame').innerHTML=front(now,b,c);$('why').textContent=M.why[now];$('whyuse').textContent=M.use[use];
    var n=all('b',$('mm'));n[0].textContent=w;n[1].textContent=b;n[2].textContent=arm;$('fitprice').textContent=M.money[0]+data[now].p+M.money[1];
    return data[now].n+SEP+fit.querySelector('input[name=col]:checked').parentNode.textContent.trim()+SEP+w+'-'+b+'-'+arm+' mm'}
  fit.addEventListener('change',function(e){show();if(e.target.name==='face'){var b=e.target.closest('div'),l=e.target.parentNode;if(b.scrollWidth>b.clientWidth)b.scrollLeft+=l.getBoundingClientRect().left+l.offsetWidth/2-b.getBoundingClientRect().left-b.clientWidth/2}}); /* on a phone the chosen face comes to the middle of the row */
  all('.pick').forEach(function(p){p.addEventListener('click',function(){now=p.dataset.id;show()})});
  $('want').addEventListener('click',function(){var t=show();$('frame').value=t;var x=$('framebox');x.hidden=false;x.lastElementChild.textContent=t;all('input[name=what]')[1].checked=true;reason()});
  show();
  /* a time is offered only if the shop is open for all of it; home visits have their own day and hours */
  var day=$('day'),ask=$('richiesta'),whats=all('input[name=what]'),HOME=ask.dataset,before=null;function mins(t){t=t.split(':');return t[0]*60+ +t[1]}
  function atHome(){return whats[HOME.homeWhat].checked}
  function slots(){var from=atHome()?mins(HOME.homeFrom):0,h=SITE.hours[day.options[day.selectedIndex].dataset.i]||[];all('.times input').forEach(function(x){var s=x.value.split('-'),ok=mins(s[0])>=from&&h.some(function(p){return mins(s[0])>=mins(p[0])&&mins(s[1])<=mins(p[1])});x.disabled=!ok;x.parentNode.hidden=!ok;if(!ok)x.checked=false})}
  function reason(){var home=atHome();$('homeonly').hidden=!home;if(home&&before===null)before=day.selectedIndex;
    [].forEach.call(day.options,function(o,i){var ok=!home||o.dataset.i===HOME.homeDay;o.hidden=o.disabled=!ok;if(home&&ok)day.selectedIndex=i});
    if(!home&&before!==null){day.selectedIndex=before;before=null}slots()}
  whats.forEach(function(x){x.addEventListener('change',reason)});day.addEventListener('change',slots);reason();
  /* the phone bar waits while the hero, the scene or the form is on screen */
  var bar=$('bar'),seen=new Set();if('IntersectionObserver' in window){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)seen.add(x.target);else seen.delete(x.target)});bar.toggleAttribute('data-off',seen.size>0)},{rootMargin:'-20% 0px -20% 0px'});all('.hero,.exam,.ask').forEach(function(x){io.observe(x)})}
})();
