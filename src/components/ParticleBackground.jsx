import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Particles = ({ count = 500 }) => {
  const mesh = useRef();
  const light = useRef();

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const time = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() / 200;
      const x = Math.random() * 2000 - 1000;
      const y = Math.random() * 2000 - 1000;
      const z = Math.random() * 2000 - 1000;

      temp.push({ time, factor, speed, x, y, z, mx: 0, my: 0 });
    }
    return temp;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    particles.forEach((particle, i) => {
      let { time, factor, speed, x, y, z } = particle;

      time = particle.time += speed / 2;
      const a = Math.cos(time) + Math.sin(time * 1) / 10;
      const b = Math.sin(time) + Math.cos(time * 2) / 10;

      dummy.position.set(
        x + Math.cos((time / 10) * factor) + (Math.sin(time * 1) * factor) / 10,
        y + Math.sin((time / 10) * factor) + (Math.cos(time * 2) * factor) / 10,
        z + Math.cos((time / 10) * factor) + (Math.sin(time * 3) * factor) / 10
      );

      const s = Math.cos(time);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();

      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <pointLight ref={light} distance={40} intensity={8} color="#6366f1" />
      <instancedMesh ref={mesh} args={[null, null, count]}>
        <dodecahedronGeometry args={[0.7, 0]} />
        <meshPhongMaterial color="#6366f1" transparent opacity={0.6} />
      </instancedMesh>
    </>
  );
};

const FloatingOrbs = () => {
  const orb1 = useRef();
  const orb2 = useRef();
  const orb3 = useRef();

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    if (orb1.current) {
      orb1.current.position.x = Math.sin(time * 0.3) * 300;
      orb1.current.position.y = Math.cos(time * 0.2) * 200;
    }
    if (orb2.current) {
      orb2.current.position.x = Math.cos(time * 0.4) * 400;
      orb2.current.position.y = Math.sin(time * 0.3) * 300;
    }
    if (orb3.current) {
      orb3.current.position.x = Math.sin(time * 0.2) * 350;
      orb3.current.position.z = Math.cos(time * 0.5) * 200;
    }
  });

  return (
    <>
      <mesh ref={orb1} position={[200, 0, -500]}>
        <sphereGeometry args={[80, 32, 32]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.1} />
      </mesh>
      <mesh ref={orb2} position={[-300, 100, -400]}>
        <sphereGeometry args={[60, 32, 32]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.1} />
      </mesh>
      <mesh ref={orb3} position={[0, -200, -300]}>
        <sphereGeometry args={[100, 32, 32]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.08} />
      </mesh>
    </>
  );
};

const ParticleBackground = () => {
  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 1], fov: 75, near: 10, far: 2000 }}
        style={{ background: 'transparent' }}
      >
        <fog attach="fog" args={['#0a0a0f', 100, 700]} />
        <ambientLight intensity={0.2} />
        <Particles count={300} />
        <FloatingOrbs />
      </Canvas>
    </div>
  );
};

export default ParticleBackground;
