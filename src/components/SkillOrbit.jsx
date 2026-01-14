import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Stars } from '@react-three/drei';

// Individual skill node
const SkillNode = ({ position, skill, color, size = 0.15 }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.3 : 1}
      >
        <dodecahedronGeometry args={[size]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.8 : 0.3}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {hovered && (
        <Html center distanceFactor={5}>
          <div className="glass px-3 py-2 rounded-lg whitespace-nowrap text-sm font-medium">
            {skill.name}
            <div className="text-xs text-[var(--text-secondary)]">{skill.level}%</div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Orbiting ring of skills
const SkillRing = ({ skills, radius, speed, tilt, color }) => {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * speed;
    }
  });

  return (
    <group ref={groupRef} rotation={[tilt, 0, 0]}>
      {/* Orbit path */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.005, 16, 100]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>

      {/* Skill nodes */}
      {skills.map((skill, i) => {
        const angle = (i / skills.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        return (
          <SkillNode
            key={skill.name}
            position={[x, 0, z]}
            skill={skill}
            color={color}
          />
        );
      })}
    </group>
  );
};

// Center core
const CoreSphere = () => {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.05);
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[0.4, 1]} />
      <meshStandardMaterial
        color="#6366F1"
        emissive="#6366F1"
        emissiveIntensity={0.5}
        wireframe
      />
    </mesh>
  );
};

// Skill data
const skillData = {
  frontend: [
    { name: 'React.js', level: 90 },
    { name: 'Next.js', level: 85 },
    { name: 'TypeScript', level: 80 },
    { name: 'Tailwind', level: 90 },
  ],
  backend: [
    { name: 'Node.js', level: 85 },
    { name: 'Express', level: 80 },
    { name: 'MongoDB', level: 75 },
    { name: 'PostgreSQL', level: 70 },
  ],
  mobile: [
    { name: 'React Native', level: 85 },
    { name: 'Expo', level: 80 },
  ],
  other: [
    { name: 'Git', level: 85 },
    { name: 'Docker', level: 70 },
    { name: 'AWS', level: 65 },
    { name: 'OpenAI', level: 80 },
  ],
};

const SkillOrbit = ({ className = '' }) => {
  return (
    <div className={`${className} h-[500px]`}>
      <Canvas camera={{ position: [0, 2, 5], fov: 50 }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#A78BFA" />

        <Suspense fallback={null}>
          {/* Stars background */}
          <Stars radius={100} depth={50} count={1000} factor={4} fade speed={1} />

          {/* Center */}
          <CoreSphere />

          {/* Skill orbits */}
          <SkillRing
            skills={skillData.frontend}
            radius={1.2}
            speed={0.3}
            tilt={0.3}
            color="#61DAFB"
          />
          <SkillRing
            skills={skillData.backend}
            radius={1.8}
            speed={-0.2}
            tilt={-0.2}
            color="#68A063"
          />
          <SkillRing
            skills={skillData.mobile}
            radius={2.3}
            speed={0.15}
            tilt={0.5}
            color="#A78BFA"
          />
          <SkillRing
            skills={skillData.other}
            radius={2.8}
            speed={-0.1}
            tilt={-0.4}
            color="#F7DF1E"
          />
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {[
          { label: 'Frontend', color: '#61DAFB' },
          { label: 'Backend', color: '#68A063' },
          { label: 'Mobile', color: '#A78BFA' },
          { label: 'Tools', color: '#F7DF1E' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-sm text-[var(--text-secondary)]">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillOrbit;
