import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { TRAINING_CONTACT_INFO } from "../data/coursesData";

type DiagramMotion = { progress: MotionValue<number>; reduced: boolean };
type PartProps = DiagramMotion & {
  start: number;
  end: number;
  x?: number;
  y?: number;
  children: React.ReactNode;
};

function DiagramPart({ progress, reduced, start, end, x = 0, y = 28, children }: PartProps) {
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const translateX = useTransform(progress, [start, end], [x, 0]);
  const translateY = useTransform(progress, [start, end], [y, 0]);
  return <motion.g style={reduced ? undefined : { opacity, x: translateX, y: translateY }}>{children}</motion.g>;
}

function DiagramLine({ progress, reduced, start, end, d, color = "#2f8588" }: DiagramMotion & { start: number; end: number; d: string; color?: string }) {
  const pathLength = useTransform(progress, [start, end], [0, 1]);
  const opacity = useTransform(progress, [start, start + .04], [0, 1]);
  return <motion.path d={d} stroke={color} strokeWidth="2.5" style={reduced ? undefined : { pathLength, opacity }} />;
}

function ProcessDiagram({ index, progress, reduced }: { index: number } & DiagramMotion) {
  const state = { progress, reduced };
  const packetX = useTransform(progress, [.44, .58, .72], [91, 200, 303]);
  const packetY = useTransform(progress, [.44, .58, .72], [124, 105, 124]);
  const packetOpacity = useTransform(progress, [.4, .44, .72, .8], [0, 1, 1, 0]);
  return <svg viewBox="0 0 400 240" className="academy-process-diagram" fill="none" stroke="var(--academy-diagram-ink,#204060)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="1" y="1" width="398" height="238" rx="12" fill="var(--academy-diagram-bg,#edf3f3)" stroke="var(--academy-diagram-border,#d3e1e5)" />
    <DiagramPart {...state} start={0} end={.18} y={0}>
      {Array.from({ length: 10 }, (_, n) => <path key={`v${n}`} d={`M${20 + n * 40} 20V220`} stroke="var(--academy-diagram-ink,#204060)" strokeOpacity=".055" />)}
      {Array.from({ length: 6 }, (_, n) => <path key={`h${n}`} d={`M20 ${20 + n * 40}H380`} stroke="var(--academy-diagram-ink,#204060)" strokeOpacity=".055" />)}
      <path d="M17 38V17h21M362 17h21v21M17 202v21h21M362 223h21v-21" stroke="#72969f" />
    </DiagramPart>
    {index === 0 ? <>
      <DiagramPart {...state} start={.12} end={.34} y={30}>
        <path d="m54 156 140-58 150 57-140 63z" fill="#b9c8c3" stroke="#8ba69f" />
        <path d="m54 147 140-58 150 57-140 63z" fill="#d7e1cd" stroke="#8ba69f" />
        <path d="m77 143 54-23 57 12 42-11 81 26-108 48z" fill="#b3cbbb" stroke="none" />
        <path d="m69 157 65-17 59 19 59-11 77 6" stroke="#eef5ec" strokeWidth="5" />
      </DiagramPart>
      <DiagramPart {...state} start={.26} end={.49} y={35}>
        <path d="m54 114 140-58 150 57-140 63z" fill="#b8d8d7" fillOpacity=".83" stroke="#4a9192" />
        <path d="m73 112 63-19 55 17 57-21 74 25M139 80l65 73M250 80l-110 59" stroke="#f5fbf9" strokeWidth="2" />
        <path d="m129 97 45-18 44 17-43 19z" fill="#579b9a" fillOpacity=".45" stroke="none" />
      </DiagramPart>
      <DiagramPart {...state} start={.43} end={.68} y={32}>
        <path d="m54 79 140-58 150 57-140 63z" fill="#e9f4f1" fillOpacity=".82" stroke="#33878b" />
        <DiagramLine {...state} start={.46} end={.68} d="m91 80 61-27 58 19 57-20 42 24" />
        <circle cx="152" cy="53" r="4" fill="#2f8588" stroke="#fff" /><circle cx="267" cy="52" r="4" fill="#ae873e" stroke="#fff" />
        <path d="M202 83s-14-15-14-24a14 14 0 0 1 28 0c0 9-14 24-14 24z" fill="var(--academy-diagram-strong,#204060)" stroke="#fff" strokeWidth="2" /><circle cx="202" cy="58" r="4" fill="#fff" stroke="none" />
      </DiagramPart>
      <DiagramPart {...state} start={.7} end={.9} x={-24} y={0}>
        <path d="M309 77h47M309 114h47M309 154h47" stroke="#678c97" />
        <g className="academy-process-svg-label" fill="var(--academy-diagram-ink,#204060)" stroke="none"><text x="31" y="31">SPATIAL LAYERS</text><text x="311" y="70">Location</text><text x="311" y="107">Features</text><text x="311" y="147">Terrain</text></g>
        <rect x="29" y="195" width="115" height="25" rx="4" fill="var(--academy-diagram-strong,#204060)" stroke="none" /><text className="academy-process-svg-label" x="40" y="212" fill="#fff" stroke="none">Connect the layers</text>
      </DiagramPart>
    </> : index === 1 ? <>
      <DiagramPart {...state} start={.13} end={.34} x={-28} y={0}>
        <rect x="29" y="62" width="75" height="112" rx="6" fill="var(--academy-diagram-paper,#fff)" stroke="#adbec6" /><rect x="39" y="74" width="55" height="40" rx="3" fill="#d1e2df" stroke="none" />
        <path d="m40 103 16-13 12 6 14-12 11 10" stroke="#5a9c98" strokeWidth="3" /><path d="M40 128h41M40 138h30M40 148h38M40 158h23" stroke="#8ea7b0" />
      </DiagramPart>
      <DiagramPart {...state} start={.26} end={.46} y={32}>
        <rect x="157" y="71" width="85" height="68" rx="8" fill="var(--academy-diagram-strong,#204060)" stroke="none" /><rect x="164" y="78" width="71" height="54" rx="5" stroke="#97bec4" strokeOpacity=".6" />
        <path d="m181 96-9 9 9 9M218 96l9 9-9 9M204 93l-8 24" stroke="#d6efea" strokeWidth="2.5" />
        <rect x="170" y="162" width="60" height="24" rx="12" fill="#e5ddca" stroke="#b89958" /><path d="m181 173 4 4 8-9" stroke="#8d7137" strokeWidth="2" />
      </DiagramPart>
      <DiagramLine {...state} start={.4} end={.61} d="M104 124h22V105h31M242 105h24v19h25M199 139v23" />
      <DiagramPart {...state} start={.57} end={.77} x={28} y={0}>
        <rect x="292" y="62" width="78" height="112" rx="6" fill="#d0e7df" stroke="#6c9f95" /><path d="M303 77h55M303 87h37M303 151h50" stroke="#7caba0" />
        <circle cx="331" cy="119" r="20" fill="#2f8588" stroke="none" /><path d="m320 119 7 7 14-16" stroke="#fff" strokeWidth="3" />
      </DiagramPart>
      <motion.circle r="4.5" fill="#c2974a" stroke="#fff" strokeWidth="2" style={reduced ? { cx: 267, cy: 124 } : { cx: packetX, cy: packetY, opacity: packetOpacity }} />
      <DiagramPart {...state} start={.75} end={.92} y={20}>
        <g className="academy-process-svg-label" fill="var(--academy-diagram-ink,#204060)" stroke="none"><text x="32" y="42">SOURCE DATA</text><text x="169" y="51">PROCESS</text><text x="296" y="42">CHECKED</text><text x="38" y="209">Repeatable inputs</text><text x="170" y="209">Clear rules</text><text x="292" y="209">Useful output</text></g>
      </DiagramPart>
    </> : <>
      <DiagramPart {...state} start={.12} end={.32} y={30}>
        <rect x="28" y="29" width="289" height="177" rx="8" fill="var(--academy-diagram-paper,#fff)" stroke="#a9bec8" /><path d="M28 53h289" stroke="#cfdee3" /><circle cx="42" cy="41" r="3" fill="#7da7ab" stroke="none" /><path d="M52 41h66" stroke="#a0b5be" />
      </DiagramPart>
      <DiagramPart {...state} start={.26} end={.49} x={-25} y={0}>
        <rect x="42" y="68" width="161" height="119" rx="3" fill="#e0eade" stroke="none" /><path d="m42 113 40-23 32 21 47-25 42 29v44l-36-13-44 22-42-14-39 20z" fill="#b7d0bf" stroke="none" />
        <path d="m47 153 28-29 46 13 23-33 54 21" stroke="#fff" strokeWidth="5" /><DiagramLine {...state} start={.39} end={.59} d="m47 153 28-29 46 13 23-33 54 21" /><circle cx="121" cy="137" r="5" fill="#b28a43" stroke="#fff" strokeWidth="2" />
      </DiagramPart>
      <DiagramPart {...state} start={.45} end={.7} x={25} y={0}>
        <path d="M219 76h69M219 86h42" stroke="#7f9eaa" /><rect x="219" y="101" width="8" height="8" fill="#2f8588" stroke="none" /><path d="M234 105h49" stroke="#9bb2bb" /><rect x="219" y="118" width="8" height="8" fill="#b28a43" stroke="none" /><path d="M234 122h37" stroke="#9bb2bb" />
        <path d="M219 183v-29h14v29M241 183v-44h14v44M263 183v-35h14v35" fill="#80b4b1" stroke="none" /><path d="M215 183h69" stroke="#9bb2bb" />
      </DiagramPart>
      <DiagramPart {...state} start={.64} end={.85} x={32} y={24}>
        <rect x="292" y="112" width="82" height="105" rx="5" fill="var(--academy-diagram-strong,#204060)" stroke="#fff" strokeWidth="2" /><path d="M306 131h49M306 141h32M306 151h44M306 161h38" stroke="#a3c2ce" /><circle cx="347" cy="193" r="16" fill="#3c9290" stroke="none" /><path d="m339 193 5 5 10-12" stroke="#fff" strokeWidth="2.5" />
      </DiagramPart>
      <DiagramPart {...state} start={.77} end={.94} y={18}><text className="academy-process-svg-label" x="43" y="224" fill="var(--academy-diagram-ink,#204060)" stroke="none">Map + evidence + explanation</text></DiagramPart>
    </>}
  </svg>;
}

function ProcessStep({ index, reduced }: { index: number; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: progress } = useScroll({ target:ref, offset:["start 90%", "end 48%"] });
  const pillar = TRAINING_CONTACT_INFO.philosophyPillars[index];
  const fill = useTransform(progress, [0.03, 0.94], [0, 1]);
  const color = useTransform(progress, [0.25, 0.65], ["#708a99", "#247b7d"]);
  const y = useTransform(progress, [0.25, 0.65], [14, 0]);
  const opacity = useTransform(progress, [0.25, 0.65], [.5, 1]);
  return <div ref={ref} className="academy-process-step">
    <div className="academy-process-step-top"><motion.span style={reduced ? {color:'#247b7d'} : {color}}>0{index + 1}</motion.span><span>{["Understand the method", "Build the workflow", "Present the result"][index]}</span></div>
    <ProcessDiagram index={index} progress={progress} reduced={reduced}/>
    <div className="academy-process-step-progress"><motion.span style={reduced ? undefined : {scaleX:fill}}/></div>
    <motion.div className="academy-process-step-copy" style={reduced ? undefined : {y,opacity}}><h3>{pillar.label}</h3><p>{pillar.detail}</p></motion.div>
  </div>;
}

export default function AcademyLearningProcess() {
  const reduced = Boolean(useReducedMotion());
  return <section id="academy-learning-process" className="academy-wrap academy-section academy-process" data-custom-reveal="true" aria-labelledby="academy-process-title">
    <div className="academy-process-heading"><div><span className="academy-eyebrow">From understanding to useful work</span><h2 id="academy-process-title">Understand it.<br/>Apply it. Explain it.</h2></div><p>Each course connects the method, the practical workflow and the way you explain your results.</p></div>
    <div className="academy-process-steps">{[0,1,2].map(index=><ProcessStep key={index} index={index} reduced={reduced}/>)}</div>
  </section>;
}

