import { useLanguage } from "./i18n";
import { ArrowRight, ArrowUpRight, Instagram, Facebook, Youtube, Music2 } from "lucide-react";
import "./clippy-case-study.css";

const copy = {
 en: {tag:"CLIPPY / BUILT FOR MY OWN WORKFLOW", result:"NEW FOLLOWERS IN 7 DAYS", story:"I filmed. Clippy edited. I posted.", intro:"A mobile-first editor built to turn footage and a chat instruction into short-form video.", raw:"RAW CLIPS", rawSlot:"Triumph MK3 · source frames", edit:"FINISHED REEL", finalSlot:"Version 2 · actual render at 00:12", open:"Watch the published milestone Reel", reel:"REELS", views:"VIEWS", beta:"PRIVATE BETA", date:"Dec 22–28, 2026 · 482,753 account views (IG + FB) · 16,007 interactions", evidence:"My own creator account; not client results or a forecast.", speed:"97% of completed single-video edits under 3 min.", method:"96 of 99 completed jobs; request to completion, excluding upload prep and failed/cancelled jobs."},
 es: {tag:"CLIPPY / CREADO PARA MI PROPIO FLUJO", result:"NUEVOS SEGUIDORES EN 7 DÍAS", story:"Yo grabé. Clippy editó. Yo publiqué.", intro:"Un editor pensado para el móvil que transforma clips e instrucciones en el chat en videos cortos.", raw:"CLIPS ORIGINALES", rawSlot:"Triumph MK3 · fotogramas originales", edit:"REEL TERMINADO", finalSlot:"Versión 2 · render real en 00:12", open:"Ver el Reel publicado del logro", reel:"REELS", views:"VISTAS", beta:"BETA PRIVADA", date:"22–28 dic. 2026 · 482.753 vistas de la cuenta (IG + FB) · 16.007 interacciones", evidence:"Resultados de mi propia cuenta, no de clientes ni una previsión.", speed:"97% de las ediciones de un solo video completadas en menos de 3 min.", method:"96 de 99 trabajos completados; desde la solicitud, sin preparación inicial ni trabajos fallidos o cancelados."},
 "pt-BR": {tag:"CLIPPY / CRIADO PARA O MEU FLUXO", result:"NOVOS SEGUIDORES EM 7 DIAS", story:"Eu gravei. Clippy editou. Eu postei.", intro:"Um editor pensado para celulares que transforma clipes e instruções no chat em vídeos curtos.", raw:"CLIPES BRUTOS", rawSlot:"Triumph MK3 · quadros originais", edit:"REEL FINALIZADO", finalSlot:"Versão 2 · render real em 00:12", open:"Veja o Reel publicado da conquista", reel:"REELS", views:"VISUALIZAÇÕES", beta:"BETA PRIVADA", date:"22–28 dez. 2026 · 482.753 visualizações da conta (IG + FB) · 16.007 interações", evidence:"Resultados da minha própria conta, não de clientes nem previsões.", speed:"97% das edições concluídas de um único vídeo em menos de 3 min.", method:"96 de 99 trabalhos concluídos; da solicitação ao fim, sem preparação inicial nem falhas ou cancelamentos."}
};
const socialProfiles=[
 {name:"Instagram", icon:Instagram,url:"https://www.instagram.com/watchhikari/"},
 {name:"Facebook", icon:Facebook,url:"https://www.facebook.com/people/Watch-Hikari/61582697924284/"},
 {name:"TikTok", icon:Music2,url:"https://www.tiktok.com/@builtbyhikari"},
 {name:"YouTube", icon:Youtube,url:"https://www.youtube.com/channel/UCw3qmnFuH3rYap0FdukfhhA"}
];
const socialLabel={en:"FOLLOW WATCH HIKARI",es:"SIGUE A WATCH HIKARI","pt-BR":"SIGA WATCH HIKARI"};
const milestone="https://www.instagram.com/watchhikari/reel/DhiimdwhaHe/";
export default function ClippyCaseStudy() {
 const {locale}=useLanguage(), c=copy[locale]||copy.en;
 const shortViews=locale==="pt-BR"?"482 MIL":"482K";
 return <section id="projects" className="project-section mp-project clippy-case-study" aria-labelledby="clippy-title">
  <div className="clippy-sheet">
   <div className="clippy-kicker"><span>{c.tag}</span><span className="clippy-rule" aria-hidden="true"/><span>C / 01</span></div>
   <div className="clippy-main">
    <div className="clippy-copy">
     <h2 id="clippy-title"><span className="clippy-number">500+</span><span className="clippy-result">{c.result}</span></h2>
     <p className="clippy-story">{c.story}</p><p className="clippy-intro">{c.intro}</p>
    </div>
    <div className="clippy-visual">
     <figure className="clippy-raw">
      <div className="clippy-raw-stack" aria-hidden="true">{[["front","00:24"],["side","00:29"],["interior","00:45"]].map(([angle,stamp])=><div key={angle} className="clippy-raw-frame"><img src={`/clippy/Clippy-Triumph-raw-${angle}.jpg`} alt="" width="480" height="636" loading="lazy"/><span>{stamp}</span></div>)}</div>
      <figcaption><strong>{c.raw}</strong><span>{c.rawSlot}</span></figcaption>
     </figure>
     <ArrowRight className="clippy-arrow" aria-hidden="true" strokeWidth={1.3}/>
     <figure className="clippy-final">
      <div className="clippy-device"><div className="clippy-device-screen"><img className="clippy-edited-frame" src="/clippy/Clippy-Triumph-edited-12.jpg" alt={c.finalSlot} width="480" height="854" loading="lazy"/></div></div>
      <figcaption><strong>{c.edit}</strong><span>{c.finalSlot}</span></figcaption>
     </figure>
    </div>
   </div>
  </div>
  <div className="clippy-proof-strip"><div><span>71 {c.reel}</span><span aria-hidden="true"> / </span><span>{shortViews} {c.views}</span></div><span className="clippy-beta">{c.beta}</span></div>
  <div className="clippy-footnotes"><div><p>{c.date}</p><p>{c.evidence} <a href={milestone} target="_blank" rel="noopener noreferrer" className="clippy-evidence-link">{c.open} <ArrowUpRight size={12}/></a></p></div><div><strong>{c.speed}</strong><p>{c.method}</p></div></div>
  <nav className="clippy-social" aria-label={socialLabel[locale]||socialLabel.en}>
   <strong>{socialLabel[locale]||socialLabel.en}</strong>
   <div>{socialProfiles.map(({name,icon:Icon,url})=><a key={name} href={url} target="_blank" rel="noopener noreferrer"><Icon size={18} strokeWidth={1.8} aria-hidden="true"/><span>{name}</span><ArrowUpRight size={14} aria-hidden="true"/></a>)}</div>
  </nav>
 </section>;
}
