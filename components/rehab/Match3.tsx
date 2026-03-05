"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { playSound } from "@/lib/sounds";
import { shuffle, MATCH3_THEMES } from "@/lib/gameData";
import { C, CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";
import ComboPopup from "@/components/common/ComboPopup";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number; rawScore: number; maxCombo: number }) => void;
  catId?: string;
}

export default function Match3({ difficulty, onComplete, catId = "rehab" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.rehab;
  const isMobile = useIsMobile();
  const config: Record<string, { cols: number; rows: number; types: number; time: number }> = {
    easy: { cols: 5, rows: 6, types: 4, time: 90 },
    medium: { cols: 6, rows: 7, types: 5, time: 75 },
    hard: { cols: 6, rows: 8, types: 6, time: 60 },
  };
  const { cols, rows, types, time: totalTime } = config[difficulty];
  const [theme, setTheme] = useState<string[]>([]);
  const [grid, setGrid] = useState<string[][]>([]);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(false);
  const [timer, setTimer] = useState(totalTime);
  const [gameOver, setGameOver] = useState(false);
  const [popping, setPopping] = useState<Set<string>>(new Set());
  const [swapping, setSwapping] = useState<{ r1: number; c1: number; r2: number; c2: number } | null>(null);
  const processingRef = useRef(false);
  const maxComboRef = useRef(0);

  const initGrid = useCallback(() => {
    const t = MATCH3_THEMES[Math.floor(Math.random() * MATCH3_THEMES.length)];
    setTheme(t);
    const g: string[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: string[] = [];
      for (let c = 0; c < cols; c++) {
        let emoji: string;
        do {
          emoji = t[Math.floor(Math.random() * types)];
        } while (
          (c >= 2 && row[c - 1] === emoji && row[c - 2] === emoji) ||
          (r >= 2 && g[r - 1]?.[c] === emoji && g[r - 2]?.[c] === emoji)
        );
        row.push(emoji);
      }
      g.push(row);
    }
    setGrid(g);
    setSelected(null); setScore(0); setCombo(0); setMaxCombo(0); setGameOver(false);
    setTimer(totalTime); setPopping(new Set()); processingRef.current = false;
    maxComboRef.current = 0;
  }, [cols, rows, types, totalTime]);

  useEffect(() => { initGrid(); }, [initGrid]);

  useEffect(() => {
    if (gameOver || timer <= 0) return;
    const id = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { setGameOver(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [gameOver, timer]);

  useEffect(() => {
    if (gameOver && score > 0) {
      const s = Math.min(100, Math.round(score / (difficulty === "easy" ? 15 : difficulty === "medium" ? 25 : 35)));
      onComplete?.({ score: s, rawScore: score, maxCombo: maxComboRef.current });
    }
  }, [gameOver, score, difficulty, onComplete]);

  const findMatches = (g: string[][]) => {
    const matched = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 2; c++) {
        if (g[r][c] && g[r][c] === g[r][c + 1] && g[r][c] === g[r][c + 2]) {
          let end = c + 2;
          while (end + 1 < cols && g[r][end + 1] === g[r][c]) end++;
          for (let k = c; k <= end; k++) matched.add(`${r},${k}`);
        }
      }
    }
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 2; r++) {
        if (g[r][c] && g[r][c] === g[r + 1][c] && g[r][c] === g[r + 2][c]) {
          let end = r + 2;
          while (end + 1 < rows && g[end + 1]?.[c] === g[r][c]) end++;
          for (let k = r; k <= end; k++) matched.add(`${k},${c}`);
        }
      }
    }
    return matched;
  };

  const processBoard = useCallback((g: string[][], currentCombo = 0) => {
    const matches = findMatches(g);
    if (matches.size === 0) {
      processingRef.current = false;
      setCombo(0);
      return;
    }
    const newCombo = currentCombo + 1;
    if (newCombo > maxComboRef.current) { maxComboRef.current = newCombo; setMaxCombo(newCombo); }
    setCombo(newCombo);
    const points = matches.size * 10 * newCombo;
    setScore(prev => prev + points);
    if (newCombo >= 2) { playSound("combo"); setShowCombo(true); setTimeout(() => setShowCombo(false), 800); }
    else { playSound("correct"); }
    setPopping(matches);
    setTimeout(() => {
      const newGrid = g.map(row => [...row]);
      matches.forEach(key => { const [r, c] = key.split(",").map(Number); newGrid[r][c] = ""; });
      for (let c = 0; c < cols; c++) {
        let writePos = rows - 1;
        for (let r = rows - 1; r >= 0; r--) {
          if (newGrid[r][c] !== "") {
            if (writePos !== r) { newGrid[writePos][c] = newGrid[r][c]; newGrid[r][c] = ""; }
            writePos--;
          }
        }
        for (let r = writePos; r >= 0; r--) { newGrid[r][c] = theme[Math.floor(Math.random() * types)]; }
      }
      setGrid(newGrid); setPopping(new Set());
      setTimeout(() => processBoard(newGrid, newCombo), 250);
    }, 350);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cols, rows, theme, types]);

  const handleCellTap = (r: number, c: number) => {
    if (processingRef.current || gameOver) return;
    if (selected) {
      const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
      if (dist !== 1) { playSound("tap"); setSelected({ r, c }); return; }
      playSound("tap");
      const newGrid = grid.map(row => [...row]);
      [newGrid[selected.r][selected.c], newGrid[r][c]] = [newGrid[r][c], newGrid[selected.r][selected.c]];
      const matches = findMatches(newGrid);
      if (matches.size > 0) {
        processingRef.current = true;
        setGrid(newGrid); setSelected(null);
        setTimeout(() => processBoard(newGrid, 0), 200);
      } else {
        playSound("wrong");
        setSwapping({ r1: selected.r, c1: selected.c, r2: r, c2: c });
        setTimeout(() => setSwapping(null), 300);
        setSelected(null);
      }
    } else {
      playSound("tap"); setSelected({ r, c });
    }
  };

  const cellSize = isMobile ? (cols <= 5 ? 54 : 46) : (cols <= 5 ? 76 : 66);
  const emojiSize = isMobile ? (cols <= 5 ? 30 : 26) : (cols <= 5 ? 40 : 36);
  const timerPercent = (timer / totalTime) * 100;
  const timerColor = timer > totalTime * 0.3 ? C.primary : timer > totalTime * 0.15 ? "#F59E0B" : C.error;

  if (gameOver) {
    const finalScore = Math.min(100, Math.round(score / (difficulty === "easy" ? 15 : difficulty === "medium" ? 25 : 35)));
    return (
      <div style={{ padding: 20 }}>
        <ScoreResult score={finalScore} accentColor={ct.accent} pastelColor={ct.pastel}>
          <div style={{ marginTop: 12, display: "flex", justifyContent: "center", gap: 24, fontSize: 18, color: "#3D3D3D" }}>
            <div>총 점수: <strong style={{ color: ct.accent }}>{score}</strong></div>
            <div>최대 콤보: <strong style={{ color: "#FF9F43" }}>🔥 {maxComboRef.current}</strong></div>
          </div>
        </ScoreResult>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <ComboPopup combo={combo} show={showCombo} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: ct.accent }}>💎 {score}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {combo >= 2 && <span style={{ fontSize: 18, fontWeight: 700, color: "#FF9F43", animation: "pulse 0.5s infinite" }}>🔥 {combo}콤보</span>}
          <div style={{ fontSize: 22, fontWeight: 700, color: timerColor, animation: timer <= 10 ? "pulse 0.5s infinite" : "none" }}>⏱️ {timer}초</div>
        </div>
      </div>
      <div style={{ height: 8, background: C.border, borderRadius: 4, marginBottom: 14, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${timerPercent}%`, background: timerColor, borderRadius: 4, transition: "all 1s linear" }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`, gap: 8, margin: "0 auto", width: "fit-content" }}>
        {grid.map((row, r) => row.map((emoji, c) => {
          const key = `${r},${c}`;
          const isSelected = selected?.r === r && selected?.c === c;
          const isPop = popping.has(key);
          const isSwapFail = swapping && ((swapping.r1 === r && swapping.c1 === c) || (swapping.r2 === r && swapping.c2 === c));
          return (
            <div key={key} onClick={() => handleCellTap(r, c)} style={{
              width: cellSize, height: cellSize, borderRadius: 14,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: emojiSize, cursor: "pointer",
              background: isSelected ? C.warmLight : isPop ? "#FFE8E0" : "#fff",
              border: `2px solid ${isSelected ? ct.accent : isPop ? ct.accent : ct.pastel}`,
              boxShadow: isSelected ? C.shadowHover : C.shadow,
              transition: "all 0.15s",
              transform: isSelected ? "scale(1.1)" : isPop ? "scale(0)" : "scale(1)",
              animation: isSwapFail ? "shake 0.3s ease-out" : "none",
              opacity: isPop ? 0.5 : 1,
            }}>{emoji}</div>
          );
        }))}
      </div>
      <div style={{ textAlign: "center", marginTop: 12 }}>
        <span style={{ display: "inline-block", background: ct.cardBg, padding: "8px 20px", borderRadius: 12, fontSize: 16, color: "#3D3D3D", fontWeight: 600 }}>
          같은 그림을 2개 터치해서 맞바꾸세요!
        </span>
      </div>
    </div>
  );
}
