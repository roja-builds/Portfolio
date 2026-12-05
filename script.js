(function(){
    var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* name made of particles that scatter and rebuild */
  var c=document.getElementById('art'),x=c.getContext('2d'),W=0,H=0,P=[],m={x:-999,y:-999},G=8;
  var cols=['#D9A93A','#C9B6FF','#F5F0FF'];
  function build(){
    var d=window.devicePixelRatio||1;W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
    x.clearRect(0,0,W,H);var fs=Math.min(W/3.3,H*.85);
    x.font='800 '+fs+'px "Bricolage Grotesque",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText('ROJA',W/2,H/2);
    var img=x.getImageData(0,0,c.width,c.height).data,T=[];G=Math.max(6,Math.round(fs/13));
    for(var yy=0;yy<H;yy+=G)for(var xx=0;xx<W;xx+=G){if(img[(Math.floor(yy*d)*c.width+Math.floor(xx*d))*4+3]>128)T.push([xx,yy])}
    P=T.map(function(t,i){return{tx:t[0],ty:t[1],x:reduce?t[0]:Math.random()*W,y:reduce?t[1]:Math.random()*H,vx:0,vy:0,k:i%3}});
    if(reduce)frame();
  }
  function frame(){
    x.clearRect(0,0,W,H);var i,p,q;
    for(i=0;i<P.length;i++){p=P[i];
      if(!reduce){var dx=p.x-m.x,dy=p.y-m.y,d2=dx*dx+dy*dy;
        if(d2<10000){var r=Math.sqrt(d2)||1,f=(10000-d2)/10000*3;p.vx+=dx/r*f;p.vy+=dy/r*f}
        p.vx+=(p.tx-p.x)*.04;p.vy+=(p.ty-p.y)*.04;p.vx*=.86;p.vy*=.86;p.x+=p.vx;p.y+=p.vy}}
    x.strokeStyle='rgba(201,182,255,.45)';x.lineWidth=1;x.beginPath();
    for(i=0;i<P.length-1;i++){p=P[i];q=P[i+1];if(Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<G*2.2){x.moveTo(p.x,p.y);x.lineTo(q.x,q.y)}}
    x.stroke();
    for(i=0;i<P.length;i++){p=P[i];x.fillStyle=cols[p.k];x.fillRect(p.x-1.5,p.y-1.5,3,3)}
    if(!reduce)requestAnimationFrame(frame);
  }
  function pos(e){var r=c.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top}
  c.addEventListener('pointermove',pos);
  c.addEventListener('pointerleave',function(){m.x=m.y=-999});
  c.addEventListener('pointerdown',function(e){pos(e);if(!reduce)P.forEach(function(p){p.vx+=(Math.random()-.5)*26;p.vy+=(Math.random()-.5)*26})});
  addEventListener('resize',build);
  (document.fonts?document.fonts.ready:Promise.resolve()).then(function(){build();if(!reduce)frame()});

  /* typing line */
  var ty=document.getElementById('typed'),words=['ECE student','Python learner','IoT builder','Aspiring software engineer'];
  if(reduce){ty.textContent='ECE student · Python learner · IoT builder'}
  else{var wi=0,ci=0,del=false;(function type(){var w=words[wi],t=del?40:80;ci+=del?-1:1;ty.textContent=w.slice(0,ci);
    if(!del&&ci===w.length){del=true;t=1400}else if(del&&ci===0){del=false;wi=(wi+1)%words.length;t=350}setTimeout(type,t)})()}

  /* numbers count up when they scroll into view */
  function count(el){var to=+el.dataset.to,dec=+(el.dataset.dec||0),t0=null;if(reduce){el.textContent=to.toFixed(dec);return}
    function st(ts){t0=t0||ts;var k=Math.min(1,(ts-t0)/1200),e=1-Math.pow(1-k,3);el.textContent=(to*e).toFixed(dec);if(k<1)requestAnimationFrame(st)}requestAnimationFrame(st)}
  var nums=[].slice.call(document.querySelectorAll('[data-to]'));
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io.unobserve(e.target)}})},{threshold:.6});nums.forEach(function(n){io.observe(n)})}
  else nums.forEach(count);

  /* flashlight for when the lamp is off */
  function spot(e){var t=e.touches?e.touches[0]:e,r=document.documentElement;r.style.setProperty('--mx',t.clientX+'px');r.style.setProperty('--my',t.clientY+'px')}
  addEventListener('pointermove',spot);addEventListener('touchmove',spot,{passive:true});

  /* live clock: always read from the real clock, never counted up, so it cannot drift */
  var clk=document.getElementById('clk'),dt=document.getElementById('dt');
  var tf=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});
  var df=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric'});
  function tick(){var now=new Date();clk.textContent=tf.format(now).toUpperCase();dt.textContent=df.format(now)+' · Madurai, IST'}
  function schedule(){tick();setTimeout(schedule,1000-(Date.now()%1000)+5)}
  schedule();
  document.addEventListener('visibilitychange',tick);

  /* lamp: on = light room, off = dark room */
  var lamp=document.getElementById('lamp'),lt=document.getElementById('lampt'),root=document.documentElement;
  function setLamp(on){root.setAttribute('data-theme',on?'light':'dark');lamp.setAttribute('aria-pressed',on);lt.textContent=on?'Lights on':'Lights off: look around'}
  setLamp(!matchMedia('(prefers-color-scheme: dark)').matches);
  lamp.addEventListener('click',function(){setLamp(lamp.getAttribute('aria-pressed')!=='true')});

  /* doors: content lives inside the door */
  var doors=[].slice.call(document.querySelectorAll('.door'));
  doors.forEach(function(d){
    var inn=d.querySelector('.in'),items=[].slice.call(inn.querySelectorAll('.item')),sl=document.createElement('div');
    sl.className='slides';sl.tabIndex=0;sl.setAttribute('aria-label','Swipe or use the arrow keys for the next item');
    items.forEach(function(it){sl.appendChild(it)});
    [].forEach.call(inn.querySelectorAll('.stack'),function(q){q.remove()});
    inn.insertBefore(sl,inn.querySelector('.close'));
    if(items.length<2)return;
    var nav=document.createElement('div');nav.className='nav';
    nav.innerHTML='<button type="button" aria-label="Previous">&#8592;</button><button type="button" aria-label="Next">&#8594;</button><span class="cnt" aria-live="polite"></span><span class="hint">swipe</span>';
    inn.insertBefore(nav,inn.querySelector('.close'));
    var b=nav.querySelectorAll('button'),cnt=nav.querySelector('.cnt');
    function step(){return items[1].offsetLeft-items[0].offsetLeft}
    function upd(){var i=Math.round(sl.scrollLeft/step());cnt.textContent=(i+1)+' / '+items.length;b[0].disabled=i<=0;b[1].disabled=i>=items.length-1}
    function go(k){sl.scrollBy({left:k*step(),behavior:reduce?'auto':'smooth'})}
    b[0].onclick=function(){go(-1)};b[1].onclick=function(){go(1)};
    sl.addEventListener('scroll',upd);
    sl.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){go(1);e.preventDefault()}if(e.key==='ArrowLeft'){go(-1);e.preventDefault()}});
    upd();
  });
  function setOpen(d,on){
    d.classList.toggle('open',on);
    var l=d.querySelector('.leaf');l.setAttribute('aria-expanded',on);l.tabIndex=on?-1:0;
    d.querySelector('.in').scrollTop=0;var sl=d.querySelector('.slides');if(sl)sl.scrollLeft=0;
  }
  doors.forEach(function(d){
    d.querySelector('.leaf').addEventListener('click',function(){
      doors.forEach(function(o){setOpen(o,o===d)});
      setTimeout(function(){d.scrollIntoView({behavior:reduce?'auto':'smooth',inline:'center',block:'nearest'})},reduce?0:300);
    });
    d.querySelector('.close').addEventListener('click',function(){setOpen(d,false);d.querySelector('.leaf').focus()});
  });
})();