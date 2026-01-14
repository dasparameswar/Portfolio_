import { Suspense, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useGraph } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html, useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

// Ready Player Me Avatar Component
const ReadyPlayerMeAvatar = ({ url, waving }) => {
  const groupRef = useRef();
  const { scene, animations } = useGLTF(url);
  const clone = SkeletonUtils.clone(scene);
  const { nodes, materials } = useGraph(clone);
  const { actions, mixer } = useAnimations(animations, groupRef);

  // Head tracking refs
  const headBone = useRef();
  const neckBone = useRef();

  useEffect(() => {
    // Find head and neck bones for mouse tracking
    clone.traverse((child) => {
      if (child.isBone) {
        if (child.name === 'Head') headBone.current = child;
        if (child.name === 'Neck') neckBone.current = child;
      }
    });
  }, [clone]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    // Subtle breathing animation
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 1.5) * 0.01 - 0.9;
    }

    // Head follows mouse
    if (headBone.current) {
      const targetX = state.pointer.x * 0.2;
      const targetY = -state.pointer.y * 0.15;

      headBone.current.rotation.y = THREE.MathUtils.lerp(
        headBone.current.rotation.y,
        targetX,
        0.05
      );
      headBone.current.rotation.x = THREE.MathUtils.lerp(
        headBone.current.rotation.x,
        targetY,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.9, 0]} scale={1}>
      <primitive object={clone} />
    </group>
  );
};

// Fallback avatar when no Ready Player Me URL is provided
const FallbackAvatar = ({ waving }) => {
  const groupRef = useRef();
  const headRef = useRef();

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 1.5) * 0.02;
    }

    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        state.pointer.x * 0.3,
        0.05
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        -state.pointer.y * 0.2,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Simple placeholder silhouette */}
      <mesh position={[0, 0.5, 0]}>
        <capsuleGeometry args={[0.4, 0.8, 16, 32]} />
        <meshStandardMaterial
          color="#6366F1"
          transparent
          opacity={0.3}
          wireframe
        />
      </mesh>
      <group ref={headRef} position={[0, 1.3, 0]}>
        <mesh>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshStandardMaterial
            color="#6366F1"
            transparent
            opacity={0.3}
            wireframe
          />
        </mesh>
      </group>

      {/* Instruction text */}
      <Html center position={[0, 2, 0]}>
        <div className="glass px-4 py-2 rounded-lg text-center whitespace-nowrap">
          <p className="text-sm font-medium">Create your avatar at</p>
          <a
            href="https://readyplayer.me"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-primary)] text-sm hover:underline"
          >
            readyplayer.me
          </a>
        </div>
      </Html>
    </group>
  );
};

// Floating tech elements around avatar
const FloatingTechElements = () => {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  const techItems = [
    { position: [-1, 0.8, 0.3], color: '#61DAFB' },
    { position: [1, 0.5, 0.5], color: '#68A063' },
    { position: [0.8, -0.2, 0.8], color: '#F7DF1E' },
    { position: [-0.7, 0, 0.6], color: '#3178C6' },
    { position: [0, 1.2, 0.8], color: '#A78BFA' },
  ];

  return (
    <group ref={groupRef}>
      {techItems.map((item, i) => (
        <mesh key={i} position={item.position}>
          <octahedronGeometry args={[0.06]} />
          <meshStandardMaterial
            color={item.color}
            emissive={item.color}
            emissiveIntensity={0.4}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
};

// Loading component
const Loader = () => (
  <Html center>
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-3 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-[var(--text-secondary)]">Loading avatar...</p>
    </div>
  </Html>
);

// Main Component
const Avatar3D = ({ waving = false, className = '', avatarUrl = null }) => {
  // Ready Player Me avatar URL - replace with your own!
  // Create at: https://readyplayer.me
  // Example URL format: https://models.readyplayer.me/[your-id].glb
  const defaultAvatarUrl = avatarUrl || import.meta.env.VITE_AVATAR_URL || null;

  return (
    <div className={`${className}`}>
      <Canvas
        camera={{ position: [0, 0.5, 2.5], fov: 45 }}
        style={{ background: 'transparent' }}
        dpr={[1, 2]}
        shadows
      >
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-3, 3, 2]} intensity={0.6} color="#A78BFA" />
        <pointLight position={[0, 2, 3]} intensity={0.4} color="#60A5FA" />
        <spotLight
          position={[0, 5, 0]}
          angle={0.5}
          penumbra={1}
          intensity={0.5}
          castShadow
        />

        <Suspense fallback={<Loader />}>
          {defaultAvatarUrl ? (
            <ReadyPlayerMeAvatar url={defaultAvatarUrl} waving={waving} />
          ) : (
            <FallbackAvatar waving={waving} />
          )}

          <FloatingTechElements />

          <ContactShadows
            position={[0, -0.9, 0]}
            opacity={0.4}
            scale={3}
            blur={2}
          />

          <Environment preset="city" />
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.8}
          minAzimuthAngle={-Math.PI / 6}
          maxAzimuthAngle={Math.PI / 6}
        />
      </Canvas>
    </div>
  );
};

export default Avatar3D;
