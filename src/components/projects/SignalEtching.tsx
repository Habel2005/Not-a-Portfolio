// Instrument traces printed above each module on the shared signal pathway.
function ribbon(x: number, layer: number, segmented: boolean) {
  const envelope = Math.sin(Math.PI*x/170)**2;
  const gate = segmented && (x<28 || (x>82 && x<106) || x>151) ? .06 : 1;
  return 48 + (layer-4)*1.6 + gate*envelope*(17+layer)*Math.sin(x*.14+layer*.19);
}

export function SignalEtching({ stage }: {stage:number}) {
  const wave = stage===1 || stage===2 || stage===7;
  const translate = stage===3 || stage===6;
  return <svg aria-hidden="true" viewBox="0 0 200 92" fill="none" stroke="currentColor" strokeWidth="1">
    {wave ? <g transform="translate(15 0)">
      {Array.from({length:9},(_,layer)=><polyline key={layer} opacity={.32+layer*.075}
        points={Array.from({length:86},(_,j)=>`${j*2},${ribbon(j*2,layer,stage===1).toFixed(2)}`).join(" ")}/>)}
      {stage===1 && <path d="M28 17v55h54V17m24 0v55h45V17" strokeDasharray="2 4"/>}
      {stage===2 && <text x="131" y="28" fill="currentColor" stroke="none" fontSize="21">അ</text>}
    </g> : translate ? <g>
      {Array.from({length:13},(_,j)=><path key={j} opacity=".55" d={`M${46+j*2} 60 C85 65 103 12 ${134+j*2} 28`}/>)}
      <g fill="currentColor" stroke="none" fontSize="32"><text x="11" y="72">{stage===3?"അ":"A"}</text><text x="159" y="35">{stage===3?"A":"അ"}</text></g>
    </g> : stage===4 ? <g>{[0,1,2].map(j=><g key={j} transform={`translate(${21+j*28} ${49-j*12})`}>
      <path d="m0 0 60-23 37 17-60 24z" fill="var(--surface)"/><path d="m16 1 40-15m-32 19 29-11" opacity=".7"/></g>)}</g>
    : stage===5 ? <g>{[0,1,2,3].map(j=><path key={j} d={`M52 ${53-j*6}l42-21 51 17-43 23z`} fill="var(--surface)"/>)}<path d="m16 54 21-9 14 5m93-6 12-6 27 8m-40 5 19-6"/></g>
    : <g transform={stage===8?"translate(200 0) scale(-1 1)":undefined}>
      {[0,1,2,3,4,5].map(j=><ellipse key={j} cx={68+j*10} cy={46-j*1.3} rx={13+j} ry={19+j*2} transform={`rotate(18 ${68+j*10} 46)`} opacity={.4+j*.1}/>)}
      <path d="M12 55 65 47m47-8 69-12" strokeDasharray="2 4"/><circle cx="69" cy="46" r="3" fill="currentColor"/>
    </g>}
  </svg>;
}
