import styles from "./zentry.module.css";

const decisions = [
  ["Telephony evolution","Asterisk → FreeSWITCH → Twilio","Managing PBX and SIP infrastructure made routing calls an engineering task of its own. Twilio provided the phone interface while the inference pipeline stayed local.","M5 12h18v13h20V12h22v13h25 M5 37h18V25m42 0v12h25"],
  ["Language and reasoning","Malayalam models → IndicTrans2 → Phi-4 Mini","Native Malayalam model experiments led to a translation bridge. Phi-4 Mini reasons over English queries and retrieved admissions material before the answer returns to Malayalam.","M5 34Q25 34 34 15t30 0 26 19 M5 39h85"],
  ["Practical inference","RTX 3080 Ti","Speech recognition, translation and LLM inference run locally. Configurable speech synthesis lets the voice output change independently.","M20 12h55v28H20z M28 18h39v16H28z M29 6v6m12-6v6m12-6v6m12-6v6 M29 40v6m12-6v6m12-6v6m12-6v6"],
];
export function EngineeringDecisions() {
  return <section className={styles.decisions}><h2>Engineering decisions</h2><div>{decisions.map(([title,sequence,text,diagram])=><article key={title} data-decision><svg aria-hidden="true" viewBox="0 0 100 50"><path data-choice pathLength="1" d={diagram}/></svg><h3>{title}</h3><strong>{sequence}</strong><p>{text}</p></article>)}</div><p className={styles.testing}>Development testing included approximately 150 internal calls.</p></section>;
}

export function AdminShowcase() {
  return <section className={styles.admin}><h2>Monitoring Matrix</h2><p>The Flutter admin app follows a call from its status through to the conversation and the time spent processing each turn.</p>
    <div>{[
      ["4","Call monitoring","Call counts sit above the STT quality chart, which groups transcription confidence by quality."],
      ["11","Conversation transcript","Caller and agent turns appear together in the call detail view."],
      ["5","Intent and latency","Caller intents appear above the per-stage latency chart."],
    ].map(([image,title,text])=><figure key={image}><img loading="lazy" src={`/projects/zentry/${image}.png`} alt={`Zentry admin app — ${title}`}/><figcaption><strong>{title}</strong>{text}</figcaption></figure>)}</div>
  </section>;
}
