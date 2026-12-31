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

/* vet: the year with twelve knots, and what it puts in the request */
(function(){
  var d=document,M=SITE.msg,who=d.getElementById('who'),knots=d.getElementById('knots').children,notes=d.getElementById('notes'),key=d.getElementById('key'),ask=d.getElementById('ask'),names=[].map.call(knots,function(k){return k.querySelector('h3').textContent});
  /* from: months counted from now. sea: fixed months, 0 = January. season: first and last parasite month */
  var small={0:['visit','vax'],6:['teeth']},baby={0:['first','vax1'],1:['vaxn'],2:['vaxn'],4:['neuter'],5:['vaxn']};
  var P={
    dog:{season:[3,10],sea:{3:['ticks'],4:['worm'],10:['wormend']},young:{0:['first','vax1','chip'],1:['vaxn'],2:['vaxn'],4:['neuter'],5:['vaxn']},adult:{0:['visit','vax','data'],6:['teeth']},old:{0:['visit','vax','blood'],6:['check','teeth']}},
    cat:{season:[3,10],sea:{3:['fleas']},young:baby,adult:small,old:{0:['visit','vax','blood'],6:['check','teeth']}},
    rabbit:{season:[5,8],sea:{5:['flies']},young:{0:['first','vax1'],4:['neuter'],6:['teeth']},adult:{0:['visit','vax','teeth'],6:['teeth','askvax']},old:{0:['visit','vax','teeth'],4:['blood'],6:['check','teeth']}},
    ferret:{season:[3,10],sea:{2:['horm'],3:['fleas']},young:{0:['first','vax1'],1:['vaxn'],4:['neuter']},adult:{0:['visit','vax'],6:['teeth']},old:{0:['visit','vax','blood'],6:['check','teeth']}},
    parrot:{sea:{10:['light']},young:{0:['first','docs'],3:['weigh'],6:['beak']},adult:{0:['visit','weigh'],6:['beak']},old:{0:['visit','weigh'],3:['beak'],6:['check']}},
    tortoise:{sea:{2:['wake'],8:['pre'],11:['sleep']},young:{0:['first','docs'],5:['weigh']},adult:{0:['visit','docs'],5:['weigh']},old:{0:['visit','weigh'],5:['check']}}};
  function val(n){var x=who.querySelector('[name='+n+']:checked');return x&&x.value}
  function label(n){return who.querySelector('[name='+n+']:checked').parentNode.querySelector('span')}
  function draw(){var sp=val('y-sp'),age=val('y-age'),kg=+val('y-kg'),p=P[sp],now=new Date().getMonth(),i;
    for(i=0;i<3;i++){who.querySelector('[data-age="'+i+'"]').textContent=M.age[sp][i];who.querySelector('[data-kg="'+i+'"]').textContent=M.kg[sp][i]}
    for(i=0;i<12;i++){var m=(now+i)%12,ev=(p[age][i]||[]).concat(p.sea[m]||[]),li=knots[i],box=li.querySelector('p');li.querySelector('h3').textContent=names[m];box.textContent='';
      ev.forEach(function(e){var s=d.createElement('span');s.textContent=M.ev[e];box.appendChild(s)});
      li.classList.toggle('season',!!p.season&&m>=p.season[0]&&m<=p.season[1]);li.classList.toggle('full',ev.length>0)}
    var t=[M.note[sp][age==='young'?1:0]];if(age==='young'&&sp==='dog')t.unshift(M.note.dog[0]);if(age==='old')t.push(M.noteOld);t.push(sp==='dog'&&kg===2&&age!=='young'?M.noteBig:M.noteKg);
    notes.textContent='';t.forEach(function(x){var e=d.createElement('p');e.textContent=x;notes.appendChild(e)});key.hidden=!p.season}
  who.addEventListener('change',draw);draw();
  d.getElementById('use').addEventListener('click',function(){var sp=val('y-sp'),age=val('y-age'),txt=[label('y-age').firstChild.textContent.trim(),label('y-kg').textContent].join(SITE.and),pl=d.getElementById('planned');
    ask.querySelector('[name=species][data-id='+sp+']').checked=true;ask.querySelector('[name=reason][data-id='+(age==='young'?'first':'check')+']').checked=true;hurry();bands();
    d.getElementById('plan').value=txt;pl.hidden=false;pl.lastElementChild.textContent=txt;d.getElementById('richiesta').scrollIntoView();d.getElementById('pet').focus({preventScroll:true})});
  /* a time of day can be picked only on a day when the clinic is open at that time: the cat hour on Tuesday and Thursday */
  var day=d.getElementById('day');
  function mins(s){s=s.split(':');return s[0]*60+ +s[1]}
  function bands(){var i=day.selectedOptions[0].dataset.i,dog=ask.querySelector('[name=species][data-id=dog]').checked;ask.querySelectorAll('[data-h]').forEach(function(b){var h=b.dataset.h.split('-').map(mins);
    b.disabled=dog&&b.dataset.i==='1'||i!==undefined&&!SITE.hours[i].some(function(s){return mins(s[0])<=h[0]&&mins(s[1])>=h[1]});if(b.disabled)b.checked=false})}
  day.addEventListener('change',bands);ask.addEventListener('change',function(e){if(e.target.name==='species')bands()});bands();
  /* phone: the bar steps aside while the hero, which has the same buttons, or the pinned visit fills the screen */
  var dock=d.querySelector('.dock'),seen=new Map();
  if(window.IntersectionObserver){var io=new IntersectionObserver(function(l){l.forEach(function(e){seen.set(e.target,e.isIntersecting)});var away=false;
      seen.forEach(function(on,x){if(on&&(x.className==='hero'||x.hasAttribute('data-scroll')))away=true});dock.classList.toggle('away',away)},{rootMargin:'-30% 0px -30% 0px'});
    d.querySelectorAll('.hero,.visit').forEach(function(x){io.observe(x)})}
  function hurry(){d.getElementById('hurry').hidden=!ask.querySelector('[data-id=now]').checked}
  ask.addEventListener('change',function(e){if(e.target.name==='reason')hurry();if(e.target.name==='species'){d.getElementById('plan').value='';d.getElementById('planned').hidden=true}});
})();
