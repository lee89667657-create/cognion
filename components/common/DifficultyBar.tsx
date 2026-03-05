"use client";

import { playSound } from "@/lib/sounds";
import { C } from "@/lib/colors";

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
  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16, background: "#fff", padding: 8, borderRadius: 14 }}>
      {Object.entries(labels).map(([key, label]) => (
        <button key={key} onClick={() => { setDifficulty(key); resetGame?.(); playSound("tap"); }}
          style={{
            flex: 1, minHeight: 52, borderRadius: 10, border: "none",
            fontSize: 18, fontWeight: 700, cursor: "pointer",
            background: difficulty === key ? color : "transparent",
            color: difficulty === key ? "#fff" : "#555", transition: "all 0.2s",
          }}>{label}</button>
      ))}
    </div>
  );
}
