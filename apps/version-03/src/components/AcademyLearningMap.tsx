import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight, Layers, Workflow, Map } from "lucide-react";
import { CourseTrackGlyph } from "./AcademyIcons";
import { TRAINING_COURSES_2026, type CareerPathProfile } from "../data/coursesData";
import { ACADEMY_COURSE_PHOTOS, ACADEMY_ROLE_PHOTOS, type AcademyPhoto } from "../data/academyPhotography";

type JourneyStage = { title: string; label: string; description: string; courses: string[] };
function getJourney(profile: CareerPathProfile): JourneyStage[] {
  const ids = profile.recommendedCourseIds;
  if (profile.id === "specialized-courses") {
    return [
      { title: "Choose a focused application", label: "Your direction", description: "These are independent specialist courses. Choose the subject that relates to your work.", courses: ids },
      { title: "Check the fit", label: "Your preparation", description: "Review the entry requirements, tools and syllabus on the course page before choosing your training.", courses: [] },
      { title: "Plan your next step", label: "Your application", description: "Speak with the training team about your background, objectives and the next available session.", courses: [] },
    ];
  }
  const split = profile.id === "gis-analyst" ? 4 : 2;
  return [
    { title: "Establish your foundation", label: "Foundation", description: "Begin with the concepts and tools that provide context for the rest of your learning.", courses: ids.slice(0, 1) },
    { title: "Develop your working methods", label: "Practice", description: "Explore the next subjects in your suggested route and build a broader set of practical skills.", courses: ids.slice(1, split) },
    { title: "Move towards your application", label: "Application", description: "Choose a direction to explore further, based on the work you want to do.", courses: ids.slice(split) },
  ];
}

function StageSketch({ index, progress, reduced }: { index: number; progress: MotionValue<number>; reduced: boolean }) {
  const draw = useTransform(progress, [0.08, 0.46], [0, 1]);
  const drawing = reduced ? undefined : { pathLength: draw };
  return <svg viewBox="0 0 180 110" fill="none" aria-hidden="true" className="academy-journey-sketch" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {index === 0 ? <><motion.path style={drawing} d="m30 49 60-25 60 25-60 25z" fill="currentColor" fillOpacity=".08"/><motion.path style={drawing} d="m30 64 60 25 60-25M30 79l60 25 60-25" strokeOpacity=".45"/><motion.path style={drawing} d="M90 17v19M81 26h18"/><circle cx="90" cy="49" r="5" fill="currentColor" fillOpacity=".25"/></> : index === 1 ? <><rect x="18" y="18" width="40" height="27" rx="4" fill="currentColor" fillOpacity=".08"/><rect x="72" y="62" width="40" height="27" rx="4" fill="currentColor" fillOpacity=".14"/><rect x="126" y="18" width="40" height="27" rx="4" fill="currentColor" fillOpacity=".08"/><motion.path style={drawing} d="M38 45v29h34M112 75h34V45M31 30l5 5 9-11M85 75h14M139 30h14"/></> : <><rect x="27" y="16" width="126" height="78" rx="5" fill="currentColor" fillOpacity=".07"/><motion.path style={drawing} d="M27 34h126M51 54l19-7 19 9 25-9 17 7M51 54v24l19-7 19 9 25-9 17 7V54M70 47v24M89 56v24M114 47v24" strokeOpacity=".65"/><circle cx="99" cy="60" r="7" fill="currentColor" fillOpacity=".2"/><motion.path style={drawing} d="m97 60 2 2 4-5"/></>}
  </svg>;
}

function JourneyCourseRow({ id, index, progress, reduced }: { id: string; index: number; progress: MotionValue<number>; reduced: boolean }) {
  const opacity = useTransform(progress, [0.12 + index * .08, 0.36 + index * .08], [0, 1]);
  const y = useTransform(progress, [0.12 + index * .08, 0.36 + index * .08], [22, 0]);
  const course = TRAINING_COURSES_2026.find(c => c.id === id);
  if (!course) return null;
  return <motion.div className="academy-journey-course-reveal" style={reduced ? undefined : { opacity, y }}>
    <Link to={`/training/${id}`} className="academy-journey-course"><span className="academy-journey-course-icon"><CourseTrackGlyph courseId={id} className="w-8 h-8"/></span><span><small>Course {course.number}</small><strong>{course.title}</strong><em>{course.status === 'Coming Soon' ? 'Coming soon' : course.durationLabel}</em></span><ArrowUpRight size={17}/></Link>
  </motion.div>;
}

function JourneyMilestone({ stage, index, reduced, photo }: { stage: JourneyStage; index: number; reduced: boolean; photo: AcademyPhoto }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 94%", "end 72%"] });
  const opacity = useTransform(scrollYProgress, [0, .22], [0, 1]);
  const y = useTransform(scrollYProgress, [0, .22], [18, 0]);
  const color = useTransform(scrollYProgress, [0, .25], ["#526f85", "#98d4d4"]);
  const Icon = index === 0 ? Layers : index === 1 ? Workflow : Map;
  const photoOpacity = useTransform(scrollYProgress, [.1, .42], [0, 1]);
  const photoY = useTransform(scrollYProgress, [.1, .42], [16, 0]);
  const stagePhoto = stage.courses.length ? photo : null;
  return <section ref={ref} className={`academy-journey-milestone journey-stage-${index}`}>
    <motion.div className="academy-journey-marker" style={reduced ? {color:'#98d4d4'} : {color}}><Icon size={19}/></motion.div>
    <motion.div className="academy-journey-caption" style={reduced ? undefined : {opacity,y}}><span>0{index + 1} / {stage.label}</span><h4>{stage.title}</h4><p>{stage.description}</p><div className={`academy-stage-media ${stagePhoto ? "" : "is-schematic-only"}`}>{stagePhoto && <motion.figure className="academy-journey-photograph" style={reduced ? undefined : {opacity:photoOpacity,y:photoY}}><img src={stagePhoto.src} alt={stagePhoto.alt} width={stagePhoto.width} height={stagePhoto.height} style={{objectFit:stagePhoto.fit || "cover", objectPosition:stagePhoto.position || "center"}} loading="lazy"/></motion.figure>}<StageSketch index={index} progress={scrollYProgress} reduced={reduced}/></div></motion.div>
    <div className="academy-journey-course-list">
      {stage.courses.map((id,rowIndex) => <JourneyCourseRow key={id} id={id} index={rowIndex} progress={scrollYProgress} reduced={reduced}/>)}
      {!stage.courses.length && <motion.div className="academy-journey-guidance" style={reduced ? undefined : {opacity,y}}><Icon size={28}/><p>{index === 1 ? "Each course page brings together the learning outcomes, entry requirements and syllabus." : "Use the registration form or contact the training team to discuss your goals."}</p><Link to={index === 1 ? '/training/gis-electricity-fundamentals' : '/contact'}>{index === 1 ? 'Explore a specialist course' : 'Contact the team'}<ArrowUpRight size={15}/></Link></motion.div>}
    </div>
  </section>;
}

export default function AcademyLearningMap({ profile }: { profile: CareerPathProfile }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  return <><p className="academy-map-disclaimer">A suggested learning journey. Review each course’s entry requirements before enrolling.</p><div className="academy-journey" ref={ref} data-custom-reveal="true">
    <svg className="academy-journey-spine" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true"><path d="M1 0V100" stroke="#46677d" strokeWidth="1"/><motion.path d="M1 0V100" stroke="#90d0d2" strokeWidth="1.5" style={reduced ? undefined : {pathLength:scrollYProgress}}/></svg>
    {getJourney(profile).map((stage,index)=><JourneyMilestone stage={stage} index={index} key={`${profile.id}-${index}`} reduced={reduced} photo={ACADEMY_COURSE_PHOTOS[stage.courses[0]] || ACADEMY_ROLE_PHOTOS[profile.id]}/>)}
  </div></>;
}
