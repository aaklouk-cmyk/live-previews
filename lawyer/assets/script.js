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

/* postilla: how long do I have? and area picked from the page. Nothing leaves this screen */
(function(){
  var d=document,M=SITE.msg,L=SITE.lang==='ar'?'ar-u-nu-latn-ca-gregory':SITE.lang==='en'?'en-GB':SITE.lang,box=d.getElementById('arrived'),DAY=864e5;
  function iso(t){return new Date(t).toISOString().slice(0,10)}
  function fmt(t,o){o.timeZone='UTC';return new Intl.DateTimeFormat(L,o).format(new Date(t))}
  /* today in the firm's own time zone, as a plain day */
  var p={};new Intl.DateTimeFormat('en-GB',{timeZone:SITE.tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
  var today=Date.UTC(+p.year,p.month-1,+p.day);box.value=iso(today);
  function left(n){return n===0?M.today:n===1?M.one:n===2?M.two:(n<11?M.few:M.left).replace('%',n)}
  function cell(t,c,x){return '<span class="'+c+'">'+(x||new Date(t).getUTCDate())+'</span>'}
  function show(){var pick=d.querySelector('[name=kind]:checked'),t=Date.parse(box.value+'T00:00:00Z');
    d.querySelectorAll('.kind').forEach(function(k){var on=k.id==='k-'+pick.value;k.hidden=!on;var big=k.querySelector('.due-date b'),cal=k.querySelector('.cal'),by=k.querySelector('.due-by'),rest=k.querySelector('.due-left');[big,by,rest].forEach(function(e){if(e.dataset.n==null)e.dataset.n=e.textContent});if(!on)return;
      /* no date: say how many days, not a day */
      if(isNaN(t)){[big,by,rest].forEach(function(e){e.textContent=e.dataset.n});cal.innerHTML='';return}
      var end=t+k.dataset.main*DAY,all=k.dataset.days.trim().split(' ').map(function(n){return t+n*DAY}),last=Math.max.apply(null,all),n=Math.round((end-today)/DAY);
      /* Italian: entro il 9, entro l'8, entro l'11 */
      var day=new Date(end).getUTCDate();by.textContent=SITE.lang==='it'&&(day===8||day===11)?by.dataset.by.replace(/il$/,"l'"):by.dataset.by;big.textContent=fmt(end,{day:'numeric',month:'long'});
      var wd=fmt(end,{weekday:'long'});rest.textContent=wd.charAt(0).toUpperCase()+wd.slice(1)+'. '+(t>today?M.future:n<0?M.past:left(n)+'.');
      /* the weeks from the day it arrived to the last day, with the date circled */
      var a=t-((new Date(t).getUTCDay()+6)%7)*DAY,z=last+(6-(new Date(last).getUTCDay()+6)%7)*DAY,h=M.wd.map(function(w){return cell(0,'wd',w)}).join('');
      for(var q=a;q<=z;q+=DAY){var c=q<t||q>last?'off':'in';if(q===t)c='arr0';if(q!==end&&all.indexOf(q)>-1)c+=' mid0';if(q===end)c='end0';if(q===today&&q!==t)c+=' now0';h+=cell(q,c)}
      var m1=fmt(t,{month:'long',year:'numeric'}),m2=fmt(last,{month:'long',year:'numeric'});
      cal.innerHTML='<p class="cal-m"></p><div class="cal-g ltrd">'+h+'</div>';cal.firstChild.textContent=m1===m2?m1:m1+(SITE.lang==='ar'?'، ':', ')+m2;
      var ring=k.querySelector('.due .mk-i').cloneNode(true);cal.querySelector('.end0').appendChild(ring)})}
  d.querySelectorAll('[name=kind]').forEach(function(r){r.addEventListener('change',show)});box.addEventListener('change',show);show();
  /* links that carry the area into the request */
  d.querySelectorAll('a[data-area]').forEach(function(a){a.addEventListener('click',function(){var r=d.querySelector('[name=area][data-id="'+a.dataset.area+'"]');if(r)r.checked=true})});
})();
