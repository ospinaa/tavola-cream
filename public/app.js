{
const $=s=>document.querySelector(s);
/* todo texto que viene de la hoja de Google o del navegador se escapa antes de pintarlo: así nadie puede inyectar código */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cop=n=>'$'+n.toLocaleString('es-CO');
const WA='573136871669';
const reduce=false; // las animaciones son parte de la marca: se muestran siempre
const FL=[
  {id:'fresa',name:'Fresa',a:'#f7cdd2',b:'#f1b4bc',fi:'#a3192a',c:'#f6c9cf',desc:'Queso crema sobre base de galleta, con mermelada de fresa casera en trozos.'},
  {id:'lulo',name:'Lulo',season:1,tag:'Sabor de temporada',a:'#ffdcae',b:'#fbc98a',fi:'#b65a06',c:'#fdd29c',desc:'El sabor del Valle: salsa de lulo ácida y dulce sobre crema suave.'},
  {id:'arequipe',name:'Arequipe',a:'#f3d6b0',b:'#e9c18e',fi:'#7c4113',c:'#efcfa2',desc:'Arequipe brillante con crocante de galleta, para los más golosos.'},
  {id:'cafe',name:'Café & oreo',a:'#e2cfbd',b:'#d2b8a0',fi:'#42281a',c:'#dcc6b1',desc:'Crema de café con galleta de chocolate triturada encima.'},
  {id:'limon',name:'Limón',a:'#ebf2bd',b:'#dce8a0',fi:'#4f6312',c:'#e4eeb0',desc:'Fresco y cítrico, con ralladura de limón y migas de galleta.'}
];
FL.sort((a,b)=>(a.season||0)-(b.season||0));
const CLASSIC=['fresa','limon','arequipe','cafe'];
FL.sort((a,b)=>(a.season?9:CLASSIC.indexOf(a.id))-(b.season?9:CLASSIC.indexOf(b.id)));
/* Disponibilidad: hoja de Google publicada como CSV. Columnas: Producto, Estado (Disponible / Agotado).
   Pestaña Precios: Concepto, Precio. Si la hoja no carga, todo se muestra disponible con los precios de abajo. */
const SHEET_ID='1Oy0p_DsIB5QC9snMSUWE9VidR3reEOmtYPGJumlpjt4';
const sheetCsv=n=>`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(n)}`;
let FREE=120000;
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
let OUT=new Set();
const isOut=name=>OUT.has(norm(name));
const PAL={durazno:'#fdd29c',rosa:'#f6c9cf',crema:'#fffae8',azul:'#cfe0e2',lila:'#e3d3ee',menta:'#d4ecd9',amarillo:'#f6e7a6','cafe claro':'#e6d2bd'};
const priceOf=(f,k)=>f.p&&k in f.p?f.p[k]:SZ[k].u;
const sizesOf=f=>[8,12].filter(k=>!(f.p&&k in f.p&&!f.p[k]));
const picOf=f=>f.photo||'img/'+f.id+'.webp';
const drivePic=u=>{u=String(u||'').trim();if(!u)return '';const m=u.match(/\/d\/([\w-]{20,})/)||u.match(/[?&]id=([\w-]{20,})/);return m?`https://lh3.googleusercontent.com/d/${m[1]}=w900`:''};
const SZ={8:{label:'Clásico 8 oz',u:10000,packs:{18:144000}},12:{label:'Grande 12 oz',u:14000,packs:{18:216000}}};
const CK={flv:['Frutos rojos','Café','Oreo','Lulo','Maracuyá','Arequipe'],sizes:[{id:'p',n:'Pequeña',cm:18,g:'1.100 g',p:70000},{id:'m',n:'Mediana',cm:22,g:'1.600 g',p:100000},{id:'g',n:'Grande',cm:25,g:'2.200 g',p:120000}]};
/* where the six ingredient pieces sit around the cup: x%, y%, width, blurred */
const SLOT=[[22,22,'clamp(70px,9vw,140px)',0],[79,18,'clamp(60px,7vw,110px)',1],[12,58,'clamp(80px,10vw,150px)',0],[87,52,'clamp(70px,8.5vw,130px)',0],[30,80,'clamp(50px,5vw,80px)',1],[71,78,'clamp(55px,6vw,90px)',0]];

const vit=$('#inicio');let vi=0,busy=false;
function paint(){
  const f=FL[vi];
  vit.style.setProperty('--fi',f.fi);
  $('#vName').innerHTML=[...f.name].map((ch,i)=>`<span style="--i:${i}">${esc(ch)}</span>`).join('');
  $('#vImg').src=picOf(f);$('#vCupWrap').classList.toggle('ph',!!f.photo);$('#vImg').alt='Cheesecake de '+f.name;
  $('#vIngs').innerHTML=f.photo?'':SLOT.map((s,i)=>`<span class="ing${s[3]?' back':''}" style="left:${s[0]}%;top:${s[1]}%;--w:${s[2]};--s:${(i%3)*60}ms"><img src="img/ing/${f.id}${i}.webp" alt="" style="--t:${4+i*.6}s;--d:${-i*.8}s;--r:${i%2?8:-8}deg"></span>`).join('');
  $('#vTitle').textContent='Cheesecake de '+f.name.toLowerCase();
  $('#vTag').textContent=f.tag||'';
  $('#vDesc').textContent=f.desc;
  $('#vAdds').innerHTML=isOut(f.name)?'<button class="btn" disabled>Agotado por hoy</button>':sizesOf(f).map(k=>`<button class="btn" data-add="${f.id}" data-s="${k}">Agregar ${k} oz <small>${cop(priceOf(f,k))}</small></button>`).join('');
  $('#vDots').innerHTML=FL.map((x,i)=>`<button aria-label="${x.name}" aria-current="${i===vi}" data-i="${i}"></button>`).join('');
}
function go(n){
  n=(n+FL.length)%FL.length;if(busy||n===vi)return;
  vit.classList.add('used');
  if(reduce){vi=n;paint();return}
  busy=true;vit.classList.remove('go-in');vit.classList.add('go-out');
  setTimeout(()=>{vi=n;paint();const im=[...vit.querySelectorAll('#vImg,#vIngs img')];Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>0))),new Promise(r=>setTimeout(r,250))]).then(()=>{vit.classList.remove('go-out');void vit.offsetWidth;vit.classList.add('go-in');setTimeout(()=>{busy=false},900)})},720);
}
const warm=()=>FL.forEach(f=>{new Image().src='img/'+f.id+'.webp';for(let i=0;i<6;i++)new Image().src=`img/ing/${f.id}${i}.webp`});
addEventListener('load',()=>setTimeout(()=>window.requestIdleCallback?requestIdleCallback(warm,{timeout:3000}):warm(),800),{once:true});
$('#vCup').onclick=()=>go(vi+1);
$('#vNext').onclick=()=>go(vi+1);$('#vPrev').onclick=()=>go(vi-1);
$('#vDots').onclick=e=>{const b=e.target.closest('[data-i]');if(b)go(+b.dataset.i)};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea')||$('#cart').classList.contains('open'))return;if(vit.getBoundingClientRect().bottom<100)return;if(e.key==='ArrowRight')go(vi+1);if(e.key==='ArrowLeft')go(vi-1)});
let sx=null;vit.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))sx=e.clientX});
vit.addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)>50)go(vi+(d<0?1:-1))});
const ings=$('#vIngs'),cw=$('#vCupWrap');
let pm=null;vit.addEventListener('pointermove',e=>{if(reduce||e.pointerType!=='mouse')return;const first=!pm;pm=e;if(!first)return;requestAnimationFrame(()=>{const r=vit.getBoundingClientRect(),x=(pm.clientX-r.left)/r.width-.5,y=(pm.clientY-r.top)/r.height-.5;pm=null;ings.style.transform=`translate(${x*-34}px,${y*-24}px)`;cw.style.transform=`translate(${x*12}px,${y*8}px)`})});
vit.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const f=FL.find(x=>x.id===b.dataset.add),k=+b.dataset.s;add({k:'v'+f.id+k,kind:'vaso',size:k,name:f.name,sub:SZ[k].label,img:f.id,pic:f.photo||'',unit:priceOf(f,k)},1,$('#vImg'))});
paint();
const hdr=$('#hdr');
const solid=()=>hdr.classList.toggle('solid',scrollY>vit.offsetHeight-80);
addEventListener('scroll',solid,{passive:true});solid();
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));[vit,document.querySelector('.marq'),document.querySelector('.gal')].forEach(el=>el&&io.observe(el))}

const mqt='<span>Postres de autor</span><i>hecho en Cali</i><span>Cheesecakes en vaso y tortas familiares</span><i>sabor de temporada</i><span>Domicilio gratis desde <b class="freeamt" style="font-weight:inherit">$120.000</b> en algunas zonas</span><i>para compartir</i>';
$('#mq').innerHTML=mqt+mqt;

const sizeBtns=f=>isOut(f.name)?'':sizesOf(f).map(k=>`<button data-add="${f.id}" data-s="${k}"><small>Agregar ${k} oz</small>${cop(priceOf(f,k))}</button>`).join('');
function renderMenu(){
  $('#rail').innerHTML=FL.filter(f=>!f.season).map(f=>`<article class="fc${isOut(f.name)?' out':''}" style="--c:${f.c}">${isOut(f.name)?'<span class="soldout">Agotado</span>':''}<img class="bit" src="img/ing/${f.id}1.webp" alt=""><div class="pic"><img src="img/${f.id}.webp" loading="lazy" decoding="async" alt="Cheesecake de ${esc(f.name)}"></div><h3>${esc(f.name)}</h3><p>${esc(f.desc)}</p><div class="sz">${sizeBtns(f)}</div></article>`).join('');
  const t=FL.find(f=>f.season);
  $('#season').innerHTML=t?`<article class="sc${isOut(t.name)?' out':''}" style="--sc:${t.c}">${isOut(t.name)?'<span class="soldout">Agotado</span>':''}<div class="sc-ph${t.photo?'':' cut'}"><img src="${esc(picOf(t))}" alt="Cheesecake de ${esc(t.name)}" loading="lazy"></div><div><span class="sticker">${esc(t.tag||'Sabor de temporada')}</span><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p><div class="sz">${sizeBtns(t)}</div></div></article>`:'';
  const si=$('#season img');if(si)si.addEventListener('error',()=>{si.parentNode.classList.add('cut');si.src='img/lulo.webp'},{once:true});
}
renderMenu();
const menuAdd=e=>{const b=e.target.closest('[data-add]');if(!b)return;const f=FL.find(x=>x.id===b.dataset.add),k=+b.dataset.s;add({k:'v'+f.id+k,kind:'vaso',size:k,name:f.name,sub:SZ[k].label,img:f.id,pic:f.photo||'',unit:priceOf(f,k)},1,b.closest('.fc,.sc').querySelector('img:not(.bit)'))};
$('#rail').onclick=menuAdd;$('#season').onclick=menuAdd;

let cs='m',cf=CK.flv[0];
const CKIMG={'Frutos rojos':'torta','Café':'torta-cafe2','Oreo':'torta-cafe','Lulo':'torta-lulo','Maracuyá':'torta-maracuya','Arequipe':'torta-arequipe'};
addEventListener('load',()=>setTimeout(()=>Object.values(CKIMG).forEach(n=>{new Image().src='img/'+n+'.webp'}),2500),{once:true});
function renderCake(){
  if(isOut('Torta '+cf)){const ok=CK.flv.find(f=>!isOut('Torta '+f));if(ok)cf=ok}
  $('#cFlv').innerHTML=CK.flv.map(f=>`<button data-f="${f}" aria-pressed="${f===cf}"${isOut('Torta '+f)?' disabled title="Agotado"':''}>${f}${isOut('Torta '+f)?' · agotado':''}</button>`).join('');
  $('#cSizes').innerHTML=CK.sizes.map(s=>`<button data-c="${s.id}" aria-pressed="${s.id===cs}"><small>${s.n} · ${s.cm} cm</small><b>${cop(s.p)}</b><small>${s.g} aprox.</small></button>`).join('');
  const s=CK.sizes.find(x=>x.id===cs);
  $('#cImg').style.transform=`scale(${({p:.8,m:.91,g:1})[cs]})`;
  const allOut=CK.flv.every(f=>isOut('Torta '+f));$('#cAdd').disabled=allOut;
  $('#cAdd').textContent=allOut?'Tortas agotadas por hoy':`Agregar torta ${s.n.toLowerCase()} de ${cf.toLowerCase()} · ${cop(s.p)}`;
}
let ckBusy=false;
$('#cFlv').onclick=e=>{const b=e.target.closest('[data-f]');if(!b||b.dataset.f===cf||ckBusy)return;cf=b.dataset.f;renderCake();ckBusy=true;const sp=$('#cSpin'),im=$('#cImg');sp.classList.remove('in');sp.classList.add('out');
  setTimeout(()=>{im.src='img/'+CKIMG[cf]+'.webp';im.alt='Cheesecake entero de '+cf.toLowerCase();Promise.race([im.decode().catch(()=>0),new Promise(r=>setTimeout(r,250))]).then(()=>{sp.classList.remove('out');void sp.offsetWidth;sp.classList.add('in');setTimeout(()=>{ckBusy=false},700)})},330)};
$('#cSizes').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cs=b.dataset.c;renderCake()}};
$('#cAdd').onclick=()=>{const s=CK.sizes.find(x=>x.id===cs);add({k:'t'+cf+cs,kind:'torta',name:'Torta de '+cf.toLowerCase(),sub:s.n+' · '+s.cm+' cm',img:CKIMG[cf],unit:s.p},1,$('#cImg'))};
renderCake();
const cPic=$('#cPic');
let rq=0;if(!reduce)addEventListener('scroll',()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;const r=cPic.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;cPic.style.setProperty('--rot',(r.top*.15).toFixed(1)+'deg')})},{passive:true});

const WAM='573057637671';
const waLink=t=>`https://wa.me/${WAM}?text=${encodeURIComponent(t)}`;
function renderWholesale(){$('#pGrid').innerHTML=[8,12].map(k=>{const p=SZ[k].packs[18];return `<div class="pr"><span class="n">18<small> vasos</small></span><span class="p">${cop(p)}</span><span class="s">${SZ[k].label} · ${cop(Math.round(p/18))} cada uno</span><a class="btn" href="${waLink('Hola Tavola, quiero hacer un pedido mayorista de 18 vasos '+SZ[k].label.toLowerCase()+'.')}" target="_blank" rel="noopener">Pedir por WhatsApp</a></div>`}).join('')
  +`<div class="pr wh"><span class="sticker" style="background:var(--blue);color:var(--wine)">Eventos y negocios</span><span class="n">Tortas<small> al por mayor</small></span><span class="s">Para eventos, celebraciones, restaurantes y cafés. Te enviamos una propuesta según cantidades y fechas.</span><a class="btn" href="${waLink('Hola Tavola, quiero cotizar tortas al por mayor.')}" target="_blank" rel="noopener">Cotizar por WhatsApp</a></div>`}
renderWholesale();

const G=['post-arequipe','galletas','post-tapas','cumple','post-choco','post-cafe','poster'];
const gh=G.map((g,i)=>`<img src="img/${g}.webp" loading="lazy" decoding="async" alt="" style="--r:${i%2?1.5:-1.5}deg">`).join('');
$('#gal').innerHTML=gh+gh;

let cart=[];
try{cart=JSON.parse(localStorage.getItem('tavola-cart')||'[]')}catch(e){}
/* el carrito guardado se revisa: solo productos reales, cantidades sensatas y precios sacados de la página, nunca del navegador */
if(!Array.isArray(cart))cart=[];
cart=cart.filter(i=>i&&typeof i==='object'&&Number.isInteger(i.q)&&i.q>0&&i.q<=500&&(i.kind==='vaso'?FL.some(f=>f.id===i.img)&&(i.size===8||i.size===12):i.kind==='torta'&&CK.sizes.some(z=>String(i.sub).startsWith(z.n))&&Object.values(CKIMG).includes(i.img)));
cart.forEach(i=>{if(i.kind==='vaso'){const f=FL.find(x=>x.id===i.img);i.name=f.name;i.sub=SZ[i.size].label;i.pic='';i.unit=priceOf(f,i.size)}else{const z=CK.sizes.find(z=>String(i.sub).startsWith(z.n)),fl=Object.keys(CKIMG).find(k=>CKIMG[k]===i.img);i.name='Torta de '+fl.toLowerCase();i.sub=z.n+' · '+z.cm+' cm';i.unit=z.p;i.pic=''}});
const save=()=>{try{localStorage.setItem('tavola-cart',JSON.stringify(cart))}catch(e){}};
function totals(){let full=0,tot=0;const lines=[];for(const k of [8,12]){const us=[];cart.filter(i=>i.size==k).forEach(i=>{for(let j=0;j<i.q;j++)us.push(i.unit)});const n=us.length;if(!n)continue;us.sort((x,y)=>y-x);const f=us.reduce((x,y)=>x+y,0),pk=Math.floor(n/18),b=Math.min(f,pk*SZ[k].packs[18]+us.slice(pk*18).reduce((x,y)=>x+y,0));full+=f;tot+=b;if(b<f)lines.push(`${n} vasos ${SZ[k].label.toLowerCase()} a precio mayorista: ahorras ${cop(f-b)}`)}
  for(const i of cart.filter(i=>i.kind==='torta')){full+=i.unit*i.q;tot+=i.unit*i.q}return{full,tot,lines}}
function fly(from){
  if(reduce||!from)return;const r=from.getBoundingClientRect(),t=$('#cartBtn').getBoundingClientRect();
  const im=document.createElement('img');im.src=from.src;im.className='fly';im.alt='';im.style.left=(r.left+r.width/2-45)+'px';im.style.top=(r.top+r.height/2-45)+'px';document.body.append(im);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{im.style.transform=`translate(${t.left+t.width/2-(r.left+r.width/2)}px,${t.top+t.height/2-(r.top+r.height/2)}px) scale(.3) rotate(25deg)`;im.style.opacity='.4'}));
  setTimeout(()=>im.remove(),760);
}
function add(item,n,from){const ex=cart.find(i=>i.k===item.k);if(ex)ex.q+=n;else cart.push({...item,q:n});save();fly(from);setTimeout(()=>{renderCart();const b=$('#cartBtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')},reduce?0:650);toast(`${item.name}, ${item.sub.toLowerCase()}: agregado`)}
function renderCart(){
  $('#cartN').textContent=cart.reduce((a,i)=>a+i.q,0);
  $('#cBody').innerHTML=cart.length?cart.map((i,x)=>`<div class="li"><img src="${esc(i.pic||'img/'+i.img+'.webp')}" alt=""><div><b>${esc(i.name)}</b><small>${esc(i.sub)} · ${cop(i.unit)}</small></div><div class="qty"><button data-m="${x}" aria-label="Uno menos">−</button><output>${i.q}</output><button data-p="${x}" aria-label="Uno más">+</button></div></div>`).join(''):'<div class="empty"><span class="hand">tu mesa está vacía</span>Agrega un cheesecake del menú para empezar.</div>';
  const t=totals();
  $('#cTot').innerHTML=cart.length?`${t.lines.map(l=>`<div class="save"><span>${l}</span></div>`).join('')}<div class="big"><span>Total</span><span>${cop(t.tot)}</span></div>`:'';
  const left=FREE-t.tot;
  $('#cShip').innerHTML=cart.length?(left>0?`Te faltan ${cop(left)} para el domicilio gratis<div class="bar"><i style="width:${Math.min(100,t.tot/FREE*100)}%"></i></div>`:'Tienes domicilio gratis en algunos sectores de Cali<div class="bar"><i style="width:100%"></i></div>'):'';
  $('#send').disabled=!cart.length;$('#send').style.opacity=cart.length?1:.5;
}
$('#cBody').onclick=e=>{const m=e.target.closest('[data-m]'),p=e.target.closest('[data-p]');if(m){const i=cart[+m.dataset.m];i.q--;if(i.q<1)cart.splice(+m.dataset.m,1)}if(p)cart[+p.dataset.p].q++;save();renderCart()};
const open=o=>{$('#cart').classList.toggle('open',o);$('#scrim').classList.toggle('open',o)};
$('#cartBtn').onclick=()=>open(true);$('#cClose').onclick=()=>open(false);$('#scrim').onclick=()=>open(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
$('#cForm').onsubmit=e=>{e.preventDefault();if(!cart.length)return;const t=totals();
  const msg=['¡Hola Tavola! Quiero hacer este pedido:','',...cart.map(i=>`• ${i.q} × ${i.name} (${i.sub})`),'',...t.lines.map(l=>'Mayorista: '+l),`Total: ${cop(t.tot)}`,'',`Nombre: ${$('#fName').value}`,$('#fZone').value&&`Barrio: ${$('#fZone').value}`,$('#fAddr').value&&`Dirección: ${$('#fAddr').value}`,$('#fNote').value&&`Notas: ${$('#fNote').value}`,'','¿Lo quiero para ya o para una fecha específica? Te confirmo por aquí.'].filter(x=>x!==''&&x!==false).join('\n');
  const a=document.createElement('a');a.href=`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();toast('Abriendo WhatsApp')};
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2000)}
renderCart();
const parseCsv=csv=>csv.trim().split(/\r?\n/).map(l=>(l.match(/("([^"]|"")*"|[^,]*)(,|$)/g)||[]).slice(0,-1).map(c=>c.replace(/,$/,'').replace(/^"|"$/g,'').replace(/""/g,'"')));
const getTab=n=>fetch(sheetCsv(n),{cache:'no-store'}).then(r=>r.ok?r.text():Promise.reject()).then(parseCsv);
const col=(rows,name)=>rows.length?rows[0].findIndex(h=>norm(h).startsWith(name)):-1;
Promise.allSettled([getTab('Disponibilidad'),getTab('Precios'),getTab('Temporada')]).then(([d,pr,tp])=>{
  const t=FL.find(f=>f.season);
  if(tp.status==='fulfilled'&&t){const r=tp.value,v=k=>{const x=r.find(x=>norm(x[0]).startsWith(k));return x?String(x[1]||'').trim():''};
    if(norm(v('mostrar')).startsWith('no')){FL.splice(FL.indexOf(t),1);if(vi>=FL.length)vi=0}
    else{const nm=v('nombre');if(nm&&norm(nm)!==norm(t.name)){t.name=nm;t.fi='#691213'}
      const ds=v('descripcion');if(ds)t.desc=ds;const tg=v('etiqueta');if(tg)t.tag=tg;
      const num=x=>+x.replace(/[^\d]/g,'');t.p={8:num(v('precio 8')),12:num(v('precio 12'))};
      const cl=v('color');const hx=PAL[norm(cl)]||(/^#[0-9a-f]{6}$/i.test(cl)?cl:'');if(hx)t.c=hx;
      const ph=drivePic(v('foto'));if(ph){t.photo=ph;t.fi='#691213'}
      t.out=norm(v('estado')).startsWith('agot')}}
  if(d.status==='fulfilled'){const r=d.value,ip=col(r,'producto'),ie=col(r,'estado');
    if(ip>=0&&ie>=0)OUT=new Set(r.slice(1).filter(x=>norm(x[ie]).startsWith('agot')).map(x=>norm(x[ip])))}
  FL.filter(f=>f.season&&f.out).forEach(f=>OUT.add(norm(f.name)));
  if(pr.status==='fulfilled'){const r=pr.value,ic=col(r,'concepto'),iv=col(r,'precio');
    if(ic>=0&&iv>=0){const P={};r.slice(1).forEach(x=>{const v=+String(x[iv]||'').replace(/[^\d]/g,'');if(v>0)P[norm(x[ic])]=v});
      const g=k=>Object.keys(P).find(n=>n.startsWith(k));const set=(k,f)=>{const n=g(k);if(n)f(P[n])};
      set('vaso 8',v=>SZ[8].u=v);set('vaso 12',v=>SZ[12].u=v);
      set('mayorista 18 vasos 8',v=>SZ[8].packs[18]=v);set('mayorista 18 vasos 12',v=>SZ[12].packs[18]=v);
      set('torta pequena',v=>CK.sizes[0].p=v);set('torta mediana',v=>CK.sizes[1].p=v);set('torta grande',v=>CK.sizes[2].p=v);
      set('domicilio gratis',v=>FREE=v);
      cart.forEach(i=>{if(i.kind==='vaso'){const f=FL.find(x=>x.id===i.img);i.unit=f?priceOf(f,i.size):SZ[i.size].u}else{const z=CK.sizes.find(s=>i.sub.startsWith(s.n));if(z)i.unit=z.p}});
      document.querySelectorAll('.freeamt').forEach(e=>e.textContent=cop(FREE));renderWholesale()}}
  cart.forEach(i=>{const f=i.kind==='vaso'&&FL.find(x=>x.id===i.img);if(f){i.name=f.name;i.pic=f.photo||'';i.unit=priceOf(f,i.size)}});
  cart=cart.filter(i=>i.kind!=='vaso'||(FL.some(x=>x.id===i.img)&&sizesOf(FL.find(x=>x.id===i.img)).includes(i.size))).filter(i=>!isOut(i.kind==='torta'?'Torta '+i.name.replace(/^Torta de /i,''):i.name));save();
  paint();renderMenu();renderCake();$('#cImg').src='img/'+CKIMG[cf]+'.webp';renderCart();
});
}

/* al cargar, el postre sube flotando a su lugar */
(function(){const d=document.querySelector('#vCupWrap>div');d.classList.add('entra');setTimeout(()=>d.classList.remove('entra'),1200)})();
