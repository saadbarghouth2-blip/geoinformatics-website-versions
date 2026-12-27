import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { CourseTrackGlyph } from "./AcademyIcons";
import { TRAINING_COURSES_2026, type TrainingCourse } from "../data/coursesData";
import { getCourseProgressionLinks } from "../utils/trainingAcademyHelpers";

const labels: Record<string, string> = {
  "gis-core-techniques": "GIS foundations",
  "spatial-analysis-qa-qc": "Analysis & QA/QC",
  "applied-qgis-spatial-management": "Applied QGIS",
  "web-gis-arcgis-online": "Web GIS",
  "gis-workflow-automation-modelbuilder": "ModelBuilder",
  "python-gis-data-science-automation": "Python for GIS",
  "remote-sensing-geospatial-integration": "Remote sensing",
  "advanced-digital-image-processing": "Image processing",
  "sar-oil-spill-detection": "SAR oil-spill analysis",
  "cloud-gis-google-earth-engine": "Google Earth Engine",
  "gis-electricity-fundamentals": "GIS for electricity",
  "ui-ux-gis-web-mapping": "Mapping UI/UX",
};
const routes = [
  { title: "GIS & digital workflows", note: "From spatial data to analysis and automation", color: "#287d80", stages: [
    ["gis-core-techniques"],
    ["spatial-analysis-qa-qc", "applied-qgis-spatial-management", "web-gis-arcgis-online"],
    ["gis-workflow-automation-modelbuilder", "python-gis-data-science-automation"],
  ] },
  { title: "Earth observation", note: "From imagery to interpretation and cloud analysis", color: "#447baa", stages: [
    ["remote-sensing-geospatial-integration"],
    ["advanced-digital-image-processing"],
    ["sar-oil-spill-detection", "cloud-gis-google-earth-engine"],
  ] },
];
const byId = new Map(TRAINING_COURSES_2026.map(course => [course.id, course]));

function CoursePill({ id, index = 0 }: { id: string; index?: number }) {
  const reduced = Boolean(useReducedMotion());
  const course = byId.get(id) as TrainingCourse;
  const prerequisites = getCourseProgressionLinks(TRAINING_COURSES_2026, id).prerequisites;
  return <motion.div className="academy-route-node-wrap" initial={reduced ? false : {opacity:0}} whileInView={{opacity:1}} viewport={{once:true,amount:.25}} transition={{duration:.4,delay:index*.06}}>
    <Link data-route-node={id} className="academy-route-node" to={`/training/${id}`} title={course.title} aria-label={`${course.title}${course.status === 'Coming Soon' ? ', coming soon' : ''}`}>
      <CourseTrackGlyph courseId={id} className="w-6 h-6"/><span>{labels[id]}{course.status === 'Coming Soon' && <small>Coming soon</small>}</span>
    </Link>
    <span className="sr-only">{prerequisites.length ? `Related course prerequisites: ${prerequisites.map(p=>p.title).join(', ')}.` : 'Review entry requirements on the course page.'}</span>
  </motion.div>;
}

function LearningRoute({ route }: { route: typeof routes[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const [paths,setPaths]=useState<string[]>([]);
  const [size,setSize]=useState({width:1,height:1});
  const { scrollYProgress }=useScroll({target:ref,offset:["start 90%","end 65%"]});
  useLayoutEffect(()=>{
    const root=ref.current; if(!root)return;
    let active=true;
    const measure=()=>{
      if(!active || !root.isConnected)return;
      const bounds=root.getBoundingClientRect(); const edges:string[]=[];
      const nodes=new Map(Array.from(root.querySelectorAll<HTMLElement>('[data-route-node]'),node=>[node.dataset.routeNode!,node]));
      for(const [id,target] of nodes){
        const prerequisites=getCourseProgressionLinks(TRAINING_COURSES_2026,id).prerequisites;
        // Omit redundant transitive edges: foundational requirements still remain in the course syllabus.
        const direct=prerequisites.filter(p=>!prerequisites.some(other=>other.id!==p.id && getCourseProgressionLinks(TRAINING_COURSES_2026,other.id).prerequisites.some(ancestor=>ancestor.id===p.id)));
        for(const prerequisite of direct){
          const source=nodes.get(prerequisite.id); if(!source)continue;
          const a=source.getBoundingClientRect(); const b=target.getBoundingClientRect();
          const x1=a.left-bounds.left+a.width/2,y1=a.bottom-bounds.top,x2=b.left-bounds.left+b.width/2,y2=b.top-bounds.top;
          const midpoint=(y1+y2)/2;
          edges.push(`M${x1} ${y1} C${x1} ${midpoint},${x2} ${midpoint},${x2} ${y2}`);
        }
      }
      setPaths(edges);setSize({width:bounds.width,height:bounds.height});
    };
    measure();const observer=new ResizeObserver(measure);observer.observe(root);document.fonts.ready.then(measure);
    return()=>{active=false;observer.disconnect()};
  },[route]);
  return <div className="academy-route-lane" style={{'--route-base':route.color} as React.CSSProperties}><header><h4>{route.title}</h4><p>{route.note}</p></header><div className="academy-route-lane-body" ref={ref}>
    <svg className="academy-route-lines" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true">{paths.map((path,index)=><g key={index}><path d={path} stroke="var(--academy-route-line,#d8e5e8)" strokeWidth="1.5" fill="none"/><motion.path d={path} stroke="var(--route-color)" strokeWidth="1.7" fill="none" style={reduced?undefined:{pathLength:scrollYProgress}}/></g>)}</svg>
    {route.stages.map((ids,index)=><div className="academy-route-stage" key={index}><span className="academy-route-phase"><b>0{index+1}</b>{['Foundation','Build','Apply'][index]}</span><div className="academy-route-pills">{ids.map((id,i)=><CoursePill id={id} index={i} key={id}/>)}</div></div>)}
  </div></div>;
}

export default function AcademyCourseRoutes(){
  return <section className="academy-route-overview" data-custom-reveal="true" aria-labelledby="academy-route-title"><div className="academy-route-overview-heading"><div><span className="academy-eyebrow">The learning landscape</span><h3 id="academy-route-title">See how the courses connect.</h3></div><p>Start with a foundation, then follow the connections to your next course. Open any course to check its entry requirements.</p></div><div className="academy-route-lanes">{routes.map(route=><LearningRoute key={route.title} route={route}/>)}</div><footer className="academy-route-specialists"><div><strong>Focused applications</strong><span>Electricity builds on GIS and QA/QC. Mapping UI/UX is a separate upcoming course.</span></div><CoursePill id="gis-electricity-fundamentals"/><CoursePill id="ui-ux-gis-web-mapping"/></footer></section>;
}
