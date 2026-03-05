"use client";

import { playSound } from "@/lib/sounds";
import { C } from "@/lib/colors";
import { useIsMobile } from "@/lib/useIsMobile";

interface DifficultyBarProps {
  difficulty: string;
  setDifficulty: (d: string) => void;
  resetGame?: () => void;
  levels?: Record<string, string>;
  accentColor?: string;
}

export default function DifficultyBar({ difficulty, setDifficulty, resetGame, levels, accentColor }: DifficultyBarProps) {
  const labels = levels || { easy: "쉬움", medium: "보통", hard: "어려움" };
  const color = accentColor || C.primary;
  const isMobile = useIsMobile();
  return (
    <div style={{ display: "flex", gap: isMobile ? 4 : 8, justifyContent: "center", marginBottom: isMobile ? 8 : 16, background: "#fff", padding: isMobile ? 4 : 8, borderRadius: isMobile ? 10 : 14 }}>
      {Object.entries(labels).map(([key, label]) => (
        <button key={key} onClick={() => { setDifficulty(key); resetGame?.(); playSound("tap"); }}
          style={{
            flex: 1, minHeight: isMobile ? 36 : 52, borderRadius: isMobile ? 8 : 10, border: "none",
            fontSize: isMobile ? 14 : 18, fontWeight: 700, cursor: "pointer",
            background: difficulty === key ? color : "transparent",
            color: difficulty === key ? "#fff" : "#555", transition: "all 0.2s",
          }}>{label}</button>
      ))}
    </div>
  );
}
