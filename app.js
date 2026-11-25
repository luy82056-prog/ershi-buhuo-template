(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body=document.body,bar=document.querySelector('.reading-progress'),topbar=document.querySelector('.topbar'),toggle=document.querySelector('.motion-toggle');
  let paused=reduced,lastScroll=scrollY,lastFrame=0;
  if(reduced){body.classList.add('paused');toggle.textContent='播放动效';toggle.setAttribute('aria-pressed','true')}
  // Line-by-line typography; only the ink moves, so layout stays stable.
  document.querySelectorAll('.display.reveal').forEach(el=>{
    const lines=el.innerHTML.split(/<br\s*\/?\s*>/i);
    el.innerHTML=lines.map((line,i)=>`<span class="title-line"><span class="line-ink" style="--line-index:${i}">${line}</span></span>`).join('');
  });
  const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{
    e.target.classList.toggle('is-in-view',e.isIntersecting);
    if(e.isIntersecting)e.target.classList.add('section-entered');
  }),{threshold:0,rootMargin:'20px'});
  document.querySelectorAll('main>section').forEach(el=>sectionObserver.observe(el));
  // Follow the section being read while keeping every anchor's native scrolling.
  const navLinks=[...document.querySelectorAll('.topbar nav a[href^="#"]')];
  const navGroups={path:['path','questions'],solutions:['solutions','monthly','portfolio','portfolio-posters','portfolio-internships','knowledge','network','career','partner'],mentors:['mentors','experts'],reviews:['reviews'],join:['objections','boundaries','early','join','faq','audience','faq-details','payment']};
  const navSections=[...document.querySelectorAll('main>section')],navVisible=new Set();
  function updateNavigation(){
    const readingLine=Math.max(96,innerHeight*.28);
    const candidates=[...navVisible].map(el=>({el,rect:el.getBoundingClientRect()}));
    const current=candidates.find(item=>item.rect.top<=readingLine&&item.rect.bottom>readingLine)||candidates.sort((a,b)=>Math.abs(a.rect.top-readingLine)-Math.abs(b.rect.top-readingLine))[0];
    const group=current?Object.keys(navGroups).find(key=>navGroups[key].includes(current.el.id)):null;
    navLinks.forEach(link=>{const active=link.hash==='#'+group;link.classList.toggle('is-active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  }
  const navObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)navVisible.add(entry.target);else navVisible.delete(entry.target)});updateNavigation()},{rootMargin:'-76px 0px -55% 0px',threshold:[0,.15,.35,.6,1]});
  navSections.forEach(el=>navObserver.observe(el));
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');observer.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  const hero=document.querySelector('.hero'),light=document.querySelector('.hero-light');
  let lx=innerWidth*.65,ly=innerHeight*.4,tx=lx,ty=ly;
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;light.style.opacity=paused?'0':'1'});
  hero.addEventListener('pointerleave',()=>light.style.opacity='0');

  // A star remains illuminated after it is reached. The sequence never resets.
  const stars=[...document.querySelectorAll('.star-step')],mobileStars=[...document.querySelectorAll('.star-mobile li')],line=document.querySelector('.star-lit-line');
  let starIndex=-1,starElapsed=500,starVisible=false,starHeld=false;
  new IntersectionObserver(es=>{starVisible=es.some(e=>e.isIntersecting)},{threshold:.28}).observe(document.querySelector('.path'));
  const totalLength=line.getTotalLength();
  const lengths=stars.map((el,index)=>{if(index===0)return 0;if(index===stars.length-1)return 1;const x=parseFloat(el.style.getPropertyValue('--x'))*12,y=parseFloat(el.style.getPropertyValue('--y'))*4.2;let best=0,dist=Infinity;for(let n=0;n<=1800;n++){const p=line.getPointAtLength(totalLength*n/1800),d=(p.x-x)**2+(p.y-y)**2;if(d<dist){dist=d;best=n/1800}}return best});
  function lightStar(i){[stars,mobileStars].forEach(items=>items.forEach((el,n)=>{el.classList.toggle('lit',n<=i);el.classList.toggle('active',n===i)}));line.style.strokeDashoffset=1-lengths[i]}
  [stars,mobileStars].forEach(items=>items.forEach((el,i)=>{el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','点亮至第 '+(i+1)+' 步：'+el.textContent.trim());const choose=()=>{starHeld=true;starIndex=i;starElapsed=0;lightStar(i)};el.addEventListener('pointerenter',choose);el.addEventListener('pointerleave',()=>starHeld=false);el.addEventListener('focus',choose);el.addEventListener('blur',()=>starHeld=false);el.addEventListener('click',()=>{choose();starHeld=false});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}})}));
  if(reduced){starIndex=7;lightStar(7)}
  const months=[...document.querySelectorAll('.month-card')];let monthIndex=0,monthElapsed=0,monthVisible=false,monthHeld=false;
  new IntersectionObserver(es=>monthVisible=es.some(e=>e.isIntersecting),{threshold:.2}).observe(document.querySelector('.monthly'));
  months[0].classList.add('active');months[0].style.setProperty('--month-progress','0');
  months.forEach((el,i)=>{el.tabIndex=0;const choose=()=>{months[monthIndex].classList.remove('active');monthIndex=i;el.classList.add('active');el.style.setProperty('--month-progress','0');monthElapsed=0;monthHeld=true};el.addEventListener('pointerenter',choose);el.addEventListener('pointerleave',()=>monthHeld=el===document.activeElement);el.addEventListener('focus',choose);el.addEventListener('blur',()=>monthHeld=el.matches(':hover'));el.addEventListener('click',()=>{choose();monthHeld=el===document.activeElement||el.matches(':hover')});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}})});

  const steps=[...document.querySelectorAll('.steps li')];
  let stepIndex=0,stepElapsed=0,stepsVisible=false,stepsHeld=false;
  if(steps.length){steps[0].classList.add('current');new IntersectionObserver(es=>stepsVisible=es.some(e=>e.isIntersecting),{threshold:.25}).observe(document.querySelector('.steps'))}

  steps.forEach((el,i)=>{el.tabIndex=0;const choose=()=>{steps[stepIndex].classList.remove('current');stepIndex=i;el.classList.add('current');stepElapsed=0;stepsHeld=true};el.addEventListener('pointerenter',choose);el.addEventListener('pointerleave',()=>stepsHeld=false);el.addEventListener('focus',choose);el.addEventListener('blur',()=>stepsHeld=false)});

  // Connect the consultation steps with one continuous downward water path.
  const flow=document.querySelector('.consult-flow');
  function measureFlow(){if(!flow)return;const h=flow.clientHeight;const ys=[...flow.querySelectorAll('.steps li')].map(el=>el.offsetTop+el.offsetHeight/2);if(!ys.length)return;let d=`M20 ${ys[0]}`;for(let i=1;i<ys.length;i++){const mid=(ys[i-1]+ys[i])/2,x=i%2?38:2;d+=` C${x} ${mid-12},${x} ${mid+12},20 ${ys[i]}`;}flow.querySelector('svg').setAttribute('viewBox',`0 0 40 ${h}`);flow.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));}
  if(flow)new ResizeObserver(measureFlow).observe(flow);measureFlow();
  const consultGallery=document.querySelector('.consult-gallery');
  const consultCount=document.querySelector('.consult-count');
  const galleryButtons=[...document.querySelectorAll('[data-gallery-dir]')];
  function galleryIndex(){const slides=[...consultGallery.children].filter(e=>e.tagName==='FIGURE');let nearest=0;slides.forEach((el,i)=>{if(Math.abs(el.offsetTop-consultGallery.scrollTop)<Math.abs(slides[nearest].offsetTop-consultGallery.scrollTop))nearest=i});return {slides,index:nearest};}
  function updateGallery(){const {slides,index}=galleryIndex();consultCount.textContent=`${index+1} / ${slides.length}`;galleryButtons.forEach(button=>button.disabled=Number(button.dataset.galleryDir)<0?index===0:index===slides.length-1);}
  galleryButtons.forEach(button=>button.addEventListener('click',()=>{const {slides,index}=galleryIndex(),next=Math.max(0,Math.min(slides.length-1,index+Number(button.dataset.galleryDir)));consultGallery.scrollTo({top:slides[next].offsetTop,behavior:reduced?'instant':'smooth'});}));
  if(consultGallery){consultGallery.addEventListener('scroll',updateGallery,{passive:true});new ResizeObserver(updateGallery).observe(consultGallery);updateGallery();}


  // The page keeps native scrolling. Only background photography has delayed motion.
  const movingPhotos=[...document.querySelectorAll('.hero-scene,.network-photos img')].map(el=>({el,host:el.parentElement,visible:false,y:0}));
  movingPhotos.forEach(photo=>new IntersectionObserver(es=>photo.visible=es.some(e=>e.isIntersecting),{rootMargin:'80px'}).observe(photo.host));
  const finePointer=matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(finePointer)document.querySelectorAll('.glow-button,.top-cta,.rail-arrow,.gallery-arrow').forEach(el=>{
    el.addEventListener('pointermove',e=>{if(paused)return;const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--mx',x*10+'px');el.style.setProperty('--my',y*10+'px');el.style.setProperty('--glow-x',(x+.5)*100+'%');el.style.setProperty('--glow-y',(y+.5)*100+'%')});
    el.addEventListener('pointerleave',()=>{el.style.setProperty('--mx','0px');el.style.setProperty('--my','0px')});
  });
  const dynamicLabels=[...document.querySelectorAll('.school-cloud span,.tag-group span,.payment-benefits span,.product-catalog header>span,.eyebrow,.memo-included')];
  function resetLabelLight(el){el.style.setProperty('--label-x','50%');el.style.setProperty('--label-y','50%')}
  if(finePointer)dynamicLabels.forEach(el=>{
    el.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;el.style.setProperty('--label-x',Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))+'%');el.style.setProperty('--label-y',Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))+'%')});
    el.addEventListener('pointerleave',()=>resetLabelLight(el));
  });

  // Native horizontal rails with repeated groups: smooth, seamless, draggable.
  const rails=[];
  document.querySelectorAll('[data-speed]').forEach(el=>{
    el.tabIndex=0;el.setAttribute('role','region');if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label','可左右滑动的图片轮播');
    const originals=[...el.children];
    const state={el,count:originals.length,span:0,pos:0,drag:false,moved:false,startX:0,startPos:0,visible:false,hover:false,focused:false,idle:0,velocity:0,lastX:0,lastT:0,speed:Number(el.dataset.speed),auto:0};
    for(let g=0;g<2;g++) originals.forEach(node=>{const clone=node.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.dataset.clone='true';if(clone.hasAttribute('tabindex'))clone.tabIndex=-1;clone.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]').forEach(control=>control.tabIndex=-1);el.appendChild(clone)});
    function measure(){const first=el.children[0],next=el.children[state.count];if(!first||!next)return;const span=next.offsetLeft-first.offsetLeft;if(span<=0)return;const local=state.span?((el.scrollLeft%state.span)+state.span)%state.span:0;state.span=span;state.pos=span+local;el.scrollLeft=state.pos;el.classList.add('rail-ready')}
    new ResizeObserver(measure).observe(el);el.querySelectorAll('img').forEach(img=>{img.draggable=false;img.addEventListener('load',measure,{once:true})});measure();
    new IntersectionObserver(es=>state.visible=es.some(e=>e.isIntersecting),{rootMargin:'80px'}).observe(el);
    function interact(){state.idle=performance.now()+2200;state.auto=0;state.velocity=0}
    el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&finePointer){state.hover=true;interact()}});
    el.addEventListener('pointerleave',()=>{state.hover=false;state.idle=performance.now()+1000});
    el.addEventListener('pointerdown',e=>{interact();state.moved=false;if(e.pointerType==='touch')return;state.drag=true;state.startX=state.lastX=e.clientX;state.startPos=el.scrollLeft;state.lastT=performance.now();el.classList.add('is-dragging');});
    el.addEventListener('pointermove',e=>{if(!state.drag)return;const now=performance.now(),dx=e.clientX-state.startX;if(Math.abs(dx)>5){state.moved=true;el.setPointerCapture(e.pointerId)}state.velocity=-(e.clientX-state.lastX)/Math.max(8,now-state.lastT)*1000;state.lastX=e.clientX;state.lastT=now;state.pos=state.startPos-dx;el.scrollLeft=state.pos;});
    const release=()=>{state.drag=false;state.idle=performance.now()+2200;el.classList.remove('is-dragging')};
    el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);el.addEventListener('pointerleave',()=>{if(state.drag&&!state.moved)release()});
    el.addEventListener('touchstart',interact,{passive:true});el.addEventListener('touchend',()=>state.idle=performance.now()+2400,{passive:true});el.addEventListener('wheel',interact,{passive:true});el.addEventListener('focusin',()=>{state.focused=true;interact()});el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget)){state.focused=false;interact()}});el.addEventListener('keydown',interact);
    el.addEventListener('click',e=>{if(state.moved){e.preventDefault();e.stopPropagation();state.moved=false}},true);
    el.addEventListener('scroll',()=>{if(!state.drag&&(state.focused||performance.now()<state.idle))state.pos=el.scrollLeft},{passive:true});
    rails.push(state);
  });
  document.querySelectorAll('.rail-arrow').forEach(button=>button.addEventListener('click',()=>{const state=rails.find(r=>r.el.id===button.dataset.rail);if(!state)return;state.idle=performance.now()+2600;state.velocity=0;state.auto=0;state.el.scrollBy({left:Number(button.dataset.dir)*(state.el.firstElementChild.offsetWidth+24),behavior:reduced?'instant':'smooth'})}));

  function frame(t){const dt=Math.min((t-lastFrame)/1000,.04);lastFrame=t;const y=scrollY,range=Math.max(1,document.documentElement.scrollHeight-innerHeight);bar.style.transform=`scaleX(${y/range})`;if(y>lastScroll+8&&y>200)topbar.classList.add('hide');else if(y<lastScroll-8||y<90)topbar.classList.remove('hide');lastScroll=y;
    if(!paused&&!document.hidden){lx+=(tx-lx)*.12;ly+=(ty-ly)*.12;light.style.setProperty('--lx',lx+'px');light.style.setProperty('--ly',ly+'px');
      movingPhotos.forEach(photo=>{if(!photo.visible)return;const r=photo.host.getBoundingClientRect();const max=photo.el.classList.contains('hero-scene')?42:16;const target=Math.max(-max,Math.min(max,(innerHeight/2-r.top-r.height/2)*.075));photo.y+=(target-photo.y)*Math.min(1,dt*5);photo.el.style.setProperty('--photo-y',photo.y+'px')});
      if(stepsVisible&&!stepsHeld&&steps.length){stepElapsed+=dt*1000;if(stepElapsed>=2600){steps[stepIndex].classList.remove('current');stepIndex=(stepIndex+1)%steps.length;steps[stepIndex].classList.add('current');stepElapsed=0}}
      if(starVisible&&!starHeld&&starIndex<7){starElapsed+=dt*1000;if(starElapsed>=650){lightStar(++starIndex);starElapsed=0}}
      if(monthVisible&&!monthHeld){monthElapsed+=dt*1000;if(monthElapsed>=2700){months[monthIndex].classList.remove('active');monthIndex=(monthIndex+1)%months.length;months[monthIndex].classList.add('active');monthElapsed=0}months[monthIndex].style.setProperty('--month-progress',String(monthElapsed/2700))}
    }
    rails.forEach(s=>{if(!s.span||!s.visible||s.drag)return;const autoAllowed=!paused&&!document.hidden&&!s.hover&&!s.focused&&t>s.idle;let delta=0;
      if(autoAllowed){s.auto+=(s.speed-s.auto)*Math.min(1,dt*2);delta=s.auto*dt}else if(Math.abs(s.velocity)>4&&!paused&&!s.hover&&!s.focused){delta=s.velocity*dt;s.velocity*=Math.pow(.06,dt)}
      if(delta){s.pos+=delta;if(s.pos>=s.span*2)s.pos-=s.span;if(s.pos<s.span)s.pos+=s.span;s.el.scrollLeft=s.pos}else if(s.focused||t<s.idle){s.pos=s.el.scrollLeft}
    });requestAnimationFrame(frame)}requestAnimationFrame(frame);
  toggle.addEventListener('click',()=>{paused=!paused;body.classList.toggle('paused',paused);toggle.textContent=paused?'播放动效':'暂停动效';toggle.setAttribute('aria-pressed',String(paused));light.style.opacity='0';dynamicLabels.forEach(resetLabelLight);rails.forEach(s=>{s.velocity=0;s.auto=0})});
  const zoomSelector='.consult-gallery img,.work-card img,.knowledge-grid img,.career-card img,.internship-resource img,.review-card img,.payment-ticket img';
  function openImage(img){if(document.querySelector('.lightbox'))return;const opener=document.activeElement;const box=document.createElement('div');box.className='lightbox';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',img.alt||'查看大图');box.innerHTML='<button aria-label="关闭大图">×</button><img alt="">';const full=box.querySelector('img');full.src=img.src;full.alt=img.alt;document.body.appendChild(box);const oldOverflow=body.style.overflow;body.style.overflow='hidden';const close=()=>{box.remove();body.style.overflow=oldOverflow;document.removeEventListener('keydown',key);opener?.focus?.()};const key=ev=>{if(ev.key==='Escape')close();if(ev.key==='Tab'){ev.preventDefault();box.querySelector('button').focus()}};box.addEventListener('click',ev=>{if(ev.target===box||ev.target.tagName==='BUTTON')close()});document.addEventListener('keydown',key);box.querySelector('button').focus()}
  document.addEventListener('click',e=>{const img=e.target.closest(zoomSelector);if(img)openImage(img)});
  document.querySelectorAll(zoomSelector).forEach(img=>{if(img.closest('[data-clone]'))return;img.tabIndex=0;img.setAttribute('aria-haspopup','dialog');img.setAttribute('aria-label','查看大图：'+(img.alt||'图片'));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openImage(img)}})});
})();
