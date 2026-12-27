import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import { ArrowRight, ArrowDown, BookOpen, CalendarDays, Search, Download, MapPin, Mail, Clock, Check } from "lucide-react";
import { CAREER_PATH_PROFILES, TRAINING_CONTACT_INFO, TRAINING_COURSES_2026, TrainingCourseCategory, TrainingCourse, filterTrainingCourses } from "../data/coursesData";
import { AcademyTrackMark, CourseTrackGlyph } from "../components/AcademyIcons";
import TrainingScheduleCalendar from "../components/TrainingScheduleCalendar";
import AcademyLearningMap from "../components/AcademyLearningMap";
import AcademyCourseRoutes from "../components/AcademyCourseRoutes";
import AcademyLearningProcess from "../components/AcademyLearningProcess";
import AcademySectionNav from "../components/AcademySectionNav";
import AcademyHeroPicture from "../components/AcademyHeroPicture";
import { ACADEMY_COURSE_PHOTOS, ACADEMY_ROLE_PHOTOS } from "../data/academyPhotography";
import "./training-academy.css";

export const ACADEMY_TRACKS: {id: TrainingCourseCategory; description: string; color: string; label: string}[] = [
  {id:"GIS",label:"GIS & spatial analysis",description:"Build, check and analyse spatial data in ArcGIS Pro and QGIS.",color:"#18777b"},
  {id:"Remote Sensing",label:"Remote sensing",description:"Turn satellite and radar imagery into useful geographic information.",color:"#326d9d"},
  {id:"Web & Automation",label:"Web & automation",description:"Publish maps online and automate repeatable GIS workflows.",color:"#68549a"},
  {id:"Specialist Courses",label:"Specialist courses",description:"Develop focused skills for industry-specific applications.",color:"#9b7024"},
];
function AcademyCourseEntry({ course: c, index, reduced }: { course: TrainingCourse; index: number; reduced: boolean }) {
  return <motion.div
    className="academy-course-entry"
    data-custom-reveal="true"
    layout={reduced ? false : "position"}
    initial={reduced ? false : { opacity: 0, y: 22 }}
    whileInView={{ opacity: 1, y: 0 }}
    exit={reduced ? undefined : { opacity: 0, y: -5 }}
    viewport={{ once: true, amount: .18 }}
    transition={{ opacity: { duration: .38, delay: Math.min(index * .06, .18) }, y: { duration: .45 }, layout: { duration: .25 } }}
  ><Link to={`/training/${c.id}`} className="academy-course-row"><span className="academy-course-thumbnail"><img src={ACADEMY_COURSE_PHOTOS[c.id]?.src || c.image} alt={ACADEMY_COURSE_PHOTOS[c.id]?.alt || c.title} style={{objectFit: ACADEMY_COURSE_PHOTOS[c.id]?.fit || "cover", objectPosition: ACADEMY_COURSE_PHOTOS[c.id]?.position || "center"}} loading="lazy"/><span className="academy-course-photo-icon"><CourseTrackGlyph courseId={c.id} className="w-6 h-6"/></span></span><div><span className="academy-course-number">COURSE {c.number}</span><h4>{c.title}</h4><span className="academy-course-duration">{c.status==='Coming Soon'?'Coming soon':`${c.durationDays} days · ${c.trainingHours} hours`}</span></div><ArrowRight size={18}/></Link></motion.div>;
}

export default function TrainingPage() {
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const navigate=useNavigate(); const [params]=useSearchParams();
  const [query,setQuery]=useState(""); const [track,setTrack]=useState("All");
  const [role,setRole]=useState< typeof CAREER_PATH_PROFILES[number]["id"] >("gis-analyst");
  useEffect(()=>{ const course=params.get("course"); if(course&&TRAINING_COURSES_2026.some(c=>c.id===course)) navigate(`/training/${course}`,{replace:true}); const category=params.get("track")||params.get("category"); if(category&&ACADEMY_TRACKS.some(t=>t.id===category))setTrack(category); const profile=CAREER_PATH_PROFILES.find(p=>p.id===params.get("role"));if(profile)setRole(profile.id); },[params,navigate]);
  const filtered=useMemo(()=>filterTrainingCourses(TRAINING_COURSES_2026,track,query),[track,query]);
  const profile=CAREER_PATH_PROFILES.find(p=>p.id===role)!;
  const pathCourses=profile.recommendedCourseIds.map(id=>TRAINING_COURSES_2026.find(c=>c.id===id)!).filter(Boolean);
  const scrollTo=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  return <div className="academy-page">
    <motion.div className="academy-reading-progress" aria-hidden="true" style={reduced ? {display:"none"} : {scaleX:scrollYProgress}}/>
    <section className="academy-hero academy-instructor-hero"><AcademyHeroPicture/><div className="academy-wrap academy-hero-grid"><div><span className="academy-eyebrow">GeoInformatics Academy · Course catalogue 2026</span><h1>Build the skills.<br/><em>Put them to work.</em></h1><p>Practical courses in GIS, remote sensing and geospatial automation. Find your starting point, explore what you will learn, and choose the next step in your career.</p><div className="academy-actions"><button className="academy-primary" onClick={()=>scrollTo('academy-courses')}>Explore courses <ArrowDown size={17}/></button><a className="academy-secondary" href={TRAINING_CONTACT_INFO.cataloguePdfUrl} target="_blank" rel="noreferrer"><Download size={17}/> Download catalogue</a></div></div><motion.div className="academy-subject-map" data-custom-reveal="true" initial={reduced ? false : {opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.15}} transition={{duration:0.55}}><div className="academy-subject-map-title"><span className="academy-eyebrow">Four ways into geospatial work</span><span>Explore your field</span></div><div className="academy-subject-grid">{ACADEMY_TRACKS.map(item=><button key={item.id} onClick={()=>{setTrack(item.id);scrollTo('academy-courses')}} style={{'--track-color':item.color} as React.CSSProperties}><AcademyTrackMark track={item.id}/><strong>{item.label}</strong><span><ArrowRight size={16} aria-hidden="true"/></span></button>)}</div><div className="academy-map-footer"><span>Choose a field</span><ArrowRight size={14}/><span>Explore a course</span><ArrowRight size={14}/><span>Plan your next step</span></div></motion.div></div></section>
    <AcademySectionNav/>
    <section id="academy-courses" className="academy-wrap academy-section"><div className="academy-section-head"><div><span className="academy-eyebrow">01 / Choose your subject</span><h2>Twelve courses.<br/>Four focused tracks.</h2><p>Start with the foundations or build on the experience you already have.</p></div><label className="academy-search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search courses or tools" aria-label="Search courses or tools"/></label></div>
      <div className="academy-filters" aria-label="Filter courses by track">{['All',...ACADEMY_TRACKS.map(t=>t.id)].map(t=><button key={t} aria-pressed={track===t} className={track===t?'is-selected':''} onClick={()=>setTrack(t)}>{t==='All'?'All courses':t}</button>)}</div>
      <motion.div layout={reduced ? false : "position"} className="academy-track-grid"><AnimatePresence>{ACADEMY_TRACKS.map(t=>{const courses=filtered.filter(c=>c.category===t.id);if(!courses.length)return null;return <motion.div key={t.id} className="academy-track" data-track={t.id} data-custom-reveal="true" layout={reduced ? false : "position"} initial={false} animate={{opacity:1}} exit={reduced ? undefined : {opacity:0}} transition={{duration:reduced ? 0 : 0.22}} style={{'--track-color':t.color} as React.CSSProperties}><div className="academy-track-heading"><div className="academy-track-title"><AcademyTrackMark track={t.id} className="w-10 h-10"/><h3>{t.label}</h3></div><span>{courses.length.toString().padStart(2,'0')}</span><p>{t.description}</p></div>{<AnimatePresence>{courses.map((course,index)=><AcademyCourseEntry key={course.id} course={course} index={index} reduced={reduced}/>)}</AnimatePresence>}</motion.div>})}</AnimatePresence></motion.div>
      {!filtered.length&&<div className="academy-empty"><BookOpen size={30}/><h3>No matching courses</h3><p>Try another subject or search for a tool such as ArcGIS, QGIS or Python.</p><button className="academy-secondary" onClick={()=>{setTrack('All');setQuery('')}}>Show all courses</button></div>}
    </section>
    <section id="academy-paths" className="academy-paths"><div className="academy-wrap academy-section"><div className="academy-section-head"><div><span className="academy-eyebrow">02 / Find your direction</span><h2>A clear path forward.</h2><p>Choose a role to see a suggested course sequence. Check the entry requirements for each course before enrolling.</p></div></div><AcademyCourseRoutes/><div className="academy-role-tabs" role="group" aria-label="Career paths">{CAREER_PATH_PROFILES.map(p=><button aria-pressed={p.id===role} key={p.id} onClick={()=>setRole(p.id)}>{p.title}</button>)}</div><AnimatePresence mode="popLayout" initial={false}><motion.div key={profile.id} className="academy-role-summary" data-custom-reveal="true" initial={reduced ? false : {opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced ? undefined : {opacity:0}} transition={{duration:reduced ? 0 : .3}}><div className="academy-path-intro"><div><span className="academy-eyebrow">{profile.roleTag}</span><h3>{profile.title}</h3><p>{profile.description}</p></div><div className="academy-path-note"><Check size={20}/><span>{pathCourses.length} recommended courses<br/><small>Open any step to explore its syllabus.</small></span></div></div><figure style={{width:`min(100%, ${Math.min(820, (ACADEMY_ROLE_PHOTOS[profile.id].width || 820) / (ACADEMY_ROLE_PHOTOS[profile.id].height || 420) * Math.min(420,ACADEMY_ROLE_PHOTOS[profile.id].height || 420))}px)`}} className={`academy-role-photograph ${/qgis|web-map|workflow|python|uiux-prototyping/.test(ACADEMY_ROLE_PHOTOS[profile.id].src) ? "is-software-reference" : ""}`}><img src={ACADEMY_ROLE_PHOTOS[profile.id].src} alt={ACADEMY_ROLE_PHOTOS[profile.id].alt} width={ACADEMY_ROLE_PHOTOS[profile.id].width} height={ACADEMY_ROLE_PHOTOS[profile.id].height} loading="lazy"/></figure></motion.div></AnimatePresence><AcademyLearningMap profile={profile}/></div></section>
    <AcademyLearningProcess/>
    <section id="academy-schedule" className="academy-schedule"><div className="academy-wrap academy-section"><span className="academy-eyebrow">03 / Plan your time</span><h2>Training schedule</h2><p className="academy-schedule-intro">Explore the available sessions, delivery formats and course details below.</p><div className="academy-calendar"><TrainingScheduleCalendar onInspectCourse={id=>navigate(`/training/${id}`)}/></div></div></section>
    <section id="academy-contact" className="academy-wrap academy-section"><div className="academy-contact"><div><span className="academy-eyebrow">Let’s plan your next step</span><h2>Need help choosing?</h2><p>Tell our training team about your background and what you want to achieve. We can help you identify a suitable starting point or discuss training for your organization.</p><div className="academy-actions"><a className="academy-primary" href={TRAINING_CONTACT_INFO.registrationFormUrl} target="_blank" rel="noreferrer">Register your interest <ArrowRight size={17}/></a><a className="academy-secondary" href={TRAINING_CONTACT_INFO.whatsappUrl} target="_blank" rel="noreferrer">Talk to the training team</a></div></div><address><p><MapPin size={18}/>{TRAINING_CONTACT_INFO.address}</p><p><Mail size={18}/><a href={`mailto:${TRAINING_CONTACT_INFO.emailPrimary}`}>{TRAINING_CONTACT_INFO.emailPrimary}</a></p><p><Clock size={18}/>{TRAINING_CONTACT_INFO.officeHours}</p></address></div></section>
  </div>;
}
