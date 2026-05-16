
// Custom cursor
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;cursor.style.left=mx+'px';cursor.style.top=my+'px'});
function animRing(){rx+=(mx-rx)*.12;ry+=(my-ry)*.12;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(animRing)}
animRing();

// ── CINEMATIC LIVE WALLPAPER ENGINE ──────────────────────────────
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let W, H;
function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
resize();
window.addEventListener('resize', resize);

let t = 0;

// ── AURORA NEBULA ORBS ────────────────────────────────────────────
const orbs = [
  { x:.15, y:.35, r:.55, cr:'20,80,180',  sp:.00018, ox:0, oy:0 },
  { x:.82, y:.25, r:.45, cr:'180,60,20',  sp:.00022, ox:1, oy:1 },
  { x:.50, y:.80, r:.50, cr:'100,20,160', sp:.00015, ox:2, oy:2 },
  { x:.30, y:.70, r:.35, cr:'20,140,100', sp:.00020, ox:3, oy:3 },
  { x:.75, y:.65, r:.40, cr:'232,140,0',  sp:.00017, ox:4, oy:4 },
];

// ── BOKEH CIRCLES ─────────────────────────────────────────────────
const bokeh = Array.from({length:40}, (_,i) => ({
  x: Math.random()*1.2-.1, y: Math.random()*1.2-.1,
  r: Math.random()*28+6,
  alpha: Math.random()*.18+.04,
  speed: Math.random()*.0003+.0001,
  offset: Math.random()*Math.PI*2,
  gold: Math.random()>.7
}));

// ── DUST PARTICLES ────────────────────────────────────────────────
const dust = Array.from({length:90}, () => ({
  x: Math.random()*W, y: Math.random()*H,
  vx: (Math.random()-.5)*.4, vy: -(Math.random()*.5+.1),
  size: Math.random()*1.8+.3,
  alpha: Math.random()*.5+.1,
  gold: Math.random()>.8,
  life: Math.random()
}));

// ── LIGHT STREAKS ─────────────────────────────────────────────────
const streaks = Array.from({length:6}, () => ({
  x: Math.random(), y: Math.random(),
  angle: Math.random()*Math.PI,
  len: Math.random()*.4+.2,
  alpha: Math.random()*.06+.02,
  speed: Math.random()*.001+.0003,
  phase: Math.random()*Math.PI*2
}));

// ── SCANLINES CANVAS ──────────────────────────────────────────────
const scanCanvas = document.createElement('canvas');
const scanCtx = scanCanvas.getContext('2d');
function buildScanlines() {
  scanCanvas.width = 2; scanCanvas.height = 4;
  scanCtx.fillStyle = 'rgba(0,0,0,0)'; scanCtx.fillRect(0,0,2,4);
  scanCtx.fillStyle = 'rgba(0,0,0,0.13)'; scanCtx.fillRect(0,0,2,1);
}
buildScanlines();

// ── LENS FLARE ────────────────────────────────────────────────────
let flareX = .75, flareY = .15, flarePulse = 0;

function drawFrame() {
  t += .008;
  ctx.clearRect(0, 0, W, H);

  // Deep space base
  const bg = ctx.createRadialGradient(W*.5,H*.3,0,W*.5,H*.5,W*.8);
  bg.addColorStop(0,'#0a0510');
  bg.addColorStop(.5,'#050208');
  bg.addColorStop(1,'#020104');
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,W,H);

  // Aurora orbs
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  orbs.forEach(o => {
    const px = (o.x + Math.sin(t*o.sp*1000+o.ox)*0.12)*W;
    const py = (o.y + Math.cos(t*o.sp*800+o.oy)*0.09)*H;
    const rad = o.r * Math.min(W,H);
    const g = ctx.createRadialGradient(px,py,0,px,py,rad);
    g.addColorStop(0,`rgba(${o.cr},0.22)`);
    g.addColorStop(.4,`rgba(${o.cr},0.10)`);
    g.addColorStop(.7,`rgba(${o.cr},0.03)`);
    g.addColorStop(1,`rgba(${o.cr},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px,py,rad,0,Math.PI*2); ctx.fill();
  });
  ctx.restore();

  // Nebula wisps
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for(let i=0;i<3;i++){
    const wx = W*(0.2+i*0.3+Math.sin(t*.3+i)*0.08);
    const wy = H*(0.4+Math.cos(t*.2+i*1.5)*0.15);
    const wg = ctx.createRadialGradient(wx,wy,0,wx,wy,W*.25);
    const alpha = 0.06+Math.sin(t*.5+i)*0.02;
    const cols = ['232,176,0','100,180,255','180,80,255'];
    wg.addColorStop(0,`rgba(${cols[i]},${alpha})`);
    wg.addColorStop(1,`rgba(${cols[i]},0)`);
    ctx.fillStyle=wg;
    ctx.beginPath();ctx.ellipse(wx,wy,W*.3,H*.12,Math.sin(t*.1+i)*0.5,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();

  // Light streaks
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  streaks.forEach(s => {
    const sx = s.x*W, sy = s.y*H;
    const pulse = Math.sin(t*2+s.phase);
    const alpha = s.alpha*(0.5+pulse*.5);
    const lx = Math.cos(s.angle)*s.len*W;
    const ly = Math.sin(s.angle)*s.len*H;
    const sg = ctx.createLinearGradient(sx-lx/2,sy-ly/2,sx+lx/2,sy+ly/2);
    sg.addColorStop(0,'rgba(232,176,0,0)');
    sg.addColorStop(.5,`rgba(255,220,80,${alpha})`);
    sg.addColorStop(1,'rgba(232,176,0,0)');
    ctx.strokeStyle=sg; ctx.lineWidth=1+pulse;
    ctx.beginPath();ctx.moveTo(sx-lx/2,sy-ly/2);ctx.lineTo(sx+lx/2,sy+ly/2);ctx.stroke();
    s.x += s.speed; if(s.x>1.1) s.x=-.1;
  });
  ctx.restore();

  // Bokeh
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  bokeh.forEach(b => {
    const bx = (b.x+Math.sin(t*b.speed*200+b.offset)*.05)*W;
    const by = (b.y+Math.cos(t*b.speed*150+b.offset)*.04)*H;
    const pulse = .6+Math.sin(t*b.speed*500+b.offset)*.4;
    const bg2 = ctx.createRadialGradient(bx,by,0,bx,by,b.r*pulse);
    const col = b.gold ? `232,190,0` : `140,160,255`;
    bg2.addColorStop(0,`rgba(${col},${b.alpha})`);
    bg2.addColorStop(.5,`rgba(${col},${b.alpha*.3})`);
    bg2.addColorStop(1,`rgba(${col},0)`);
    ctx.fillStyle=bg2;
    ctx.beginPath();ctx.arc(bx,by,b.r*pulse,0,Math.PI*2);ctx.fill();
  });
  ctx.restore();

  // Dust particles
  ctx.save();
  dust.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.life -= .002;
    if(p.y<-10||p.life<0){p.x=Math.random()*W;p.y=H+10;p.life=1;p.alpha=Math.random()*.5+.1;}
    ctx.globalAlpha = p.alpha*p.life;
    ctx.fillStyle = p.gold ? '#E8C000' : 'rgba(240,237,230,0.8)';
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
  });
  ctx.restore();

  // Lens flare
  flarePulse = Math.sin(t*.7)*.3+.7;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const fx = flareX*W, fy = flareY*H;
  // Main orb
  const flareGrad = ctx.createRadialGradient(fx,fy,0,fx,fy,120*flarePulse);
  flareGrad.addColorStop(0,`rgba(255,220,80,${0.55*flarePulse})`);
  flareGrad.addColorStop(.2,`rgba(255,180,40,${0.2*flarePulse})`);
  flareGrad.addColorStop(.5,`rgba(255,120,0,${0.08*flarePulse})`);
  flareGrad.addColorStop(1,'rgba(255,80,0,0)');
  ctx.fillStyle=flareGrad;
  ctx.beginPath();ctx.arc(fx,fy,120*flarePulse,0,Math.PI*2);ctx.fill();
  // Cross streak
  for(let a=0;a<4;a++){
    const ang = a*(Math.PI/2)+(Math.PI/4);
    const sg2 = ctx.createLinearGradient(fx,fy,fx+Math.cos(ang)*200,fy+Math.sin(ang)*200);
    sg2.addColorStop(0,`rgba(255,220,80,${0.3*flarePulse})`);
    sg2.addColorStop(1,'rgba(255,220,80,0)');
    ctx.strokeStyle=sg2; ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+Math.cos(ang)*200,fy+Math.sin(ang)*200);ctx.stroke();
  }
  // Ghost flares along axis
  const ghosts = [.3,.5,.65,.8];
  ghosts.forEach((g,i) => {
    const gx = W - fx*g, gy = H - fy*g;
    const gr = ctx.createRadialGradient(gx,gy,0,gx,gy,18+i*8);
    gr.addColorStop(0,`rgba(80,140,255,${0.12*flarePulse})`);
    gr.addColorStop(1,'rgba(80,140,255,0)');
    ctx.fillStyle=gr;
    ctx.beginPath();ctx.arc(gx,gy,18+i*8,0,Math.PI*2);ctx.fill();
  });
  ctx.restore();

  // Scanlines
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = .55;
  const scanPat = ctx.createPattern(scanCanvas,'repeat');
  ctx.fillStyle = scanPat;
  ctx.fillRect(0,0,W,H);
  ctx.restore();

  // Cinematic vignette — wide letterbox feel
  ctx.save();
  const vig = ctx.createRadialGradient(W*.5,H*.5,H*.15,W*.5,H*.5,W*.75);
  vig.addColorStop(0,'rgba(0,0,0,0)');
  vig.addColorStop(.6,'rgba(0,0,0,0.15)');
  vig.addColorStop(1,'rgba(0,0,0,0.75)');
  ctx.fillStyle=vig;
  ctx.fillRect(0,0,W,H);
  // Letterbox bars
  ctx.fillStyle='rgba(0,0,0,0.55)';
  const barH = H*.055;
  ctx.fillRect(0,0,W,barH);
  ctx.fillRect(0,H-barH,W,barH);
  ctx.restore();

  requestAnimationFrame(drawFrame);
}
drawFrame();

// Navbar scroll
window.addEventListener('scroll',()=>{document.getElementById('navbar').classList.toggle('scrolled',window.scrollY>50)});

// Scroll reveal
const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')})},{threshold:.1,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));

// Counter animation
const counterObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      const el=e.target;const target=+el.dataset.target;
      let count=0;const step=target/60;
      const t=setInterval(()=>{count=Math.min(count+step,target);el.textContent=Math.floor(count)+(target===98?'%':target===6?'+':'+'?'+':'');if(count>=target){el.textContent=target+(target===98?'%':'+');clearInterval(t)}},25);
      counterObs.unobserve(el);
    }
  })
},{threshold:.3});
document.querySelectorAll('.stat-num').forEach(el=>counterObs.observe(el));

// Portfolio filter
document.querySelectorAll('.filter-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// FAQ toggle
function toggleFaq(el){
  const a=el.nextElementSibling;
  const isOpen=a.classList.contains('open');
  document.querySelectorAll('.faq-a').forEach(x=>x.classList.remove('open'));
  document.querySelectorAll('.faq-q').forEach(x=>x.classList.remove('open'));
  if(!isOpen){a.classList.add('open');el.classList.add('open')}
}

async function handleSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.form-submit');
  const form = e.target;

  const data = {
    firstName: form.querySelector('input[placeholder="Alex"]').value,
    lastName:  form.querySelector('input[placeholder="Rivera"]').value,
    email:     form.querySelector('input[type="email"]').value,
    service:   form.querySelectorAll('select')[0].value,
    budget:    form.querySelectorAll('select')[1].value,
    message:   form.querySelector('textarea').value
  };

  // ✅ PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE:
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzLhOGs1Jwjm1QnW4mvXuEfNUH5-1vkOSV0DTeqPzuZJOsLNGnGoXeADK5HLKlMcaBWcA/exec";

  btn.textContent = 'Sending...';
  btn.disabled = true;
  btn.style.background = 'var(--bg3)';
  btn.style.color = 'var(--gold)';

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    btn.textContent = '✓ Message Sent! We\'ll be in touch soon.';
    btn.style.background = '#1a3d1a';
    btn.style.color = '#4ade80';
    btn.style.borderColor = '#2d7a2d';
    form.reset();
    setTimeout(() => {
      btn.textContent = 'Send Message →';
      btn.style.background = '';
      btn.style.color = '';
      btn.style.borderColor = '';
      btn.disabled = false;
    }, 5000);
  } catch (err) {
    btn.textContent = '✗ Failed to send — please try again';
    btn.style.background = '#3d1a1a';
    btn.style.color = '#f87171';
    btn.disabled = false;
    setTimeout(() => {
      btn.textContent = 'Send Message →';
      btn.style.background = '';
      btn.style.color = '';
      btn.disabled = false;
    }, 4000);
  }
}

// Smooth scroll nav
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    const t=document.querySelector(a.getAttribute('href'));
    if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth'})}
  });
});
