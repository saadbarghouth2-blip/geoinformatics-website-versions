import React, { Suspense, useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Stars, PerspectiveCamera, Sparkles, Float } from "@react-three/drei";
import { Link } from "react-router-dom";
import * as THREE from "three";

const EARTH_TEXTURE = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg";
const EARTH_NIGHT = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_lights_2048.png";

export default function Hero() {
  const [isDark, setIsDark] = useState(true);
  useEffect(() => {
    const checkDark = () => setIsDark(document.documentElement.classList.contains("dark"));
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <section id="hero" className="relative min-h-screen flex items-center bg-[#ffffff] dark:bg-[#00050a] transition-colors duration-700 font-sans overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Canvas shadows gl={{ antialias: true }} className="pointer-events-auto">
          <PerspectiveCamera makeDefault position={[15, 10, 35]} fov={40} />
          <fog attach="fog" args={[isDark ? "#00050a" : "#ffffff", 20, 80]} />
          <Suspense fallback={null}>
            <SceneContent isDark={isDark} position={[10, -2, 0]} />
            <OrbitControls enableZoom enablePan={false} autoRotate autoRotateSpeed={0.3} minDistance={15} maxDistance={50} enableDamping dampingFactor={0.05} />
          </Suspense>
        </Canvas>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-20 md:pt-28 pb-10 md:pb-12 grid md:grid-cols-2 gap-8 md:gap-12 items-center pointer-events-none">
        <div className="space-y-6 md:space-y-10 animate-fadeIn">
          <div className="space-y-3 md:space-y-5">
            <div className="flex items-center gap-2.5 md:gap-3"><span className="h-0.5 md:h-1 w-8 md:w-10 bg-blue-700 dark:bg-blue-500 rounded-full" /><span className="text-[10px] md:text-xs font-bold tracking-[0.18em] uppercase text-blue-700 dark:text-blue-400">Precision Systems</span></div>
            <h1 className="text-2xl sm:text-3xl md:text-6xl font-bold leading-[1.2] md:leading-[1.15] text-slate-950 dark:text-white tracking-tight">GeoInformatics for <br /><span className="text-blue-700 dark:text-blue-500 underline decoration-blue-200 dark:decoration-transparent">Information Systems</span></h1>
            <p className="text-sm sm:text-base md:text-xl text-slate-800 dark:text-slate-300 max-w-xl font-normal leading-relaxed pointer-events-auto">Empowering organizations with high-fidelity spatial intelligence. We integrate <span className="text-blue-700 dark:text-blue-400 font-semibold">Remote Sensing</span> and <span className="text-blue-700 dark:text-blue-400 font-semibold">GIS frameworks</span> to drive global decision-making.</p>
          </div>
          <div className="space-y-4 md:space-y-8 pointer-events-auto">
            {[
              { title: "Strategic Spatial Analysis", desc: "Data-driven insights for urban planning and resource management." },
              { title: "Enterprise Web GIS", desc: "Secure, scalable cloud infrastructures for interactive mapping." },
              { title: "Advanced Remote Sensing", desc: "Satellite imagery processing with high spectral accuracy." }
            ].map((item, i) => <div key={i} className="group border-l-2 md:border-l-4 border-slate-200 dark:border-slate-800 pl-3 md:pl-6 hover:border-blue-700 transition-all"><h4 className="text-slate-950 dark:text-slate-100 font-bold text-base md:text-xl mb-0.5 md:mb-1 tracking-tight">{item.title}</h4><p className="text-xs md:text-base text-slate-700 dark:text-slate-400 leading-snug">{item.desc}</p></div>)}
          </div>
          <div className="flex flex-wrap gap-3 md:gap-5 pt-3 md:pt-6 pointer-events-auto"><Link to="/contact" className="bg-blue-700 text-white px-6 md:px-12 py-3 md:py-4 rounded-md font-bold text-xs md:text-sm uppercase tracking-wider md:tracking-widest hover:bg-blue-800 shadow-lg md:shadow-xl shadow-blue-700/30 transition-all">Launch System</Link><Link to="/projects" className="border-2 border-slate-950 dark:border-blue-500/50 text-slate-950 dark:text-blue-400 px-5 md:px-10 py-3 md:py-4 rounded-md font-bold text-xs md:text-sm uppercase tracking-wider md:tracking-widest hover:bg-slate-950 hover:text-white dark:hover:bg-blue-500/10 transition-all backdrop-blur-md">Portfolio</Link></div>
        </div>
      </div>
    </section>
  );
}

function SceneContent({ isDark, position }) {
  const earthRef = useRef();
  const [dayMap, nightMap] = useLoader(THREE.TextureLoader, [EARTH_TEXTURE, EARTH_NIGHT]);
  useFrame(({ clock }) => { earthRef.current.rotation.y = clock.getElapsedTime() * 0.03; });
  return <group position={position}>
    <ambientLight intensity={isDark ? 0.4 : 0.8} /><hemisphereLight intensity={isDark ? 0.6 : 1.5} color="#ffffff" groundColor="#000000" /><pointLight position={[50, 20, 50]} intensity={isDark ? 5000 : 10000} color="#ffffff" />
    {isDark ? <Stars radius={300} count={7000} factor={7} fade /> : <Sparkles count={500} scale={60} size={1.8} opacity={0.5} color="#3b82f6" />}
    <mesh ref={earthRef}><sphereGeometry args={[10, 64, 64]} /><meshStandardMaterial map={dayMap} emissiveMap={isDark ? nightMap : null} emissive={isDark ? new THREE.Color("#0044ff") : new THREE.Color("#000000")} emissiveIntensity={isDark ? 2.5 : 0} roughness={0.7} /><mesh scale={1.002}><sphereGeometry args={[10, 50, 50]} /><meshBasicMaterial color="#3b82f6" wireframe transparent opacity={isDark ? 0.15 : 0.05} /></mesh></mesh>
    <DetailedSatelliteFleet count={6} isDark={isDark} /><ScanningBeam radius={17} isDark={isDark} />
  </group>;
}

function DetailedSatelliteFleet({ count, isDark }) {
  const sats = useMemo(() => Array.from({ length: count }).map((_, i) => ({ orbit: 16 + i * 1.8, speed: 0.07 + Math.random() * 0.05, offset: Math.random() * 100, size: 0.18 + Math.random() * 0.1 })), [count]);
  return sats.map((s, i) => <SatelliteModel key={i} data={s} isDark={isDark} />);
}

function SatelliteModel({ data, isDark }) {
  const ref = useRef();
  useFrame(({ clock }) => { const t = clock.getElapsedTime() * data.speed + data.offset; ref.current.position.set(Math.cos(t) * data.orbit, Math.sin(t * 0.3) * 5, Math.sin(t) * data.orbit); ref.current.lookAt(0, 0, 0); });
  return <group ref={ref}><Float speed={2} rotationIntensity={0.5}><mesh><boxGeometry args={[data.size * 2, data.size, data.size]} /><meshStandardMaterial color={isDark ? "#94a3b8" : "#1e293b"} metalness={1} /></mesh><mesh position={[data.size * 1.8, 0, 0]}><boxGeometry args={[data.size * 2.5, 0.02, data.size * 0.8]} /><meshStandardMaterial color="#1e40af" emissive="#1d4ed8" emissiveIntensity={1} /></mesh><mesh position={[-data.size * 1.8, 0, 0]}><boxGeometry args={[data.size * 2.5, 0.02, data.size * 0.8]} /><meshStandardMaterial color="#1e40af" emissive="#1d4ed8" emissiveIntensity={1} /></mesh></Float></group>;
}

function ScanningBeam({ radius, isDark }) {
  const ref = useRef();
  useFrame(({ clock }) => (ref.current.rotation.y = clock.getElapsedTime() * 0.5));
  return <group ref={ref}><mesh rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[10.1, radius, 64, 1, 0, 0.4]} /><meshBasicMaterial color="#3b82f6" transparent opacity={isDark ? 0.2 : 0.08} side={THREE.DoubleSide} /></mesh></group>;
}
