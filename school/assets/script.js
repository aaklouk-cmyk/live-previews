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

/* virgola: level check, timetable filters, request, phone bar */
(function(){
  var d=document,M=SITE.msg,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
  /* request form */
  var form=$('.form'),cls=$('#cls'),chosen=$('#chosen');
  function check(name,key,v){var i=$('input[name="'+name+'"][data-'+key+'="'+v+'"]',form);if(i)i.checked=true}
  function pick(s,v){if(v)[].some.call(s.options,function(o){if(o.value===v){s.value=v;return true}})}
  function fill(t){ /* t: a lesson from the timetable */
    if(t.a)check('who','age',t.a);check('what','c',t.c);$('#lev').selectedIndex=0;pick($('#lev'),t.lv);if(t.d)pick($('#day'),t.d);if(t.w)check('time','w',t.w);
    week();cls.value=t.d?t.n+(t.lv?' '+t.lv:'')+SITE.and+t.d+' '+t.t:'';chosen.hidden=!t.d;$('b',chosen).textContent=cls.value}
  /* the form only offers what the week holds: who, then what, then level and day, then time. A choice above switches off what has no lesson below it */
  var all=$$('.t').map(function(b){return b.dataset}),sep=SITE.lang==='ar'?'، ':', ';
  function ticked(name){return $('input[name="'+name+'"]:checked',form)}
  function names(l){return SITE.lang==='it'?l.join(sep).toLowerCase():l.join(sep)}
  function say(id,off,m){var e=$('#off-'+id),t=off.length?m.replace('%',names(off)):'';if(e.textContent!==t)e.textContent=t}
  function shut(xs,ok){return xs.filter(function(x){var no=!ok(x);x.disabled=no;if(no&&x.checked)x.checked=false;return no}).map(function(x){return x.value})}
  function week(){var a=ticked('who').dataset.age,left=all.filter(function(t){return t.a===a}),lev=$('#lev'),day=$('#day'),off;
    function has(k,v){return left.some(function(t){return t[k]===v})}
    say('what',shut($$('input[name="what"]',form),function(x){return has('c',x.dataset.c)}),M.offWhat);
    var c=ticked('what');if(c)left=left.filter(function(t){return t.c===c.dataset.c});
    off=shut([].slice.call(lev.options,1),function(o){return has('lv',o.value)});if(lev.selectedOptions[0].disabled)lev.selectedIndex=0;
    var none=off.length===lev.options.length-1;if(lev.selectedIndex)left=left.filter(function(t){return t.lv===lev.value});
    shut([].slice.call(day.options,1),function(o){return has('d',o.value)});if(day.selectedOptions[0].disabled)day.selectedIndex=0;
    var days=[].slice.call(day.options,1).filter(function(o){return !o.disabled}).map(function(o){return o.value});
    $('#off-lev').textContent=[none?M.noLev:off.length?M.offLev.replace('%',off.join(sep)):'',days.length<day.options.length-1?M.days2.replace('%',names(days)):''].join(' ').trim();
    if(day.selectedIndex)left=left.filter(function(t){return t.d===day.value});
    say('time',shut($$('input[name="time"]',form),function(x){return has('w',x.dataset.w)}),M.offTime)}
  form.addEventListener('change',week);week();
  form.addEventListener('change',function(e){if(e.target.name!=='nm'&&cls.value){cls.value='';chosen.hidden=true;$$('.t').forEach(function(b){b.setAttribute('aria-pressed','false')})}});
  /* timetable */
  var f=$('#filters'),tiles=$$('.t'),count=$('#count');
  tiles.forEach(function(b){b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){tiles.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});fill(b.dataset);$('#richiesta').scrollIntoView()})});
  /* phones show one day: today's to begin with, or the first that has something */
  function turn(){var rs=$$('.dr'),days=$$('.day');rs.forEach(function(r,i){r.disabled=days[i].classList.contains('gone')});var c=$('.dr:checked');if(!c||c.disabled){c=$('.dr:not(:disabled)');if(c)c.checked=true}}
  var today=$('[data-day][aria-current]');if(today&&$('#dr'+today.dataset.day))$('#dr'+today.dataset.day).checked=true;
  function sift(){var v={};['c','a','w'].forEach(function(k){v[k]=$('input[name="'+k+'"]:checked',f).value});var n=0;
    tiles.forEach(function(b){var ok=['c','a','w'].every(function(k){return !v[k]||b.dataset[k]===v[k]});b.classList.toggle('off',!ok);b.disabled=!ok;b.parentNode.classList.toggle('gone',!ok);if(ok)n++});$$('.day').forEach(function(x){x.classList.toggle('gone',!$('.t:not(.off)',x))});
    turn();count.textContent=n>1?M.lessons.replace('%',n):n?M.one:M.none}
  f.addEventListener('change',sift);f.addEventListener('submit',function(e){e.preventDefault()});
  $$('[data-show]').forEach(function(a){a.addEventListener('click',function(){f.reset();var i=$('input[name="c"][value="'+a.dataset.show+'"]',f);if(i)i.checked=true;sift()})});
  /* level check */
  var box=$('#quiz'),fb=$('div.fb',box),next=$('.next',box),res=$('.res',box),dots=$$('.dots i',box),list,at,good;
  function lang(){return $('input[name="ql"]:checked',box).value}
  function show(n,quiet){at=n;list.forEach(function(q,i){q.classList.toggle('on',i===n)});dots[n].className='now';fb.textContent='';next.hidden=true;fb.appendChild(el('span','',M.of.replace('%',n+1)));if(!quiet)list[n].focus()}
  function start(quiet){list=$$('.q[data-l="'+lang()+'"]',box);$$('.q',box).forEach(function(q){q.classList.remove('on');$$('button',q).forEach(function(b){b.disabled=false;b.classList.remove('good','bad')});var g=$('.gap',q);if(q._g)g.innerHTML=q._g;else q._g=g.innerHTML;g.className='gap'});
    dots.forEach(function(x){x.className=''});good=0;res.hidden=true;fb.hidden=false;show(0,quiet)}
  function answer(q,b){var right=$('[data-ok]',q),ok=b===right;$$('button',q).forEach(function(x){x.disabled=true});right.classList.add('good');if(!ok&&b.parentNode===right.parentNode)b.classList.add('bad');if(ok)good++;
    var g=$('.gap',q);g.textContent=right.textContent;g.className='gap full';dots[at].className=ok?'yes':'no';
    fb.textContent='';fb.appendChild(el('b',ok?'':'no',ok?M.right:M.wrong.replace('%',right.textContent)));fb.appendChild(d.createTextNode(' '+$('.why',q).textContent));
    next.textContent=at<5?M.next:M.end;next.hidden=false;next.focus({preventScroll:true})}
  $$('.q',box).forEach(function(q){q.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&!b.disabled)answer(q,b)})});
  function result(){var l=lang(),lv=good<2?'A1':good<4?'A2':good<6?'B1':'B2',ul=$('.res-cls',res),seen={},mine=[];
    list.forEach(function(q){q.classList.remove('on')});fb.hidden=true;next.hidden=true;res.hidden=false;
    $('.res-k',res).textContent=M.start;$('.res-lv',res).textContent=lv;$('.res-n',res).textContent=M.score.replace('%',good);$('.res-can',res).textContent=M.can[lv];
    var s=$('.res-say',res);s.lang=l;s.textContent=$('#say [data-l="'+l+'-'+lv+'"]').textContent;$('h3',res).textContent=M.classes;ul.textContent='';
    tiles.forEach(function(b){var t=b.dataset;if(t.c!==l||t.lv!==lv||t.a!=='a')return;if(!mine.length)mine.push(t);(seen[t.t]=seen[t.t]||[]).push(t.d)});
    Object.keys(seen).forEach(function(k){var li=el('li'),h=el('b','ltr',k);li.appendChild(el('span','',seen[k].join(SITE.lang==='ar'?'، ':', ')));li.appendChild(h);ul.appendChild(li)});
    var p=$('[data-put]',res);p.textContent=M.put;p.onclick=function(){if(mine[0]){fill(mine[0]);tiles.forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset===mine[0]))})}};$('[data-again]',res).textContent=M.again;res.focus()}
  next.addEventListener('click',function(){at<5?show(at+1):result()});$('[data-again]',box).addEventListener('click',function(){start()});
  $('.pick2',box).addEventListener('change',function(){start(true)});start(true);
  /* phone bar: away while the hero, the scene or the form is on screen */
  var bar=$('#bar');if(bar&&'IntersectionObserver' in window){var on=new Set(),io=new IntersectionObserver(function(es){es.forEach(function(e){on[e.isIntersecting?'add':'delete'](e.target)});bar.classList.toggle('away',on.size>0)});['.hero','.say','.ask'].forEach(function(s){io.observe($(s))})}
})();
