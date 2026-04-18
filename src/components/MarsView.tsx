'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere, Stars, useTexture, Float, Torus } from '@react-three/drei';
import * as THREE from 'three';

const MarsGlobe = ({ 
    isStorm, 
    coords, 
    pressure, 
    vegCover, 
    progress, 
    singularityActive, 
    omegaActive,
    sovereignMode
}: { 
    isStorm: boolean, 
    coords: [number, number], 
    pressure: number, 
    vegCover: number, 
    progress: number, 
    singularityActive: boolean, 
    omegaActive: boolean,
    sovereignMode: boolean
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const gridRef = useRef<THREE.Mesh>(null);
  const marsTexture = useTexture('/textures/mars.jpg');
  const [hoverPos, setHoverPos] = useState<THREE.Vector3 | null>(null);

  const { raycaster, mouse, camera } = useThree();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
        meshRef.current.rotation.y += omegaActive ? 0.0005 : (isStorm ? 0.005 : 0.001);
        if (omegaActive) {
            meshRef.current.scale.setScalar(1 + Math.sin(t * 0.5) * 0.015);
        }

        // Raycasting for ripples
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(meshRef.current);
        if (intersects.length > 0) {
            setHoverPos(intersects[0].point);
        } else {
            setHoverPos(null);
        }
    }
    
    if (gridRef.current) {
        gridRef.current.rotation.y -= 0.0005;
        if (gridRef.current.material instanceof THREE.MeshBasicMaterial) {
            gridRef.current.material.opacity = sovereignMode ? 0.3 : (0.05 + Math.sin(t * 2) * 0.05);
        }
    }
  });

  const getCoordinates = (lat: number, lon: number, radius: number) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return [
      -radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    ];
  };

  const tintColor = new THREE.Color(
      omegaActive ? '#ffffff' : (singularityActive ? '#00f2ff' : '#ff5e00')
  ); 
  
  if (!omegaActive && !singularityActive && pressure > 0.01) {
      const greenTint = new THREE.Color('#22c55e');
      const blueTint = new THREE.Color('#3b82f6');
      tintColor.lerp(greenTint, Math.min(0.6, pressure * 1.5 + vegCover));
      if (pressure > 0.6) tintColor.lerp(blueTint, (pressure - 0.6) * 0.5);
  }

  return (
    <group>
      <Sphere args={[2, 64, 64]} ref={meshRef}>
        <meshStandardMaterial
          map={omegaActive || sovereignMode ? null : marsTexture}
          color={omegaActive ? "#ffffff" : tintColor}
          roughness={omegaActive ? 0.0 : 0.9}
          metalness={omegaActive ? 1.0 : (singularityActive ? 0.8 : 0.1)}
          emissive={omegaActive ? "#ffd700" : (singularityActive ? '#00f2ff' : (isStorm ? '#6e1e00' : tintColor))}
          emissiveIntensity={omegaActive ? 10 : (singularityActive ? 0.5 : (isStorm ? 1.5 : 0.05))}
          wireframe={sovereignMode}
        />
      </Sphere>

      {/* Hover Ripple Highlight */}
      {hoverPos && (
          <mesh position={hoverPos}>
              <Sphere args={[0.2, 32, 32]}>
                  <meshBasicMaterial color={omegaActive ? "#ffffff" : "#00f2ff"} transparent opacity={0.4} blending={THREE.AdditiveBlending} />
              </Sphere>
          </mesh>
      )}

      {omegaActive && (
          <Sphere args={[2.1, 64, 64]}>
              <meshBasicMaterial 
                color="#ffd700" 
                transparent 
                opacity={0.3} 
                blending={THREE.AdditiveBlending}
              />
          </Sphere>
      )}

      {(singularityActive || sovereignMode) && (
          <Sphere args={[2.02, 64, 64]} ref={gridRef}>
              <meshBasicMaterial 
                color={sovereignMode ? "#ffffff" : "#00f2ff"} 
                wireframe 
                transparent 
                opacity={0.1} 
                blending={THREE.AdditiveBlending}
              />
          </Sphere>
      )}

      {progress > 0 && (
          <Torus args={[3.5, 0.05, 16, 100]} rotation={[Math.PI / 2.2, 0, 0]} ref={ringRef}>
              <meshStandardMaterial 
                color={omegaActive ? "#ffffff" : (singularityActive ? "#00f2ff" : "#3b82f6")} 
                emissive={omegaActive ? "#ffd700" : (singularityActive ? "#00f2ff" : "#3b82f6")} 
                emissiveIntensity={2 * progress} 
                transparent 
                opacity={Math.min(0.8, progress + 0.2)} 
              />
          </Torus>
      )}

      <Sphere args={[2.08 + (pressure * 0.05), 64, 64]}>
        <meshPhongMaterial
          color={omegaActive ? "#ffffff" : (singularityActive ? "#00f2ff" : (pressure > 0.4 ? "#3b82f6" : (isStorm ? "#ff4000" : "#ff7b00")))}
          transparent
          opacity={Math.max(0.15, pressure * 0.8 + (isStorm ? 0.2 : 0))}
          side={THREE.BackSide}
        />
      </Sphere>

      {!omegaActive && !sovereignMode && (
          <mesh position={new THREE.Vector3(...getCoordinates(coords[0], coords[1], 2))}>
            <Sphere args={[0.04, 16, 16]}>
                <meshBasicMaterial color={singularityActive ? "#00f2ff" : "#ff7b00"} />
            </Sphere>
          </mesh>
      )}
    </group>
  );
};

export default function MarsView({ 
    isStorm, 
    coords, 
    pressure = 0.006, 
    vegCover = 0, 
    progress = 0, 
    singularityActive = false, 
    omegaActive = false,
    sovereignMode = false,
    isReseting = false
}: { 
    isStorm: boolean, 
    coords: [number, number], 
    pressure?: number, 
    vegCover?: number, 
    progress?: number, 
    singularityActive?: boolean, 
    omegaActive?: boolean,
    sovereignMode?: boolean,
    isReseting?: boolean
}) {
  const [resetOpacity, setResetOpacity] = useState(0);

  useEffect(() => {
     if (isReseting) {
         setResetOpacity(1);
         const timer = setTimeout(() => setResetOpacity(0), 2000);
         return () => clearTimeout(timer);
     }
  }, [isReseting]);

  return (
    <div className="w-full h-full bg-black relative cursor-crosshair">
      <div className="absolute inset-0 z-[100] bg-white pointer-events-none transition-opacity duration-1000" style={{ opacity: resetOpacity }} />
      
      <React.Suspense fallback={<div className="text-white font-mono text-[10px] flex items-center justify-center h-full tracking-[0.4em] uppercase">LINKING NEURAL TOPOLOGY...</div>}>
        <Canvas 
          camera={{ position: [0, 0, 9], fov: 45 }}
          onCreated={({ gl }) => gl.setClearColor('#000000')}
        >
          <Stars radius={100} depth={50} count={omegaActive ? 15000 : 5000} factor={omegaActive ? 15 : 4} saturation={0} fade speed={1} />
          <ambientLight intensity={omegaActive ? 5 : (isStorm ? 0.3 : 0.8)} />
          <pointLight position={[10, 10, 10]} intensity={omegaActive ? 20 : (isStorm ? 4 : 3)} color={omegaActive ? "#ffffff" : (isStorm ? "#ff2200" : "#ffffff")} />
          
          <Float speed={1} rotationIntensity={0.1} floatIntensity={0.1}>
            <MarsGlobe 
                isStorm={isStorm} 
                coords={coords} 
                pressure={pressure} 
                vegCover={vegCover} 
                progress={progress} 
                singularityActive={singularityActive}
                omegaActive={omegaActive}
                sovereignMode={sovereignMode}
            />
          </Float>
          
          <OrbitControls enableZoom={false} enablePan={false} autoRotate={!isStorm && !sovereignMode} autoRotateSpeed={0.5} />
        </Canvas>
      </React.Suspense>
    </div>
  );
}
