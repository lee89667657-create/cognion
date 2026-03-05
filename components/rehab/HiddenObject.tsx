"use client";

import { useState, useEffect } from "react";
import { playSound } from "@/lib/sounds";
import { shuffle, EMOJI_SETS } from "@/lib/gameData";
import { C, CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";
import ComboPopup from "@/components/common/ComboPopup";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number }) => void;
  catId?: string;
}

export default function HiddenObject({ difficulty, onComplete, catId = "rehab" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.rehab;
  const isMobile = useIsMobile();
  const config: Record<string, { gridSize: number; targets: number }> = { easy: { gridSize: 4, targets: 3 }, medium: { gridSize: 5, targets: 4 }, hard: { gridSize: 6, targets: 5 } };
  const { gridSize, targets } = config[difficulty];
  const [grid, setGrid] = useState<string[]>([]);
  const [targetEmoji, setTargetEmoji] = useState("");
  const [targetIndices, setTargetIndices] = useState<number[]>([]);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [wrongTap, setWrongTap] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(false);

  useEffect(() => {
    const emojiSet = shuffle(EMOJI_SETS[Math.floor(Math.random() * EMOJI_SETS.length)]);
    const target = emojiSet[0];
    const distractors = emojiSet.slice(1, 8);
    const total = gridSize * gridSize;
    const indices = shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, targets);
    const g = Array.from({ length: total }, () => distractors[Math.floor(Math.random() * distractors.length)]);
    indices.forEach(i => { g[i] = target; });
    setGrid(g); setTargetEmoji(target); setTargetIndices(indices);
    setFound(new Set()); setMistakes(0); setDone(false); setCombo(0);
  }, [gridSize, targets]);

  const handleTap = (idx: number) => {
    if (done || found.has(idx)) return;
    if (targetIndices.includes(idx)) {
      playSound("correct");
      const newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo >= 2) { playSound("combo"); setShowCombo(true); setTimeout(() => setShowCombo(false), 1000); }
      const next = new Set([...found, idx]);
      setFound(next);
      if (next.size === targets) {
        setDone(true);
        onComplete?.({ score: Math.max(0, 100 - mistakes * 15) });
      }
    } else {
      playSound("wrong"); setCombo(0);
      setMistakes(m => m + 1);
      setWrongTap(idx); setTimeout(() => setWrongTap(null), 400);
    }
  };

  if (done) return <ScoreResult score={Math.max(0, 100 - mistakes * 15)} accentColor={ct.accent} pastelColor={ct.pastel} />;

  const cellSize = isMobile
    ? (gridSize <= 4 ? 64 : gridSize <= 5 ? 56 : 48)
    : (gridSize <= 4 ? 90 : gridSize <= 5 ? 80 : 72);
  const emojiSize = isMobile
    ? (gridSize <= 4 ? 32 : gridSize <= 5 ? 28 : 24)
    : (gridSize <= 4 ? 44 : gridSize <= 5 ? 40 : 36);

  return (
    <div style={{ padding: 20 }}>
      <ComboPopup combo={combo} show={showCombo} />
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: ct.cardBg, padding: "12px 24px", borderRadius: 16 }}>
          <span style={{ fontSize: 40 }}>{targetEmoji}</span>
          <span style={{ fontSize: 18, color: "#1A1A1A", fontWeight: 600 }}>을(를) 찾으세요!</span>
          <span style={{ fontWeight: 800, color: ct.accent, fontSize: 24 }}>{found.size}/{targets}</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`, gap: 10, margin: "0 auto", width: "fit-content" }}>
        {grid.map((emoji, i) => {
          const isFound = found.has(i);
          const isWrong = wrongTap === i;
          return (
            <div key={i} onClick={() => handleTap(i)} style={{
              width: cellSize, height: cellSize, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: emojiSize, cursor: "pointer",
              background: isFound ? ct.cardBg : isWrong ? "#FFE0E0" : "#fff",
              border: `2px solid ${isFound ? ct.accent : isWrong ? C.error : ct.pastel}`,
              transition: "all 0.2s", opacity: isFound ? 0.6 : 1, position: "relative",
              boxShadow: isFound ? `0 2px 8px ${ct.pastel}` : "0 1px 4px rgba(0,0,0,0.06)",
              animation: isFound ? "correctPulse 0.4s ease-out" : isWrong ? "shake 0.3s ease-out" : "none",
            }}>{emoji}{isFound && <span style={{ fontSize: 14, position: "absolute" }}>✅</span>}</div>
          );
        })}
      </div>
    </div>
  );
}
