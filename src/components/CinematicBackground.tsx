import { useEffect, useState } from 'react';

interface CinematicBackgroundProps {
  intensity?: 'subtle' | 'normal' | 'intense';
  className?: string;
  children?: React.ReactNode;
}

export function CinematicBackground({
  intensity = 'normal',
  className = '',
  children,
}: CinematicBackgroundProps) {
  const [particles, setParticles] = useState<Array<{
    id: number;
    left: number;
    duration: number;
    delay: number;
    size: number;
    opacity: number;
  }>>([]);

  const intensityConfig = {
    subtle: { count: 15, maxSize: 3, maxDuration: 20 },
    normal: { count: 30, maxSize: 4, maxDuration: 15 },
    intense: { count: 50, maxSize: 6, maxDuration: 12 },
  };

  const config = intensityConfig[intensity];

  useEffect(() => {
    const newParticles = Array.from({ length: config.count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      duration: config.maxDuration * 0.5 + Math.random() * config.maxDuration * 0.5,
      delay: Math.random() * 5,
      size: 1 + Math.random() * config.maxSize,
      opacity: 0.1 + Math.random() * 0.3,
    }));
    setParticles(newParticles);
  }, [config.count, config.maxSize, config.maxDuration]);

  return (
    <div className={`cinematic-bg ${className}`} aria-hidden="true">
      {/* Aurora Layer */}
      <div className="cinematic-bg__layer cinematic-bg__aurora" />

      {/* Gradient Orbs */}
      <div className="cinematic-bg__layer">
        <div className="cinematic-bg__gradient-orb cinematic-bg__orb-1" />
        <div className="cinematic-bg__gradient-orb cinematic-bg__orb-2" />
        <div className="cinematic-bg__gradient-orb cinematic-bg__orb-3" />
      </div>

      {/* Subtle Grid Pattern */}
      <div className="cinematic-bg__layer cinematic-bg__grid" />

      {/* Floating Particles */}
      <div className="cinematic-bg__layer cinematic-bg__particles">
        {particles.map((particle) => {
          const particleX = (Math.random() - 0.5) * 200;
          return (
            <div
              key={particle.id}
              className="cinematic-bg__particle"
              style={{
                left: `${particle.left}%`,
                bottom: '-10px',
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                animationDuration: `${particle.duration}s`,
                animationDelay: `${particle.delay}s`,
                opacity: particle.opacity,
                transform: `translateX(${particleX}px)`,
              }}
            />
          );
        })}
      </div>

      {children}
    </div>
  );
}

export default CinematicBackground;