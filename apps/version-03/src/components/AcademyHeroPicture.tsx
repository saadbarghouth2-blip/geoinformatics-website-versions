import { ACADEMY_HERO_PRESENTERS } from "../data/academyPhotography";

export default function AcademyHeroPicture() {
  return <div className="academy-instructor-picture">
    <div className="academy-instructor-photo-stage">
      {ACADEMY_HERO_PRESENTERS.map((photo,index) => <div key={photo.src} className={`academy-instructor-panel presenter-panel-${index + 1}`}>
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} style={{objectPosition:photo.position}} fetchPriority="high"/>
      </div>)}
    </div>
  </div>;
}
