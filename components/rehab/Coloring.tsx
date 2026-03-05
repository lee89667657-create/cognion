"use client";

import { useState, useEffect, useRef } from "react";
import { playSound } from "@/lib/sounds";
import { C, CAT_THEMES } from "@/lib/colors";
import { PIXEL_DESIGNS } from "@/lib/pixelDesigns";
import ScoreResult from "@/components/common/ScoreResult";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number; correct: number; total: number }) => void;
  catId?: string;
}

export default function Coloring({ difficulty, onComplete, catId = "rehab" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.rehab;
  const isMobile = useIsMobile();
  const pool = PIXEL_DESIGNS[difficulty] || PIXEL_DESIGNS.easy;

  const [designIdx, setDesignIdx] = useState(0);
  const [painted, setPainted] = useState<number[][]>([]);
  const [selectedColor, setSelectedColor] = useState(1);
  const [done, setDone] = useState(false);
  const [filledCount, setFilledCount] = useState(0);
  const [totalToPaint, setTotalToPaint] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const correctRef = useRef(0);

  const design = pool[designIdx];

  useEffect(() => {
    if (done) onComplete?.({ score: finalScore, correct: correctRef.current, total: totalToPaint });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  useEffect(() => {
    const idx = Math.floor(Math.random() * pool.length);
    setDesignIdx(idx);
    const d = pool[idx];
    const rows = d.grid.length, cols = d.grid[0].length;
    setPainted(Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => (d.grid[r][c] === 0 ? 0 : -1))
    ));
    setSelectedColor(1);
    setDone(false);
    setFilledCount(0);
    let count = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        if (d.grid[r][c] !== 0) count++;
    setTotalToPaint(count);
  }, [difficulty, pool]);

  const handleCellTap = (r: number, c: number) => {
    if (done) return;
    if (design.grid[r][c] === 0) return;
    if (painted[r][c] >= 0) return;

    if (selectedColor === design.grid[r][c]) {
      playSound("correct");
      setPainted(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = selectedColor;
        let filled = 0, correct = 0;
        const rows = design.grid.length, cols = design.grid[0].length;
        for (let i = 0; i < rows; i++)
          for (let j = 0; j < cols; j++)
            if (design.grid[i][j] !== 0 && next[i][j] >= 0) {
              filled++;
              if (next[i][j] === design.grid[i][j]) correct++;
            }
        setFilledCount(filled);
        if (filled === totalToPaint) {
          setDone(true);
          setFinalScore(Math.round((correct / totalToPaint) * 100));
          correctRef.current = correct;
        }
        return next;
      });
    } else {
      playSound("wrong");
    }
  };

  if (!design) return null;

  const rows = design.grid.length;
  const cols = design.grid[0].length;
  const cellSize = isMobile
    ? (rows <= 8 ? 38 : rows <= 10 ? 32 : 26)
    : (rows <= 8 ? 60 : rows <= 10 ? 48 : 40);

  if (done) {
    return (
      <div style={{ padding: 20 }}>
        <div style={{ textAlign: "center", marginBottom: 16, animation: "fadeInUp 0.5s ease-out" }}>
          <div style={{ fontSize: 56 }}>{design.emoji}</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: ct.textDark, marginTop: 8 }}>
            와! {design.name}이(가) 완성됐어요!
          </div>
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gap: 0, margin: "0 auto 20px", width: "fit-content",
          borderRadius: 12, overflow: "hidden",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          animation: "bounceIn 0.6s ease-out",
        }}>
          {design.grid.map((row, r) => row.map((num, c) => (
            <div key={`${r}-${c}`} style={{
              width: cellSize, height: cellSize,
              background: design.colors[num],
            }} />
          )))}
        </div>
        <ScoreResult score={finalScore} accentColor={ct.accent} pastelColor={ct.pastel} />
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      {/* Status */}
      <div style={{ textAlign: "center", marginBottom: 12 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 10,
          background: ct.cardBg, padding: "8px 24px", borderRadius: 16,
        }}>
          <span style={{ fontSize: 18, color: "#1A1A1A", fontWeight: 600 }}>🎨 숫자에 맞는 색을 칠해주세요!</span>
          <span style={{ fontWeight: 800, color: ct.accent, fontSize: 24 }}>{filledCount}/{totalToPaint}</span>
        </div>
      </div>

      {/* Palette (skip 0 = background) */}
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 16, flexWrap: "wrap" }}>
        {design.colors.slice(1).map((color, i) => {
          const colorIdx = i + 1;
          const isSelected = selectedColor === colorIdx;
          return (
            <div key={colorIdx} onClick={() => { setSelectedColor(colorIdx); playSound("tap"); }} style={{
              width: isMobile ? 44 : 60, height: isMobile ? 44 : 60, borderRadius: 14, background: color, cursor: "pointer",
              border: isSelected ? `4px solid ${C.text}` : "4px solid transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, fontWeight: 800, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,0.5)",
              boxShadow: isSelected ? C.shadowHover : C.shadow, transition: "all 0.2s",
              transform: isSelected ? "scale(1.1)" : "scale(1)",
            }}>
              {colorIdx}
            </div>
          );
        })}
      </div>

      {/* Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        gap: 2, margin: "0 auto", width: "fit-content",
        background: ct.pastel, padding: 4, borderRadius: 12,
      }}>
        {design.grid.map((row, r) => row.map((num, c) => {
          const isPainted = painted[r]?.[c] >= 0;
          const isBackground = num === 0;
          const fillColor = isPainted ? design.colors[painted[r][c]] : "#fff";
          const isTarget = !isPainted && !isBackground && num === selectedColor;
          return (
            <div key={`${r}-${c}`} onClick={() => handleCellTap(r, c)} style={{
              width: cellSize, height: cellSize, borderRadius: 6,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: isBackground ? design.colors[0] : fillColor,
              border: isTarget
                ? `2px solid ${ct.accent}`
                : isPainted
                  ? `1px solid ${design.colors[painted[r][c]]}88`
                  : `1px solid ${ct.pastel}`,
              cursor: !isPainted && !isBackground ? "pointer" : "default",
              transition: "background 0.2s",
              fontSize: cellSize <= 40 ? 14 : cellSize <= 48 ? 16 : 20,
              fontWeight: 700,
              color: isBackground || isPainted ? "transparent" : "#666",
              animation: isPainted && !isBackground ? "correctPulse 0.3s ease-out" : "none",
            }}>
              {!isBackground && !isPainted && num}
            </div>
          );
        }))}
      </div>
    </div>
  );
}
