"use client";

export default function ConfettiEffect({ active }: { active: boolean }) {
  if (!active) return null;
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: 50 + (Math.random() - 0.5) * 80,
    color: ["#FF6B6B","#FFE66D","#4ECDC4","#45B7D1","#96CEB4","#FF9FF3","#F368E0","#FF6348"][i % 8],
    delay: Math.random() * 0.5,
    size: 6 + Math.random() * 8,
    rotate: Math.random() * 360,
  }));
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 9999, overflow: "hidden" }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: "absolute", left: `${p.x}%`, top: "-5%",
          width: p.size, height: p.size * 0.6, background: p.color,
          borderRadius: 2, transform: `rotate(${p.rotate}deg)`,
          animation: `confettiFall 2s ease-in ${p.delay}s forwards`,
        }} />
      ))}
    </div>
  );
}
