import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, BufferGeometry, BufferAttribute, Vector3 } from 'three';
import type { DragonElement } from '../../types';
import { ELEMENT_COLORS, GAME_CONFIG } from '../../utils/constants';

interface Particle {
  position: Vector3;
  velocity: Vector3;
  life: number;
  maxLife: number;
}

interface TrailParticlesProps {
  element: DragonElement;
  emitPosition: Vector3;
  isMoving: boolean;
}

const MAX_PARTICLES = 100;

export const TrailParticles = ({ element, emitPosition, isMoving }: TrailParticlesProps) => {
  const pointsRef = useRef<Points>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastEmitTime = useRef(0);
  
  const particleColor = ELEMENT_COLORS[element];
  
  const geometry = useMemo(() => {
    const geo = new BufferGeometry();
    const positions = new Float32Array(MAX_PARTICLES * 3);
    const colors = new Float32Array(MAX_PARTICLES * 3);
    const sizes = new Float32Array(MAX_PARTICLES);
    
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('color', new BufferAttribute(colors, 3));
    geo.setAttribute('size', new BufferAttribute(sizes, 1));
    
    return geo;
  }, []);
  
  const createParticle = (position: Vector3): Particle => {
    const velocity = new Vector3(
      (Math.random() - 0.5) * 0.2,
      Math.random() * 0.3,
      (Math.random() - 0.5) * 0.2
    );
    
    // Element-specific velocity adjustments
    switch (element) {
      case 'Fire':
        velocity.y += 0.3; // Float upward
        break;
      case 'Water':
        velocity.y = -0.2; // Fall downward
        break;
      case 'Air':
        velocity.multiplyScalar(1.5); // Faster, more spread
        break;
      case 'Shadow':
        velocity.multiplyScalar(0.5); // Slower, linger
        break;
    }
    
    return {
      position: position.clone(),
      velocity,
      life: GAME_CONFIG.TRAIL_PARTICLE_LIFETIME,
      maxLife: GAME_CONFIG.TRAIL_PARTICLE_LIFETIME,
    };
  };
  
  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    
    const now = Date.now();
    
    // Emit new particles if moving
    if (isMoving && now - lastEmitTime.current > 100) {
      if (particlesRef.current.length < MAX_PARTICLES) {
        particlesRef.current.push(createParticle(emitPosition));
        lastEmitTime.current = now;
      }
    }
    
    // Update existing particles
    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;
    const sizes = geometry.attributes.size.array as Float32Array;
    
    let activeIndex = 0;
    
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const particle = particlesRef.current[i];
      
      // Update particle life
      particle.life -= delta;
      
      // Remove dead particles
      if (particle.life <= 0) {
        particlesRef.current.splice(i, 1);
        continue;
      }
      
      // Update position
      particle.position.add(particle.velocity.clone().multiplyScalar(delta));
      particle.velocity.y -= 0.5 * delta; // Gravity
      
      // Calculate alpha based on life
      const alpha = particle.life / particle.maxLife;
      
      // Update geometry
      positions[activeIndex * 3] = particle.position.x;
      positions[activeIndex * 3 + 1] = particle.position.y;
      positions[activeIndex * 3 + 2] = particle.position.z;
      
      // Parse hex color
      const r = parseInt(particleColor.slice(1, 3), 16) / 255;
      const g = parseInt(particleColor.slice(3, 5), 16) / 255;
      const b = parseInt(particleColor.slice(5, 7), 16) / 255;
      
      colors[activeIndex * 3] = r;
      colors[activeIndex * 3 + 1] = g;
      colors[activeIndex * 3 + 2] = b;
      
      sizes[activeIndex] = alpha * 0.3;
      
      activeIndex++;
    }
    
    // Clear unused particles
    for (let i = activeIndex; i < MAX_PARTICLES; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      sizes[i] = 0;
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.attributes.size.needsUpdate = true;
  });
  
  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.3}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};
