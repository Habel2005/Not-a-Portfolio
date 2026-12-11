import { useLayoutEffect, useRef } from "react";
import { SignalEtching } from "./SignalEtching";
import gsap from "gsap";
import styles from "./call-exhibit.module.css";

const modules = [
  ["Twilio Voice", "Telephone input", "Receives the caller’s telephone audio and forwards the stream through WebSockets.", "wave"],
  ["Silero VAD", "Utterance detection", "Separates spoken segments from silence and marks the utterance boundaries before transcription.", "segments"],
  ["Faster-Whisper", "Speech recognition", "Transcribes Malayalam speech with Thennal’s Malayalam-fine-tuned Whisper Medium model in CTranslate2 format.", "ബി.ടെക് കോഴ്‌സുകൾ?"],
  ["IndicTrans2", "Translate to English", "Translates the caller’s Malayalam transcript into an English question for retrieval and reasoning.", "B.Tech courses?"],
  ["ChromaDB", "Knowledge retrieval", "Retrieves relevant institutional passages and supplies them alongside the query as context for reasoning.", "Query + passages"],
  ["Phi-4 Mini", "Response generation", "Runs through llama.cpp and uses the retrieved passages and conversation history to generate a reply.", "Which branch?"],
  ["IndicTrans2", "Translate to Malayalam", "Translates the generated English response back into Malayalam for the caller.", "ഏത് ബ്രാഞ്ച്?"],
  ["Speech synthesis", "Voice output", "Piper or Sarvam synthesizes the Malayalam reply. Twilio delivers the resulting audio over the telephone connection.", "wave"],
  ["Twilio Voice", "Return to caller", "Twilio streams the synthesized Malayalam reply back to the caller on the same telephone connection.", "wave"],
];

function Payload({ value }: {value:string}) {
  if(value !== "wave" && value !== "segments") return <>{value}</>;
  return <svg viewBox="0 0 110 28" height="26" width="104" aria-hidden="true">{Array.from({length:34},(_,i)=>{
    const height = value==="segments" && i%12>7 ? 1 : 3+Math.abs(Math.sin(i*.49)*Math.cos(i*.15))*21;
    return <path key={i} stroke="currentColor" strokeWidth="2" d={`M${4+i*3} ${14-height/2}v${height}`}/>;
  })}</svg>;
}

export function CallExhibit() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const el=root.current!;
    const viewport=el.querySelector<HTMLElement>("[data-viewport]")!;
    const track=viewport.firstElementChild as HTMLElement;
    const packet=track.querySelector<HTMLElement>("[data-signal]")!;
    const nodes=Array.from(track.querySelectorAll<HTMLElement>("li"));
    const notes=Array.from(el.querySelectorAll<HTMLElement>("[data-note]"));
    const forms=Array.from(packet.children) as HTMLElement[];
    let width=0, inset=0, step=0, last=-1, position=0;
    function paint(p:number) {
      position=p;
      const x=inset+p*step;
      packet.style.left=x+"px";
      track.style.setProperty("--traveled", (x-inset)+"px");
      // The change of form takes place as the carrier crosses the module's port.
      const active=Math.min(modules.length-1,Math.floor(p+.04));
      if(active!==last){
        nodes.forEach((node,i)=>node.toggleAttribute("data-active",i===active));
        notes.forEach((note,i)=>note.hidden=i!==active);
        el.dataset.tone = ["voice","voice","language","language","memory","memory","language","voice","voice"][active];
        last=active;
      }
      forms.forEach((form,i)=>{
        const incoming=i===0?1:gsap.utils.clamp(0,1,(p-i+.12)/.18);
        const outgoing=i===modules.length-1?1:gsap.utils.clamp(0,1,(i+1.06-p)/.18);
        form.style.opacity=String(Math.min(incoming,outgoing));
      });
      if(el.closest("[data-enhanced]")){
        // Follow in short sweeps, allowing the signal to move within the frame.
        const n=Math.floor(p), f=p-n;
        const focus=inset+(n+f*f*(3-2*f))*step;
        viewport.scrollLeft=gsap.utils.clamp(0,track.offsetWidth-width,focus-width*.46);
      }
    }
    function measure(){
      width=viewport.clientWidth;
      inset=nodes[0].offsetLeft+nodes[0].offsetWidth/2;
      step=nodes[1].offsetLeft-nodes[0].offsetLeft;
      track.style.setProperty("--inset",inset+"px");
      paint(position);
    }
    function nativeScroll(){
      if(!el.closest("[data-enhanced]")) paint((modules.length-1)*viewport.scrollLeft/Math.max(1,track.offsetWidth-width));
    }
    const update=(e:Event)=>paint((e as CustomEvent<number>).detail);
    const resize=new ResizeObserver(measure);
    measure();resize.observe(viewport);
    viewport.addEventListener("scroll",nativeScroll);
    el.addEventListener("signal-position",update);
    return ()=>{resize.disconnect();viewport.removeEventListener("scroll",nativeScroll);el.removeEventListener("signal-position",update)};
  },[]);
  return <section ref={root} data-exhibit className={styles.exhibit} aria-label="Inside a call">
    <h2>Inside a call</h2>
    <div className={styles.viewport} data-viewport tabIndex={0} aria-label="Call signal pathway">
      <div className={styles.track}>
        <ol>{modules.map(([name,role],i)=><li key={role} className={i===modules.length-1 ? styles.terminal : undefined} data-active={i===0?"":undefined}><div className={styles.etching}><SignalEtching stage={i}/></div><small>{role}</small><strong>{name}</strong></li>)}
        </ol>
        <div className={styles.path}/><div className={styles.packet} data-signal aria-hidden="true">{modules.map(([,role,,form])=><span key={role}><Payload value={form}/></span>)}</div>
      </div>
    </div>
    <div className={styles.readout}>{modules.map(([name,role,desc],i)=><article data-note hidden={i!==0} key={role}><div><small>{role}</small><h3>{name}</h3></div><p>{desc}</p></article>)}</div>
  </section>;
}

export function traceCall(timeline:gsap.core.Timeline, section:HTMLElement) {
  const carrier={position:0};
  timeline.to(carrier,{position:modules.length-1,duration:5,ease:"none",onUpdate(){
    section.dispatchEvent(new CustomEvent("signal-position",{detail:carrier.position}));
  }});
}
