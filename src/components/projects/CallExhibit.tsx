import { useLayoutEffect, useRef } from "react";
import { SignalEtching } from "./SignalEtching";
import { createSignalField } from "./SignalField";
import gsap from "gsap";
import styles from "./call-exhibit.module.css";

const modules = [
  ["Twilio Voice", "Telephone input", "Receives the caller’s telephone audio and forwards the stream through WebSockets.", "wave"],
  ["Silero VAD", "Utterance detection", "Separates spoken segments from silence and marks the utterance boundaries before transcription.", "segments"],
  ["Faster-Whisper", "Speech recognition", "Transcribes Malayalam speech with Thennal’s Malayalam-fine-tuned Whisper Medium model in CTranslate2 format.", "ബി.ടെക് കോഴ്‌സുകൾ?"],
  ["IndicTrans2", "Translate to English", "Translates the caller’s Malayalam transcript into an English question for retrieval and reasoning.", "B.Tech courses?"],
  ["ChromaDB", "Knowledge retrieval", "Retrieves relevant institutional passages and supplies them alongside the query as context for reasoning.", "vectors"],
  ["Phi-4 Mini", "Response generation", "Runs through llama.cpp and uses the retrieved passages and conversation history to generate a reply.", "Which branch?"],
  ["IndicTrans2", "Translate to Malayalam", "Translates the generated English response back into Malayalam for the caller.", "ഏത് ബ്രാഞ്ച്?"],
  ["Speech synthesis", "Voice output", "Piper or Sarvam synthesizes the Malayalam reply. Twilio delivers the resulting audio over the telephone connection.", "wave"],
  ["Twilio Voice", "Return to caller", "Twilio streams the synthesized Malayalam reply back to the caller on the same telephone connection.", "wave"],
];


export function CallExhibit() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const el=root.current!;
    const viewport=el.querySelector<HTMLElement>("[data-viewport]")!;
    const track=viewport.firstElementChild as HTMLElement;
    const packet=track.querySelector<HTMLElement>("[data-signal]")!;
    const nodes=Array.from(track.querySelectorAll<HTMLElement>("li"));
    const notes=Array.from(el.querySelectorAll<HTMLElement>("[data-note]"));
    const field = createSignalField(packet.querySelector("canvas")!, modules.map(module => module[3]));
    const recolor = () => field.setColor(getComputedStyle(el).getPropertyValue("--accent").trim());
    const theme = new MutationObserver(recolor);
    for (let parent: HTMLElement | null = el; parent; parent = parent.parentElement) {
      theme.observe(parent, { attributes: true, attributeFilter: ["class"] });
    }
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
        recolor();
        last=active;
      }
      field.set(p);
      track.style.setProperty("--px", x + "px");
      track.style.setProperty("--progress", String(p / (modules.length - 1)));
      nodes.forEach((node, i) => {
        node.style.setProperty("--near", String(gsap.utils.clamp(0, 1, 1 - Math.abs(p - i) / 0.7)));
        node.style.setProperty("--seen", String(gsap.utils.clamp(0, 1, (p - i + 0.7) / 0.7)));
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
    return ()=>{theme.disconnect();field.destroy();resize.disconnect();viewport.removeEventListener("scroll",nativeScroll);el.removeEventListener("signal-position",update)};
  },[]);
  return <section ref={root} data-exhibit className={styles.exhibit} aria-label="Inside a call">
    <h2>Inside a call</h2>
    <div className={styles.viewport} data-viewport tabIndex={0} aria-label="Call signal pathway">
      <div className={styles.track}>
        <ol>{modules.map(([name,role],i)=><li key={role} className={i===modules.length-1 ? styles.terminal : undefined} data-active={i===0?"":undefined}><div className={styles.etching}><SignalEtching stage={i}/></div><small>{role}</small><strong>{name}</strong></li>)}
        </ol>
        <div className={styles.path}/><div className={styles.packet} data-signal aria-hidden="true"><canvas /></div>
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
