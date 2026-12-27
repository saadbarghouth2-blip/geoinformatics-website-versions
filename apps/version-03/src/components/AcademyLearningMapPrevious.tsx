import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CourseTrackGlyph } from "./AcademyIcons";
import { TRAINING_COURSES_2026, type CareerPathProfile } from "../data/coursesData";

type Stage = { label: string; note: string; courses: string[] };
type Connector = { path: string; stage: number };

function getStages(profile: CareerPathProfile): Stage[] {
  const ids = profile.recommendedCourseIds;
  if (profile.id === "specialized-courses") {
    return [
      { label: "Choose your application", note: "Two independent specializations", courses: ids },
      { label: "Explore the syllabus", note: "Check the tools, entry requirements and practical work on either course page.", courses: [] },
      { label: "Plan your training", note: "Contact the training team to discuss the course that fits your work.", courses: [] },
    ];
  }
  const split = profile.id === "gis-analyst" ? 4 : 2;
  return [
    { label: "Start with the foundations", note: "Establish your starting point", courses: ids.slice(0, 1) },
    { label: "Develop your practice", note: "Build on your core skills", courses: ids.slice(1, split) },
    { label: "Take it into your work", note: "Choose where you want to go further", courses: ids.slice(split) },
  ];
}

function MapConnector({ item, progress, reduced }: { item: Connector; progress: MotionValue<number>; reduced: boolean }) {
  const length = useTransform(progress, [item.stage === 1 ? 0.12 : 0.37, item.stage === 1 ? 0.38 : 0.67], [0, 1]);
  return <g><path d={item.path} fill="none" stroke="#d9e7e9" strokeWidth="2"/><motion.path d={item.path} fill="none" stroke="#3f9297" strokeWidth="2.5" strokeLinecap="round" style={reduced ? undefined : { pathLength: length }}/></g>;
}

function LearningStage({ stage, index, progress, reduced }: { stage: Stage; index: number; progress: MotionValue<number>; reduced: boolean }) {
  const opacity = useTransform(progress, [index * 0.2, index * 0.2 + 0.18], [0.25, 1]);
  return <div className="academy-map-stage" data-map-stage={index}>
    <div className="academy-map-stage-heading"><span>0{index + 1}</span><h4>{stage.label}</h4><p>{stage.note}</p></div>
    <motion.div className="academy-map-nodes" style={reduced ? undefined : { opacity }}>
      {stage.courses.map(id => {
        const course = TRAINING_COURSES_2026.find(item => item.id === id);
        if (!course) return null;
        return <Link key={id} to={`/training/${id}`} className="academy-map-node" data-map-node><span className="academy-map-node-icon"><CourseTrackGlyph courseId={id} className="w-9 h-9"/></span><span className="academy-map-node-copy"><small>COURSE {course.number}</small><strong>{course.title}</strong><span>{course.status === "Coming Soon" ? "Coming soon" : course.durationLabel}</span></span><ArrowUpRight size={16}/></Link>;
      })}
      {!stage.courses.length && <div className="academy-map-note" data-map-node>{index === 1 ? "Each course is a separate route. Open a course to review its learning outcomes and syllabus." : "Bring the learning into a project relevant to your role. The training team can help you choose a suitable next step."}</div>}
    </motion.div>
  </div>;
}

export default function AcademyLearningMap({ profile }: { profile: CareerPathProfile }) {
  const ref = useRef<HTMLDivElement>(null);
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "end 40%"] });
  const stages = getStages(profile);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let active = true;
    const measure = () => {
      if (!active || !root.isConnected) return;
      const bounds = root.getBoundingClientRect();
      const columns = Array.from(root.querySelectorAll<HTMLElement>("[data-map-stage]"));
      const mobile = window.innerWidth <= 800;
      const paths: Connector[] = [];
      for (let stage = 1; stage < columns.length; stage++) {
        const previous = columns[stage - 1].querySelectorAll<HTMLElement>("[data-map-node]");
        const next = columns[stage].querySelectorAll<HTMLElement>("[data-map-node]");
        if (mobile || !previous.length || !next.length) continue;
        const sources = Array.from(previous, node => node.getBoundingClientRect());
        const destinations = Array.from(next, node => node.getBoundingClientRect());
        const sourceX = Math.max(...sources.map(node => node.right)) - bounds.left;
        const targetX = Math.min(...destinations.map(node => node.left)) - bounds.left;
        const busX = (sourceX + targetX) / 2;
        const sourceYs = sources.map(node => node.top - bounds.top + node.height / 2);
        const targetYs = destinations.map(node => node.top - bounds.top + node.height / 2);
        const allYs = [...sourceYs, ...targetYs];
        const top = Math.min(...allYs); const bottom = Math.max(...allYs);
        if (bottom - top > 1) paths.push({ stage, path: `M ${busX} ${top} L ${busX} ${bottom}` });
        // A single collector spine keeps branches clear without implying every course
        // is an individual prerequisite of every course in the following stage.
        sourceYs.forEach(y => paths.push({ stage, path: `M ${sourceX} ${y} C ${sourceX + 12} ${y}, ${busX - 12} ${y}, ${busX} ${y}` }));
        targetYs.forEach(y => paths.push({ stage, path: `M ${busX} ${y} C ${busX + 12} ${y}, ${targetX - 12} ${y}, ${targetX} ${y}` }));
      }
      setSize({ width: bounds.width, height: bounds.height }); setConnectors(paths);
    };
    measure(); const observer = new ResizeObserver(measure); observer.observe(root);
    document.fonts.ready.then(measure);
    return () => { active = false; observer.disconnect(); };
  }, [profile.id]);

  return <><p className="academy-map-disclaimer">A suggested learning route, not a prerequisite diagram. Review each course’s entry requirements before enrolling.</p><div className="academy-learning-map" ref={ref}>
    <svg className="academy-map-connectors" aria-hidden="true" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none">{connectors.map((item, i) => <MapConnector key={`${profile.id}-${i}`} item={item} progress={scrollYProgress} reduced={reduced}/>)}</svg>
    {stages.map((stage, index) => <LearningStage stage={stage} index={index} key={`${profile.id}-${index}`} progress={scrollYProgress} reduced={reduced}/>)}
  </div></>;
}
