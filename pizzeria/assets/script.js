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

/* pizzeria: filter, order, table plan, one pizza up close */
(function(){
  var d=document,M=SITE.msg,sep=SITE.lang==='ar'?'، ':', ',$=function(i){return d.getElementById(i)},all=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  function money(n){var s=M.money.whole&&n%1===0?String(n):n.toFixed(2);return M.money.before+s.replace('.',M.money.sep)+M.money.after}
  all('[data-p]').forEach(function(e){e.textContent=money(+String(e.dataset.p).replace(',','.'))});
  /* the menu */
  var pies=all('.pz').map(function(li){return{li:li,id:li.dataset.id,price:+li.dataset.price,a:li.dataset.a.trim().split(/\s+/),k:li.dataset.k.trim().split(/\s+/),n:li.querySelector('h3').textContent,q:0}});
  /* filter: what does not fit steps back, nothing is hidden */
  var chips=all('.chip'),reset=$('reset');
  function sieve(){var on=chips.filter(function(c){return c.getAttribute('aria-pressed')==='true'}),fit=0;
    pies.forEach(function(p){var out=on.some(function(c){var f=c.dataset.f,k=c.dataset.kind;return k==='a'?p.a.indexOf(f)>-1:k==='k'?p.k.indexOf(f)>-1:(p.k.indexOf('carne')>-1||p.a.some(function(x){return x==='latte'||x==='pesce'||x==='uova'}))});p.li.classList.toggle('out',out);if(!out)fit++});
    $('fits').textContent=on.length?(fit===0?M.fits0:fit===1?M.fits1:M.fits).replace('%1',fit).replace('%2',pies.length):'';reset.hidden=!on.length}
  chips.forEach(function(c){c.addEventListener('click',function(){c.setAttribute('aria-pressed',String(c.getAttribute('aria-pressed')!=='true'));sieve()})});
  reset.addEventListener('click',function(){chips.forEach(function(c){c.setAttribute('aria-pressed','false')});sieve();chips[0].focus()});
  /* order */
  var lines=$('lines'),any=$('o-list').value,cur=0,total=0;
  function stepper(p){var s=d.createElement('div');s.className='step';s.innerHTML='<button type="button"><i></i></button><output></output><button type="button" class="plus"><i></i></button>';var b=s.querySelectorAll('button');
    b[0].setAttribute('aria-label',M.less.replace('%',p.n));b[1].setAttribute('aria-label',M.more.replace('%',p.n));b[0].onclick=function(){put(p,-1)};b[1].onclick=function(){put(p,1)};return s}
  function put(p,v){p.q=Math.max(0,Math.min(20,p.q+v));draw()}
  function draw(){var n=0,sum=0,list=[];pies.forEach(function(p){n+=p.q;sum+=p.q*p.price;if(p.q)list.push(p.q+' × '+p.n);
      p.li.classList.toggle('in',p.q>0);p.li.querySelector('.n').textContent=p.q||'';p.li.querySelector('.add').setAttribute('aria-label',M.more.replace('%',p.n)+(p.q?'. '+M.added.replace('%',p.q):''));
      if(p.q&&!p.row){p.row=d.createElement('li');p.row.innerHTML='<img alt="" width="1000" height="1000"><span></span><b class="ltr"></b>';var im=p.li.querySelector('img');p.row.firstChild.src=im.currentSrc||im.src;p.row.children[1].textContent=p.n;p.row.appendChild(stepper(p));lines.appendChild(p.row)}
      if(!p.q&&p.row){var had=p.row.contains(d.activeElement);p.row.remove();p.row=null;if(had){var t=lines.querySelector('button')||$('o-day');t.focus()}}
      if(p.row){p.row.querySelector('output').textContent=p.q;p.row.querySelector('b').textContent=money(p.q*p.price)}});
    $('empty').hidden=n>0;$('sum').textContent=money(sum);$('o-list').value=list.join(sep)||any;$('o-sum').value=n?money(sum):'';
    $('dock-n').textContent=n?(n===1?M.pizza1:M.pizzaN.replace('%',n)):M.order;$('dock-sum').hidden=!n;$('dock-sum').textContent=money(sum);
    var pr=$('t-pz');pr.hidden=!n;pr.lastElementChild.textContent=list.join(sep);$('t-list').value=list.join(sep);
    $('cu-q').textContent=pies[cur].q;total=sum;table()}
  pies.forEach(function(p,i){p.li.querySelector('.add').addEventListener('click',function(){put(p,1)});p.li.querySelector('.pic').addEventListener('click',function(){show(i);var b=$('close-up');if(b.showModal)b.showModal();else b.setAttribute('open','')})});
  /* one pizza up close */
  var box=$('close-up');
  function show(i){cur=(i+pies.length)%pies.length;var p=pies[cur],t=function(s){return p.li.querySelector(s).textContent};var im=p.li.querySelector('img');$('cu-img').srcset=im.srcset;$('cu-img').src=im.getAttribute('src');$('cu-n').textContent=p.n;$('cu-price').textContent=t('.price');$('cu-m').textContent=t('.m');$('cu-d').textContent=t('.d');$('cu-al').textContent=all('.al span:not(.sr)',p.li).map(function(x){return x.textContent}).join(sep);$('cu-q').textContent=p.q}
  all('[data-cu]').forEach(function(b){b.addEventListener('click',function(){put(pies[cur],+b.dataset.cu)})});
  all('[data-go]').forEach(function(b){b.addEventListener('click',function(){show(cur+ +b.dataset.go)})});
  $('cu-x').addEventListener('click',function(){box.close?box.close():box.removeAttribute('open')});
  box.addEventListener('click',function(e){if(e.target===box)box.close()});
  box.addEventListener('keydown',function(e){var r=d.documentElement.dir==='rtl'?-1:1;if(e.key==='ArrowRight')show(cur+r);if(e.key==='ArrowLeft')show(cur-r)});
  /* tables: the smallest that fits lights up */
  var n=$('t-n'),tabs=all('.tb'),cover=+$('t-cover').dataset.c;$('t-row').hidden=false;
  function table(){var k=Math.max(1,Math.min(20,parseInt(n.value,10)||1)),side=d.querySelector('[name=lato]:checked').dataset.side,need=k<3?2:k<5?4:k<9?8:0,c=0;
    tabs.forEach(function(t){var on=need===+t.dataset.seats&&t.dataset.side===side;t.classList.toggle('lit',on);if(on)c++});
    $('tables').textContent=!need?M.tablesMore:c===0?M.tables0:c===1?M.table1:M.tables.replace('%',c);
    var s=total;$('t-cover').textContent=k+' × '+money(cover);$('t-cov').value=k+' × '+money(cover);$('t-sum').value=$('t-tot').textContent=money(s+k*cover)}
  n.addEventListener('input',table);n.addEventListener('change',function(){n.value=Math.max(1,Math.min(20,parseInt(n.value,10)||1));table()});
  all('[name=lato]').forEach(function(r){r.addEventListener('change',table)});
  all('[data-step]').forEach(function(b){b.addEventListener('click',function(){n.value=Math.max(1,Math.min(20,(parseInt(n.value,10)||1)+ +b.dataset.step));table()})});
  tabs.forEach(function(t){t.addEventListener('click',function(){n.value=t.dataset.seats;var r=d.querySelector('[name=lato][data-side='+t.dataset.side+']');r.checked=true;table()})});
  draw();sieve();
  /* the dock waits while the first screen or the pinned scene is on, and comes back for the menu */
  if('IntersectionObserver' in window){var busy=[],seen=new IntersectionObserver(function(l){l.forEach(function(e){var i=busy.indexOf(e.target);if(e.isIntersecting&&i<0)busy.push(e.target);if(!e.isIntersecting&&i>-1)busy.splice(i,1)});
      d.body.classList.toggle('away',busy.some(function(x){return !x.hasAttribute('data-scrolly')||x.hasAttribute('data-scroll')}))},{rootMargin:'-25% 0px -12% 0px'});all('.hero,.oven').forEach(function(x){seen.observe(x)})}
  /* the dock steps aside while someone types */
  d.addEventListener('focusin',function(e){d.body.classList.toggle('typing',/^(INPUT|SELECT)$/.test(e.target.tagName)&&!/radio/.test(e.target.type))});
  d.addEventListener('focusout',function(){d.body.classList.remove('typing')});
})();
