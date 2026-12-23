"use client";

import { useEffect, useState } from "react";
import { Activity, ArrowRight, Building2, Camera, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, FileText, Network, Pause, Play, Server, ShieldCheck, Wrench } from "lucide-react";
import { useAuthLocale } from "./auth-shell";
import { withAppBasePath } from "@/lib/app-paths";
import "./command-center-landing.css";

const scenes = [
  {id:"customers", title:["Customers & sites","Clientes y sitios"], kicker:["01 · ORGANIZE","01 · ORGANIZAR"], caption:["Start with a customer and create the location where your crew will work. Keep site information, contacts and projects together.","Comience con un cliente y cree la ubicación donde trabajará su equipo. Mantenga los sitios, contactos y proyectos juntos."], icon:Building2},
  {id:"design",title:["Survey & design","Inspección y diseño"],kicker:["02 · PLAN","02 · PLANIFICAR"],caption:["Document site conditions, organize the device inventory and visualize how cameras, access points and switches connect.","Documente las condiciones del sitio, organice el inventario y visualice las conexiones entre cámaras, puntos de acceso y switches."],icon:Network},
  {id:"estimate",title:["Quote & budget","Cotización y presupuesto"],kicker:["03 · ESTIMATE","03 · COTIZAR"],caption:["Build estimates from equipment and labor line items and review your project scope before installation.","Prepare cotizaciones con equipos y mano de obra, y revise el alcance antes de instalar."],icon:FileText},
  {id:"install",title:["Installation & crew","Instalación y equipo"],kicker:["04 · EXECUTE","04 · EJECUTAR"],caption:["Coordinate installation tasks, technician assignments and cable runs. Track field progress and supporting evidence.","Coordine tareas de instalación, asignaciones de técnicos y recorridos de cables. Registre el avance y la evidencia de campo."],icon:Wrench},
  {id:"closeout",title:["Sign-off & closeout","Firma y cierre"],kicker:["05 · HAND OVER","05 · ENTREGAR"],caption:["Capture survey sign-off, organize closeout documentation and generate a handoff report for the project.","Registre la conformidad de la inspección, organice los documentos de cierre y genere un informe de entrega."],icon:ClipboardCheck},
  {id:"monitor",title:["Dashboard & monitoring","Panel y monitoreo"],kicker:["06 · OPERATE","06 · OPERAR"],caption:["Review the health and recorded status of sites, network equipment and alerts. Data in this walkthrough is illustrative, not live monitoring.","Revise el estado registrado de los sitios, equipos de red y alertas. Los datos de esta demostración son ilustrativos, no monitoreo en vivo."],icon:Activity}
] as const;

const SCENE_MS=7000;

function DemoNetwork({active}: {active:boolean}) {
  return <svg viewBox="0 0 460 220" className="cc-topology" aria-hidden="true">
    <defs><radialGradient id="cc-node"><stop stopColor="#1d6d8f"/><stop offset="1" stopColor="#12253e"/></radialGradient></defs>
    <g className="cc-grid-lines" stroke="#1d3652" strokeWidth="1" opacity=".55">
      <path d="M20 35H440M20 75H440M20 115H440M20 155H440M20 195H440M60 15V205M120 15V205M180 15V205M240 15V205M300 15V205M360 15V205M420 15V205"/>
    </g>
    <g fill="none" stroke="#2dd4ff" strokeWidth="2" strokeLinecap="round">
      <path d="M230 105V55M230 118H88V62M230 118H370V62M230 118H90V177M230 118H370V177"/>
    </g>
    <g className={active?"cc-pulse-path":""} fill="none" stroke="#a6ff53" strokeWidth="3" strokeLinecap="round" strokeDasharray="10 85">
      <path pathLength="100" d="M230 105V55M230 118H88V62M230 118H370V62M230 118H90V177M230 118H370V177"/>
    </g>
    {[[230,44,"WAN"],[88,49,"AP 01"],[370,49,"CCTV"],[88,188,"POS"],[370,188,"NVR"],[230,118,"SWITCH"]].map(([x,y,label])=><g key={label} transform={`translate(${x} ${y})`}><rect x="-35" y="-17" width="70" height="34" rx="9" fill="url(#cc-node)" stroke="#2d6d92"/><text textAnchor="middle" y="4" fill="#daeafe" fontSize="10" fontWeight="700">{label}</text></g>)}
  </svg>;
}
function Meter({value, active}: {value:number;active:boolean}) {return <div className="cc-meter"><span className={active?"cc-meter-active":""} style={{width:`${value}%`}}/></div>}

export function CommandCenterLanding() {
  const spanish=useAuthLocale();
  const t=(en:string,es:string)=>spanish?es:en;
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [elapsed,setElapsed]=useState(0);
  const scene=scenes[index];
  const ScreenIcon=scene.icon;
  useEffect(()=>{
    if(!playing)return;
    const start=performance.now()-elapsed;
    const timer=window.setInterval(()=>{
      const next=performance.now()-start;
      if(next>=SCENE_MS){
        setElapsed(0);
        if(index===scenes.length-1){setPlaying(false);setIndex(0);}else setIndex(index+1);
      }else setElapsed(next);
    },80);
    return()=>window.clearInterval(timer);
  // elapsed is a snapshot that is intentionally reset by each scene change and play/pause.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[playing,index]);
  function jump(i:number){setIndex(Math.max(0,Math.min(scenes.length-1,i)));setElapsed(0);setPlaying(false);}
  const title=scene.title[spanish?1:0];
  return <main className="cc-landing" id="command-overview">
    <section className="cc-hero">
      <div className="cc-hero-copy">
        <p className="cc-eyebrow"><span className="cc-live-dot"/> {t("BUILT FOR LOW-VOLTAGE TEAMS","DISEÑADO PARA EQUIPOS DE BAJO VOLTAJE")}</p>
        <h1>{t("One Command Center.","Un Command Center.")}<span>{t("Every installation.","Cada instalación.")}</span></h1>
        <p className="cc-lead">{t("From the first site survey to the final handoff: organize customers, networks, estimates, installations and operational records in one workspace.","Desde la primera inspección hasta la entrega final: organice clientes, redes, cotizaciones, instalaciones y registros operativos en un solo espacio.")}</p>
        <div className="cc-actions">
          <a className="cc-primary" href={withAppBasePath("/login")}>{t("Sign in to Command Center","Iniciar sesión")} <ArrowRight size={18} aria-hidden="true"/></a>
          <a className="cc-secondary" href="#walkthrough">{t("Explore the walkthrough","Ver la demostración")}</a>
        </div>
        <p className="cc-note"><ShieldCheck size={17} aria-hidden="true"/>{t("Private access for authorized teams. No public registration or payment.","Acceso privado para equipos autorizados. Sin registro público ni pagos.")}</p>
      </div>
      <div className="cc-hero-visual" aria-label={t("Illustrative network topology","Topología de red ilustrativa")}>
        <div className="cc-window-bar"><span className="cc-window-dots"><i/><i/><i/></span><span>SECURITY COMMAND CENTER</span><span className="cc-pill">{t("DEMO","DEMO")}</span></div>
        <DemoNetwork active/>
        <div className="cc-hero-tags"><span><Server size={15}/> {t("NETWORK","RED")}</span><span><Camera size={15}/> CCTV</span><span><Activity size={15}/> {t("OPERATIONS","OPERACIONES")}</span></div>
      </div>
    </section>

    <section className="cc-demo-section" id="walkthrough" aria-labelledby="walkthrough-title">
      <div className="cc-section-intro"><p className="cc-eyebrow">{t("THE INSTALLATION LIFECYCLE","EL CICLO DE INSTALACIÓN")}</p>
        <h2 id="walkthrough-title">{t("See the workflow come to life.","Vea cómo cobra vida el proceso.")}</h2>
        <p>{t("Play the guided demo or explore at your pace. All example records and amounts are fictional.","Reproduzca la demostración guiada o explórela a su ritmo. Todos los registros e importes son ficticios.")}</p></div>
      <div className="cc-player">
        <div className="cc-window-bar"><span className="cc-window-dots"><i/><i/><i/></span><span>{t("GUIDED PRODUCT WALKTHROUGH","DEMOSTRACIÓN GUIADA DEL PRODUCTO")}</span><span className="cc-pill">{t("ILLUSTRATIVE","ILUSTRATIVO")}</span></div>
        <div className="cc-player-inner">
          <div className="cc-scene-copy">
            <p className="cc-eyebrow">{scene.kicker[spanish?1:0]}</p>
            <div className="cc-scene-icon"><ScreenIcon aria-hidden="true" size={28}/></div>
            <h3 aria-live="polite">{title}</h3>
            <p>{scene.caption[spanish?1:0]}</p>
            <div className="cc-scene-number">{String(index+1).padStart(2,"0")} / 06</div>
          </div>
          <div className="cc-screen" key={scene.id} aria-label={t("Fictional workflow illustration","Ilustración ficticia del proceso")}>
            <div className="cc-screen-top"><span>HARBOR MARKET · {t("DEMO SITE","SITIO DEMO")}</span><span className="cc-status"><i/> {t("DEMO DATA","DATOS DEMO")}</span></div>
            {scene.id==="customers" && <div className="cc-screen-content"><div className="cc-mock-card"><Building2 size={26}/><strong>Harbor Market</strong><small>{t("Example customer · Long Island","Cliente de ejemplo · Long Island")}</small></div><div className="cc-mini-grid"><div className="cc-mock-card"><strong>01</strong><small>{t("Customer","Cliente")}</small></div><div className="cc-mock-card"><strong>02</strong><small>{t("Sites","Sitios")}</small></div><div className="cc-mock-card"><strong>01</strong><small>{t("Project","Proyecto")}</small></div></div><Meter value={100} active={playing}/><span className="cc-small">{t("Customer record → site → project","Cliente → sitio → proyecto")}</span></div>}
            {scene.id==="design" && <div className="cc-screen-content"><DemoNetwork active={playing}/><div className="cc-mock-card cc-line"><Network size={23}/><span>{t("Device inventory & topology","Inventario y topología")}</span><CheckCircle2 size={18}/></div></div>}
            {scene.id==="estimate" && <div className="cc-screen-content"><div className="cc-list">{[[t("Equipment","Equipos"),"$1,850"],[t("Cabling materials","Materiales de cableado"),"$420"],[t("Installation labor","Mano de obra"),"$1,200"]].map(([name,cost])=><div className="cc-line" key={name}><span>{name}</span><strong>{cost}</strong></div>)}</div><div className="cc-total"><small>{t("Illustrative estimate","Cotización ilustrativa")}</small><strong>$3,470</strong></div><Meter value={100} active={playing}/></div>}
            {scene.id==="install" && <div className="cc-screen-content"><div className="cc-list">{[[t("Rack assembly","Montaje del rack"),100],[t("Cable runs","Tendido de cables"),75],[t("Device installation","Instalación de equipos"),45]].map(([name,n])=><div key={name} className="cc-task"><div className="cc-line"><span>{name}</span><strong>{n}%</strong></div><Meter value={Number(n)} active={playing}/></div>)}</div><div className="cc-mock-card cc-line"><Wrench size={22}/><span>{t("Example technician assignment","Asignación de técnico de ejemplo")}</span></div></div>}
            {scene.id==="closeout" && <div className="cc-screen-content"><div className="cc-mock-card"><ClipboardCheck size={24}/><strong>{t("Survey sign-off","Conformidad de inspección")}</strong><svg viewBox="0 0 220 52" className="cc-signature" aria-hidden="true"><path d="M10 34 Q25 3 36 20 T70 34 Q89 7 100 28 T140 29 Q166 12 182 31 L210 30" fill="none" stroke="#2dd4ff" strokeWidth="2.5" strokeLinecap="round"/></svg><small>{t("Fictional signature stroke · illustration","Trazo de firma ficticio · ilustración")}</small></div><div className="cc-line"><span>{t("Closeout documentation","Documentación de cierre")}</span><CheckCircle2 color="#a6ff53" size={20}/></div></div>}
            {scene.id==="monitor" && <div className="cc-screen-content"><div className="cc-mini-grid"><div className="cc-mock-card"><strong>18</strong><small>{t("Devices","Equipos")}</small></div><div className="cc-mock-card"><strong>17</strong><small>{t("Online","En línea")}</small></div><div className="cc-mock-card"><strong className="cc-amber">01</strong><small>{t("Alert","Alerta")}</small></div></div><div className="cc-chart" aria-hidden="true">{[48,67,58,86,72,92,84,96,78,100,92,95].map((v,i)=><span key={i} style={{height:`${v}%`,animationDelay:`${i*75}ms`}}/>)}</div><div className="cc-line"><span>{t("Sample health history","Historial de estado de ejemplo")}</span><span className="cc-status">{t("DEMO","DEMO")}</span></div></div>}
          </div>
        </div>
        <div className="cc-timeline" aria-hidden="true"><span style={{width:`${((index+elapsed/SCENE_MS)/scenes.length)*100}%`}}/></div>
        <div className="cc-controls">
          <button type="button" onClick={()=>jump(index-1)} disabled={index===0} aria-label={t("Previous scene","Escena anterior")}><ChevronLeft size={19}/></button>
          <button type="button" className="cc-play" onClick={()=>setPlaying(p=>!p)} aria-label={playing?t("Pause walkthrough","Pausar demostración"):t("Play walkthrough","Reproducir demostración")}>{playing?<Pause size={18}/>:<Play size={18}/>} {playing?t("Pause","Pausar"):t("Play","Reproducir")}</button>
          <button type="button" onClick={()=>jump(index+1)} disabled={index===scenes.length-1} aria-label={t("Next scene","Siguiente escena")}><ChevronRight size={19}/></button>
          <span className="cc-player-count">{index+1} / {scenes.length}</span>
        </div>
      </div>
      <div className="cc-scene-nav" aria-label={t("Choose a scene","Elegir una escena")}>{scenes.map((s,i)=><button type="button" key={s.id} aria-pressed={index===i} onClick={()=>jump(i)}><s.icon size={20} aria-hidden="true"/><span>{s.title[spanish?1:0]}</span></button>)}</div>
    </section>
    <section className="cc-end"><div><p className="cc-eyebrow">{t("PRIVATE OPERATIONS WORKSPACE","ESPACIO DE OPERACIONES PRIVADO")}</p><h2>{t("Your next installation starts organized.","Su próxima instalación comienza organizada.")}</h2><p>{t("Authorized team members can sign in. For commercial installation inquiries, contact NetworkConnectIT.","Los miembros autorizados pueden iniciar sesión. Para consultas de instalaciones comerciales, contacte a NetworkConnectIT.")}</p></div><div className="cc-actions"><a className="cc-primary" href={withAppBasePath("/login")}>{t("Sign in","Iniciar sesión")} <ArrowRight size={18}/></a><a className="cc-secondary" href="https://networkconnectit.com/contact.html">{t("Get a quote","Solicitar cotización")}</a></div></section>
  </main>;
}
