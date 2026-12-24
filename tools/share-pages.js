/* Génère une page d’aperçu par pièce : /piece/<handle>/ et /couture/<handle>/
   (titre, description et photo pour WhatsApp, Instagram…), qui renvoie ensuite vers la fiche du site.
   À relancer après chaque ajout, retrait ou changement de pièce :  node tools/share-pages.js  */
const fs=require("fs"), path=require("path"), vm=require("vm");
const root=path.join(__dirname,".."), html=fs.readFileSync(path.join(root,"index.html"),"utf8");
function grab(name){ const i=html.indexOf("const "+name+" ="); if(i<0) throw new Error(name);
  let j=html.indexOf("=",i)+1; while(/\s/.test(html[j])) j++; const open=html[j], close=open==="["?"]":"}";
  let d=0,q=null; for(let k=j;k<html.length;k++){ const c=html[k];
    if(q){ if(c==="\\"){k++;continue;} if(c===q) q=null; continue; }
    if(c==='"'||c==="'"||c==="`"){q=c;continue;} if(c===open)d++; else if(c===close){d--; if(!d) return vm.runInNewContext("("+html.slice(j,k+1)+")");} } }
const IMG=grab("IMG"), P=grab("P"), C=grab("C");
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const short=(s,n=190)=>s.length<=n?s:s.slice(0,s.lastIndexOf(" ",n))+"…";
const LABEL={"Manteaux":"Manteau","Vestes":"Veste","Chemises soie":"Chemise 100 % soie","Chemises coton & soie":"Chemise coton & soie","Chemises":"Chemise","Étoles":"Étole"};
const jpg=k=>{ const w=IMG[k]; if(!w) return null; const b=path.basename(w).replace(/\.\w+$/,".jpg"), o="img/og/"+b, j="img/pinterest/"+b; /* img/og : copie allégée (< 300 Ko, limite de WhatsApp) */
  return fs.existsSync(path.join(root,o))?o:fs.existsSync(path.join(root,j))?j:w; };
let n=0, missing=[];
function page(dir,hash,title,desc,ph){
  const img=ph?jpg(ph.k):null; if(ph&&img&&!img.endsWith(".jpg")) missing.push(ph.k);
  const url="https://emilegarcon.com/"+dir+"/";
  const out=`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Emile Garçon">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${img?`<meta property="og:image" content="https://emilegarcon.com/${img}">\n<meta property="og:image:alt" content="${esc(ph.alt.fr)}">\n`:""}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any">
<script>location.replace("/"+(location.hash||"${hash}"));</script>
<style>body{margin:0;background:#131110;color:#EDE6D6;font-family:Helvetica,Arial,sans-serif;display:grid;place-items:center;min-height:100vh}a{color:#D2AE6C}</style>
</head><body><p><a href="/${hash}">${esc(title)}</a></p></body></html>
`;
  fs.mkdirSync(path.join(root,dir),{recursive:true}); fs.writeFileSync(path.join(root,dir,"index.html"),out); n++; }
const keep=new Set();
for(const p of P){ const ph=[...p.ext,...(p.int||[])][0]; const lab=LABEL[p.cat||p.type]||p.type;
  const sold=p.etat==="vendue";
  page("piece/"+p.h,"#/piece/"+p.h,`${lab} ${p.t}, pièce unique${p.taille?" "+p.taille:""} — Emile Garçon`,
    short(p.d.fr)+(sold?" Pièce vendue.":` ${p.prix} €.`),ph); keep.add("piece/"+p.h); }
for(const c of C){ const ph=[...c.ext,...(c.int||[])][0];
  page("couture/"+c.h,"#/couture/"+c.h,`${c.name}, ${c.t} — Emile Garçon Couture`,
    short(c.d.fr)+(c.etat==="vendue"?" Création vendue.":` ${c.prix} €.`),ph); keep.add("couture/"+c.h); }
/* pages de pièces retirées du site */
for(const top of ["piece","couture"]) for(const d of fs.readdirSync(path.join(root,top),{withFileTypes:true}))
  if(d.isDirectory()&&!keep.has(top+"/"+d.name)) fs.rmSync(path.join(root,top,d.name),{recursive:true});
console.log(n+" pages d’aperçu"+(missing.length?" ; sans JPG (image webp utilisée) : "+missing.join(", "):""));
/* plan du site pour Google (sitemap.xml) */
{
  const urls=["","collection/","manteaux/","vestes/","chemises-soie/","chemises-coton-soie/","couture/","archive/","retours.html","contact.html",...[...keep].sort().map(k=>k+"/")];
  fs.writeFileSync(path.join(root,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`+urls.map(u=>`<url><loc>https://emilegarcon.com/${u}</loc></url>`).join("\n")+`\n</urlset>\n`);
  console.log(urls.length+" adresses dans sitemap.xml"); }
