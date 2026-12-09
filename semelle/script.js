/* ============ DONNÉES : modifiez ici vos produits ============
   img = chemin de la photo dans le dossier images/ (ex. "images/vento-run.jpg")
   Si la photo n’existe pas, un dessin de basket s’affiche à la place. */
const PRODUCTS = [
  {id:1, name:"Vento Run",  cat:"Running",   price:12900, img:"images/p1.jpg", sub:"Légère, amorti mousse",      isNew:true,  c:["#FF6A4D","#FFFFFF","#0F1B3D","#F4E04D"]},
  {id:2, name:"Quai 90",    cat:"Ville",     price:9800,  img:"images/p2.jpg", sub:"Cuir lisse, semelle crantée", c:["#0F1B3D","#E9ECEF","#FF4F3A","#FFFFFF"]},
  {id:3, name:"Solaire",    cat:"Ville",     price:10400, img:"images/p3.jpg", sub:"Toile épaisse, coloris vif",  c:["#F4E04D","#0F1B3D","#FFFFFF","#FF4F3A"]},
  {id:4, name:"Brise",      cat:"Running",   price:13500, img:"images/p4.jpg", sub:"Maille respirante",           isNew:true,  c:["#9ADBC4","#FFFFFF","#0F1B3D","#0F1B3D"]},
  {id:5, name:"Atlas",      cat:"Randonnée", price:15900, img:"images/p5.jpg", sub:"Semelle grip, tige renforcée", c:["#5D7A68","#E9ECEF","#FF4F3A","#FFFFFF"]},
  {id:6, name:"Place Rouge",cat:"Ville",     price:8900,  img:"images/p6.jpg", sub:"Basse, look rétro",           c:["#FF6A4D","#FFFFFF","#0F1B3D","#F4E04D"]},
  {id:7, name:"Sprint X",   cat:"Running",   price:14900, img:"images/p7.jpg", sub:"Pour les sorties rapides",    c:["#F4E04D","#0F1B3D","#FFFFFF","#FF4F3A"]},
  {id:8, name:"Calme",      cat:"Ville",     price:9500,  img:"images/p8.jpg", sub:"Confort toute la journée",    c:["#9ADBC4","#FFFFFF","#0F1B3D","#0F1B3D"]}
];
const SIZES = [38,39,40,41,42,43,44,45];

/* Dessin de repli (utilisé si la photo est absente) */
function shoeSvg(c){
  const [,up,ac,so] = c;
  return `<svg viewBox="0 0 200 120" aria-hidden="true">
  <path d="M14 92C14 84 24 82 34 82H176C190 82 192 92 186 98C182 103 174 104 166 104H30C20 104 14 100 14 92Z" fill="${so}"/>
  <path d="M24 82C24 60 28 44 34 34C48 36 62 34 72 26C84 40 104 46 128 52C150 56 172 62 182 76C184 80 182 82 176 82Z" fill="${up}"/>
  <path d="M140 54C158 58 174 66 182 78C184 81 182 82 176 82H134C140 74 142 64 140 54Z" fill="${ac}"/>
  <path d="M24 82C24 66 26 52 30 42L42 40C38 52 38 68 40 82Z" fill="${ac}"/>
  <path d="M80 36l14 10M94 40l14 10M108 46l14 10" stroke="${ac}" stroke-width="4" stroke-linecap="round"/></svg>`;
}
/* Photo réelle, avec repli automatique si le fichier manque */
function media(p){
  const fb = `<div class="fb" style="background:${p.c[0]}">${shoeSvg(p.c)}</div>`;
  return `<img src="${p.img}" alt="Basket ${p.name}" loading="lazy" onerror="this.outerHTML=decodeURIComponent('${encodeURIComponent(fb)}')">`;
}

const fmt = n => n.toLocaleString("fr-FR") + " DA";
const $ = id => document.getElementById(id);
let cart = {}, filter = "Tout", sort = "def", query = "", chosen = {};
try{ const s = localStorage.getItem("semelle-cart"); if(s) cart = JSON.parse(s) || {}; }catch(e){}
const save = () => { try{ localStorage.setItem("semelle-cart", JSON.stringify(cart)); }catch(e){} };

/* Catalogue */
const cats = ["Tout", ...new Set(PRODUCTS.map(p=>p.cat))];
function renderFilters(){
  $("filters").innerHTML = cats.map(c=>`<button class="chip" aria-pressed="${c===filter}" data-c="${c}">${c}</button>`).join("");
}
function renderGrid(){
  let list = PRODUCTS.filter(p=>(filter==="Tout"||p.cat===filter) && p.name.toLowerCase().includes(query));
  if(sort==="asc") list = [...list].sort((a,b)=>a.price-b.price);
  if(sort==="desc") list = [...list].sort((a,b)=>b.price-a.price);
  $("res").textContent = list.length + (list.length>1 ? " modèles" : " modèle");
  $("grid").innerHTML = list.length ? list.map(p=>`
    <article class="card" data-p="${p.id}">
      <div class="pic">${media(p)}${p.isNew?'<span class="badge">Nouveau</span>':''}</div>
      <div class="body">
        <div class="row"><h3>${p.name}</h3><span class="price">${fmt(p.price)}</span></div>
        <p class="sub">${p.cat}. ${p.sub}.</p>
        <div class="sizes" role="group" aria-label="Pointure">${SIZES.map(s=>`<button class="sz" data-s="${s}" aria-pressed="${chosen[p.id]===s}">${s}</button>`).join("")}</div>
        <button class="add" data-add="${p.id}">Ajouter au panier</button>
      </div></article>`).join("") : `<p class="none">Aucun modèle ne correspond à votre recherche.</p>`;
}
$("filters").onclick = e => { const b = e.target.closest("[data-c]"); if(b){ filter = b.dataset.c; renderFilters(); renderGrid(); } };
$("sort").onchange = e => { sort = e.target.value; renderGrid(); };
$("q").oninput = e => { query = e.target.value.trim().toLowerCase(); renderGrid(); };
document.querySelectorAll("[data-go]").forEach(a=>a.onclick = ()=>{ filter = a.dataset.go; renderFilters(); renderGrid(); });

$("grid").onclick = e => {
  const card = e.target.closest(".card"); if(!card) return;
  const id = +card.dataset.p, sz = e.target.closest("[data-s]"), add = card.querySelector(".add");
  if(sz){
    chosen[id] = +sz.dataset.s;
    card.querySelectorAll(".sz").forEach(b=>b.setAttribute("aria-pressed", +b.dataset.s===chosen[id]));
    add.classList.remove("warn"); add.textContent = "Ajouter au panier"; return;
  }
  if(e.target.closest("[data-add]")){
    if(!chosen[id]){ add.classList.add("warn"); add.textContent = "Choisissez une pointure"; return; }
    const k = id+"-"+chosen[id]; cart[k] = (cart[k]||0)+1; save(); renderCart(); openCart();
  }
};

/* Panier */
const parse = k => { const [id,s] = k.split("-"); return {p:PRODUCTS.find(p=>p.id==id), s}; };
function renderCart(){
  const ks = Object.keys(cart).filter(k=>cart[k]>0);
  const count = ks.reduce((t,k)=>t+cart[k],0);
  const total = ks.reduce((t,k)=>t+cart[k]*parse(k).p.price,0);
  $("count").textContent = count; $("total").textContent = fmt(total); $("checkout").disabled = !count;
  $("items").innerHTML = ks.length ? ks.map(k=>{
    const {p,s} = parse(k);
    return `<div class="it"><div class="t">${media(p)}</div>
      <div><b>${p.name}</b><small>Pointure ${s} · ${fmt(p.price)}</small>
      <div class="qty"><button data-dec="${k}" aria-label="Retirer une paire">−</button><span>${cart[k]}</span><button data-inc="${k}" aria-label="Ajouter une paire">+</button></div></div>
      <button class="rm" data-rm="${k}">Supprimer</button></div>`;
  }).join("") : `<p class="empty">Votre panier est vide. Choisissez une pointure puis ajoutez une paire.</p>`;
}
$("items").onclick = e => {
  const t = e.target;
  if(t.dataset.inc) cart[t.dataset.inc]++;
  else if(t.dataset.dec){ if(--cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; }
  else if(t.dataset.rm) delete cart[t.dataset.rm];
  else return;
  save(); renderCart();
};
const drawer = $("drawer"), veil = $("veil");
function openCart(){ drawer.classList.add("on"); veil.classList.add("on"); drawer.setAttribute("aria-hidden","false"); $("closeCart").focus(); }
function closeCart(){ drawer.classList.remove("on"); veil.classList.remove("on"); drawer.setAttribute("aria-hidden","true"); $("openCart").focus(); }
$("openCart").onclick = openCart; $("closeCart").onclick = closeCart; veil.onclick = closeCart;
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && drawer.classList.contains("on")) closeCart(); });

/* Commande : formulaire puis confirmation.
   Pour recevoir les commandes, envoyez `cart` + les champs vers votre serveur ou WhatsApp ici. */
$("checkout").onclick = () => {
  if($("form").classList.contains("hide")){ $("form").classList.remove("hide"); $("checkout").textContent = "Confirmer la commande"; $("fn").focus(); return; }
  const f = [["fn",$("fn").value.trim()],["fp",$("fp").value.trim()],["fw",$("fw").value.trim()]];
  f.forEach(([i,v])=>$(i).style.borderColor = v ? "" : "#D9372B");
  if(f.some(([,v])=>!v)) return;
  $("okmsg").textContent = `Merci ${f[0][1]}. Nous vous appelons au ${f[1][1]} pour confirmer. Paiement à la réception.`;
  cart = {}; save(); renderCart();
  $("items").classList.add("hide"); $("foot").classList.add("hide"); $("ok").classList.remove("hide");
};
$("back").onclick = () => {
  $("ok").classList.add("hide"); $("items").classList.remove("hide"); $("foot").classList.remove("hide");
  $("form").classList.add("hide"); $("checkout").textContent = "Commander";
  ["fn","fp","fw"].forEach(i=>{ $(i).value=""; $(i).style.borderColor=""; });
  closeCart();
};

renderFilters(); renderGrid(); renderCart();
