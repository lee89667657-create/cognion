"use client";

import { useState, useEffect, ReactNode } from "react";
import { playSound } from "@/lib/sounds";
import { getStars } from "@/lib/scoring";
import { C } from "@/lib/colors";
import ConfettiEffect from "./ConfettiEffect";

function StarDisplay({ count, animated = false }: { count: number; animated?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
      {[1, 2, 3].map(i => (
        <span key={i} style={{
          fontSize: 44, filter: i <= count ? "none" : "grayscale(1) opacity(0.3)",
          animation: animated && i <= count ? `starPop 0.4s ease-out ${i * 0.2}s both` : "none",
        }}>⭐</span>
      ))}
    </div>
  );
}

interface ScoreResultProps {
  score: number;
  total?: number;
  correct?: number;
  children?: ReactNode;
  accentColor?: string;
  pastelColor?: string;
}

export default function ScoreResult({ score, total, correct, children, accentColor, pastelColor }: ScoreResultProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const stars = getStars(score);
  const accent = accentColor || (score >= 60 ? C.primary : C.accent);
  const pastel = pastelColor || (score >= 60 ? C.primaryPale : "#FFE8E0");

  useEffect(() => {
    playSound("complete");
    if (score >= 60) setShowConfetti(true);
    const t = setTimeout(() => setShowConfetti(false), 2500);
    return () => clearTimeout(t);
  }, [score]);

  const messages = score >= 90 ? ["🎉 훌륭해요!", "정말 대단해요!"]
    : score >= 70 ? ["👏 잘했어요!", "멋져요!"]
    : score >= 50 ? ["😊 괜찮아요!", "조금만 더!"]
    : ["💪 다시 해봐요!", "할 수 있어요!"];

  return (
    <div style={{
      textAlign: "center", padding: "36px 20px", animation: "fadeInUp 0.5s ease-out",
      background: `linear-gradient(180deg, ${pastel}44, transparent)`,
      borderRadius: 20,
    }}>
      <ConfettiEffect active={showConfetti} />
      <StarDisplay count={stars} animated={true} />
      <div style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: 120, height: 120, borderRadius: "50%", marginTop: 16,
        background: `linear-gradient(135deg, ${pastel}, ${pastel}88)`,
        border: `4px solid ${accent}33`,
        fontSize: 36, fontWeight: 800,
        color: accent, animation: "bounceIn 0.6s ease-out",
        boxShadow: `0 4px 20px ${accent}22`,
      }}>{score}점</div>
      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 16, color: "#1A1A1A", animation: "fadeInUp 0.5s ease-out 0.3s both" }}>{messages[0]}</div>
      <div style={{ fontSize: 18, color: "#3D3D3D", marginTop: 6, fontWeight: 500, animation: "fadeInUp 0.5s ease-out 0.5s both" }}>{messages[1]}</div>
      {total != null && <p style={{ fontSize: 16, color: "#3D3D3D", marginTop: 10, fontWeight: 600 }}>{total}개 중 <strong style={{ color: accent }}>{correct}개</strong> 정답</p>}
      {children}
    </div>
  );
}
