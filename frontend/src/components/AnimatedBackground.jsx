import { useMemo } from 'react';

const HeartSVG = ({ size, opacity }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ opacity }}>
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

export default function AnimatedBackground() {
  const hearts = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: `h${i}`,
      left: `${3 + (i * 5) % 94}%`,
      size: Math.random() * 28 + 18,
      duration: Math.random() * 16 + 12,
      delay: Math.random() * 18,
      opacity: Math.random() * 0.25 + 0.08,
      drift: (Math.random() - 0.5) * 140,
    })), []);

  const blobs = useMemo(() =>
    Array.from({ length: 16 }, (_, i) => ({
      id: `b${i}`,
      left: `${(i * 7) % 100}%`,
      top: `${(i * 13 + 5) % 100}%`,
      size: Math.random() * 250 + 100,
      duration: Math.random() * 18 + 14,
      delay: Math.random() * 10,
      opacity: Math.random() * 0.14 + 0.05,
      color: ['#fd267a', '#ff6036', '#e5a83a', '#8b5cf6', '#ff8fab', '#c084fc', '#ff4458', '#21d07c'][i % 8],
      anim: ['animate-float-1', 'animate-float-2', 'animate-float-3', 'animate-float-4'][i % 4],
    })), []);

  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: `p${i}`,
      left: `${(i * 2.5) % 100}%`,
      size: Math.random() * 6 + 3,
      duration: Math.random() * 18 + 10,
      delay: Math.random() * 14,
      opacity: Math.random() * 0.5 + 0.15,
      color: ['#fd267a', '#ff6036', '#e5a83a', '#8b5cf6', '#21d07c', '#ff8fab', '#ff4458', '#c084fc'][i % 8],
    })), []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Rich gradient base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#ffe0ea] via-[#fff0e6] to-[#e8e0ff] dark:from-[#1e1020] dark:via-[#181520] dark:to-[#141020] transition-colors duration-500" />

      {/* Multiple radial gradient layers */}
      <div className="absolute inset-0" style={{
        background: `
          radial-gradient(ellipse 120% 100% at 0% 0%, rgba(253,38,122,0.20) 0%, transparent 55%),
          radial-gradient(ellipse 100% 120% at 100% 100%, rgba(255,96,54,0.18) 0%, transparent 55%),
          radial-gradient(ellipse 80% 80% at 50% 20%, rgba(139,92,246,0.14) 0%, transparent 50%),
          radial-gradient(ellipse 100% 60% at 80% 70%, rgba(229,168,58,0.12) 0%, transparent 50%),
          radial-gradient(ellipse 60% 80% at 20% 80%, rgba(33,208,124,0.10) 0%, transparent 50%)
        `,
      }} />

      {/* HUGE floating gradient orbs */}
      <div className="animate-float-1 absolute -top-[15%] -left-[15%] w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(253,38,122,0.25) 0%, rgba(253,38,122,0.08) 40%, transparent 70%)' }} />
      <div className="animate-float-2 absolute top-[20%] -right-[15%] w-[65vw] h-[65vw] max-w-[850px] max-h-[850px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(255,96,54,0.22) 0%, rgba(255,96,54,0.06) 40%, transparent 70%)' }} />
      <div className="animate-float-3 absolute bottom-[-5%] left-[10%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.20) 0%, rgba(139,92,246,0.06) 40%, transparent 70%)' }} />
      <div className="animate-float-4 absolute top-[55%] left-[40%] w-[55vw] h-[55vw] max-w-[750px] max-h-[750px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(229,168,58,0.18) 0%, rgba(229,168,58,0.05) 40%, transparent 70%)' }} />
      <div className="animate-float-2 absolute top-[10%] left-[30%] w-[50vw] h-[50vw] max-w-[700px] max-h-[700px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(33,208,124,0.12) 0%, transparent 60%)' }} />

      {/* Large colored blobs floating around */}
      {blobs.map((b) => (
        <div key={b.id} className={`absolute rounded-full ${b.anim} blur-2xl`}
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size,
            background: b.color,
            opacity: b.opacity,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
          }} />
      ))}

      {/* Big floating hearts */}
      {hearts.map((h) => (
        <div key={h.id} className="heart-float absolute text-tinder-pink"
          style={{
            left: h.left,
            bottom: '-60px',
            '--drift': `${h.drift}px`,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
          }}>
          <HeartSVG size={h.size} opacity={h.opacity} />
        </div>
      ))}

      {/* Sparkle particles */}
      {particles.map((p) => (
        <div key={p.id} className="particle"
          style={{
            left: p.left,
            bottom: '-10px',
            width: p.size,
            height: p.size,
            background: p.color,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }} />
      ))}

      {/* Dot grid overlay */}
      <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
        style={{
          backgroundImage: `radial-gradient(circle, #fd267a 1.5px, transparent 1.5px)`,
          backgroundSize: '28px 28px',
        }} />

      {/* Diagonal lines for texture */}
      <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.025]"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(253,38,122,0.3) 40px, rgba(253,38,122,0.3) 41px)`,
        }} />
    </div>
  );
}
