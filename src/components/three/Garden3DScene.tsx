import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Dragon } from '../../types';
import { DragonModel } from './DragonModel';
import { TrailParticles } from './TrailParticles';
import { useState } from 'react';
import { Vector3 } from 'three';

interface Garden3DSceneProps {
  dragons: Dragon[];
}

export const Garden3DScene = ({ dragons }: Garden3DSceneProps) => {
  const [dragonPositions, setDragonPositions] = useState<Map<string, Vector3>>(new Map());
  
  const handleDragonMove = (dragonId: string, position: Vector3) => {
    setDragonPositions(prev => new Map(prev).set(dragonId, position));
  };
  
  // Show only first 2 dragons for MVP
  const visibleDragons = dragons.slice(0, 2);
  
  return (
    <div style={{ width: '100%', height: '400px' }}>
      <Canvas
        shadows
        camera={{ position: [0, 8, 12], fov: 50 }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        
        {/* Ground */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#7EC850" />
        </mesh>
        
        {/* Dragons */}
        {visibleDragons.map((dragon, index) => {
          const initialPosition: [number, number, number] = [
            index * 3 - 1.5,
            0,
            0
          ];
          const currentPosition = dragonPositions.get(dragon.id) || new Vector3(...initialPosition);
          
          return (
            <group key={dragon.id}>
              <DragonModel
                dragon={dragon}
                position={initialPosition}
                onMove={(pos) => handleDragonMove(dragon.id, pos)}
              />
              <TrailParticles
                element={dragon.element}
                emitPosition={currentPosition}
                isMoving={true}
              />
            </group>
          );
        })}
        
        {/* Controls */}
        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
          minDistance={5}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
};
