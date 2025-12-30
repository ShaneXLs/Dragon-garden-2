import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import type { Dragon } from '../../types';
import { ELEMENT_COLORS } from '../../utils/constants';

interface DragonModelProps {
  dragon: Dragon;
  position: [number, number, number];
  onMove?: (position: Vector3) => void;
}

export const DragonModel = ({ dragon, position, onMove }: DragonModelProps) => {
  const meshRef = useRef<Mesh>(null);
  const [targetPosition] = useState(new Vector3(...position));
  const [currentPosition] = useState(new Vector3(...position));
  const [isMoving, setIsMoving] = useState(false);
  const [animationTime, setAnimationTime] = useState(0);
  
  const elementColor = ELEMENT_COLORS[dragon.element];
  
  // Idle animation (bobbing)
  useFrame((_, delta) => {
    if (!meshRef.current) return;
    
    setAnimationTime(prev => prev + delta);
    
    // Bob up and down when idle
    if (!isMoving) {
      meshRef.current.position.y = currentPosition.y + Math.sin(animationTime * 2) * 0.1;
    }
    
    // Move towards target position
    if (isMoving) {
      currentPosition.lerp(targetPosition, delta * 2);
      meshRef.current.position.copy(currentPosition);
      
      if (currentPosition.distanceTo(targetPosition) < 0.1) {
        setIsMoving(false);
        onMove?.(currentPosition);
      }
    }
  });
  
  // Random wandering
  useEffect(() => {
    const interval = setInterval(() => {
      const randomX = (Math.random() - 0.5) * 10;
      const randomZ = (Math.random() - 0.5) * 10;
      targetPosition.set(randomX, 0, randomZ);
      setIsMoving(true);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [targetPosition]);
  
  // Scale based on stage
  const getScale = () => {
    switch (dragon.stage) {
      case 'Baby':
        return 0.6;
      case 'Teen':
        return 0.9;
      case 'Adult':
        return 1.2;
      default:
        return 0.5;
    }
  };
  
  const scale = getScale();
  
  return (
    <group ref={meshRef} position={position}>
      {/* Dragon body */}
      <mesh castShadow>
        <sphereGeometry args={[1 * scale, 16, 16]} />
        <meshStandardMaterial color={elementColor} />
      </mesh>
      
      {/* Dragon head */}
      <mesh position={[0.8 * scale, 0.3 * scale, 0]} castShadow>
        <sphereGeometry args={[0.6 * scale, 16, 16]} />
        <meshStandardMaterial color={elementColor} />
      </mesh>
      
      {/* Eyes */}
      <mesh position={[1.2 * scale, 0.4 * scale, 0.2 * scale]}>
        <sphereGeometry args={[0.1 * scale, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh position={[1.2 * scale, 0.4 * scale, -0.2 * scale]}>
        <sphereGeometry args={[0.1 * scale, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      
      {/* Horns (if Teen or Adult) */}
      {dragon.cosmetics.hasHorns && (
        <>
          <mesh position={[0.8 * scale, 0.8 * scale, 0.3 * scale]} castShadow>
            <coneGeometry args={[0.15 * scale, 0.5 * scale, 8]} />
            <meshStandardMaterial color={elementColor} />
          </mesh>
          <mesh position={[0.8 * scale, 0.8 * scale, -0.3 * scale]} castShadow>
            <coneGeometry args={[0.15 * scale, 0.5 * scale, 8]} />
            <meshStandardMaterial color={elementColor} />
          </mesh>
        </>
      )}
      
      {/* Wings (if Adult) */}
      {dragon.cosmetics.hasWings && (
        <>
          <mesh position={[-0.3 * scale, 0.5 * scale, 0.8 * scale]} rotation={[0, 0, Math.PI / 4]} castShadow>
            <boxGeometry args={[0.1 * scale, 1.5 * scale, 1 * scale]} />
            <meshStandardMaterial color={elementColor} opacity={0.7} transparent />
          </mesh>
          <mesh position={[-0.3 * scale, 0.5 * scale, -0.8 * scale]} rotation={[0, 0, -Math.PI / 4]} castShadow>
            <boxGeometry args={[0.1 * scale, 1.5 * scale, 1 * scale]} />
            <meshStandardMaterial color={elementColor} opacity={0.7} transparent />
          </mesh>
        </>
      )}
      
      {/* Tail */}
      <mesh position={[-1 * scale, 0, 0]} rotation={[0, 0, Math.PI / 6]} castShadow>
        <cylinderGeometry args={[0.3 * scale, 0.1 * scale, 1.5 * scale, 8]} />
        <meshStandardMaterial color={elementColor} />
      </mesh>
    </group>
  );
};
