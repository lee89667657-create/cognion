"use client";

import { useState, useCallback } from "react";
import { playSound } from "@/lib/sounds";
import { C, CAT_THEMES } from "@/lib/colors";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  catId?: string;
}

type Cell = "B" | "W" | null;

export default function Omok({ difficulty, catId = "leisure" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.leisure;
  const isMobile = useIsMobile();
  const size = difficulty === "easy" ? 9 : difficulty === "medium" ? 13 : 15;
  const [board, setBoard] = useState<Cell[][]>(() => Array.from({ length: size }, () => Array(size).fill(null)));
  const [isBlack, setIsBlack] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [lastMove, setLastMove] = useState<number[] | null>(null);
  const [mode, setMode] = useState<"ai" | "2p" | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const checkWin = (b: Cell[][], r: number, c: number) => {
    const p = b[r][c]; const dirs = [[0,1],[1,0],[1,1],[1,-1]];
    for (const [dr, dc] of dirs) {
      let count = 1;
      for (let d = 1; d < 5; d++) { const nr = r + dr * d, nc = c + dc * d; if (nr >= 0 && nr < size && nc >= 0 && nc < size && b[nr][nc] === p) count++; else break; }
      for (let d = 1; d < 5; d++) { const nr = r - dr * d, nc = c - dc * d; if (nr >= 0 && nr < size && nc >= 0 && nc < size && b[nr][nc] === p) count++; else break; }
      if (count >= 5) return true;
    }
    return false;
  };

  const scorePosition = (b: Cell[][], r: number, c: number, player: Cell) => {
    const dirs = [[0,1],[1,0],[1,1],[1,-1]];
    let totalScore = 0;
    for (const [dr, dc] of dirs) {
      let count = 1, openEnds = 0, blocked = 0;
      for (let d = 1; d < 5; d++) {
        const nr = r + dr * d, nc = c + dc * d;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) { blocked++; break; }
        if (b[nr][nc] === player) count++;
        else if (b[nr][nc] === null) { openEnds++; break; }
        else { blocked++; break; }
      }
      for (let d = 1; d < 5; d++) {
        const nr = r - dr * d, nc = c - dc * d;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) { blocked++; break; }
        if (b[nr][nc] === player) count++;
        else if (b[nr][nc] === null) { openEnds++; break; }
        else { blocked++; break; }
      }
      if (count >= 5) totalScore += 100000;
      else if (count === 4 && openEnds === 2) totalScore += 10000;
      else if (count === 4 && openEnds === 1) totalScore += 5000;
      else if (count === 3 && openEnds === 2) totalScore += 2000;
      else if (count === 3 && openEnds === 1) totalScore += 500;
      else if (count === 2 && openEnds === 2) totalScore += 200;
      else if (count === 2 && openEnds === 1) totalScore += 50;
    }
    const center = Math.floor(size / 2);
    const distFromCenter = Math.abs(r - center) + Math.abs(c - center);
    totalScore += Math.max(0, (size - distFromCenter)) * 2;
    return totalScore;
  };

  const getAiMove = (b: Cell[][]) => {
    const candidates: { r: number; c: number; score: number }[] = [];
    if (!b.flat().some(v => v === "W")) {
      const center = Math.floor(size / 2);
      for (let d = 0; d <= 2; d++) {
        for (let dr = -d; dr <= d; dr++) {
          for (let dc = -d; dc <= d; dc++) {
            const nr = center + dr, nc = center + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && b[nr][nc] === null) return { r: nr, c: nc };
          }
        }
      }
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (b[r][c] !== null) continue;
        let hasNeighbor = false;
        for (let dr = -2; dr <= 2 && !hasNeighbor; dr++) {
          for (let dc = -2; dc <= 2 && !hasNeighbor; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && b[nr][nc] !== null) hasNeighbor = true;
          }
        }
        if (!hasNeighbor && b.flat().some(v => v !== null)) continue;
        const testB = b.map(row => [...row]);
        testB[r][c] = "W";
        const attackScore = scorePosition(testB, r, c, "W");
        testB[r][c] = "B";
        const defenseScore = scorePosition(testB, r, c, "B");
        candidates.push({ r, c, score: attackScore + defenseScore * 1.1 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0] || null;
  };

  const placeStone = useCallback((r: number, c: number, currentBoard: Cell[][], currentIsBlack: boolean) => {
    const next = currentBoard.map(row => [...row]);
    next[r][c] = currentIsBlack ? "B" : "W";
    setBoard(next); setLastMove([r, c]);
    playSound("tap");
    if (checkWin(next, r, c)) {
      playSound("complete");
      setWinner(currentIsBlack ? "흑(나)" : "백(AI)");
      return { board: next, won: true };
    }
    setIsBlack(!currentIsBlack);
    return { board: next, won: false };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  const handlePlace = (r: number, c: number) => {
    if (board[r][c] || winner || aiThinking) return;
    if (mode === "ai" && !isBlack) return;
    const result = placeStone(r, c, board, isBlack);
    if (result.won) return;
    if (mode === "ai") {
      setAiThinking(true);
      setTimeout(() => {
        const aiMove = getAiMove(result.board);
        if (aiMove) placeStone(aiMove.r, aiMove.c, result.board, false);
        setAiThinking(false);
      }, 400 + Math.random() * 300);
    }
  };

  const reset = () => {
    setBoard(Array.from({ length: size }, () => Array(size).fill(null)));
    setIsBlack(true); setWinner(null); setLastMove(null); setAiThinking(false);
  };

  const cellSize = isMobile
    ? (size <= 9 ? 34 : size <= 13 ? 24 : 20)
    : (size <= 9 ? 56 : size <= 13 ? 42 : 36);

  if (mode === null) {
    return (
      <div style={{ padding: 36, textAlign: "center" }}>
        <div style={{ fontSize: 56, marginBottom: 20 }}>⚫⚪</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#1A1A1A", marginBottom: 28 }}>오목 모드를 선택하세요</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 340, margin: "0 auto" }}>
          <button onClick={() => { setMode("ai"); playSound("tap"); }} style={{
            minHeight: 70, borderRadius: 16, border: "none", cursor: "pointer",
            background: ct.accent, color: "#fff", fontSize: 22, fontWeight: 800, boxShadow: C.shadow,
          }}>🤖 AI와 대전</button>
          <button onClick={() => { setMode("2p"); playSound("tap"); }} style={{
            minHeight: 70, borderRadius: 16, border: `2px solid ${ct.accent}`, cursor: "pointer",
            background: "#fff", color: ct.accent, fontSize: 22, fontWeight: 800, boxShadow: C.shadow,
          }}>👥 2인 대전</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ textAlign: "center", marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
        {winner ? (
          <span style={{ fontSize: 24, fontWeight: 800, color: ct.accent, animation: "bounceIn 0.5s ease-out" }}>🎉 {winner} 승리!</span>
        ) : aiThinking ? (
          <span style={{ fontSize: 20, color: ct.accent, fontWeight: 700, animation: "pulse 0.8s infinite" }}>🤖 AI가 생각 중...</span>
        ) : (
          <span style={{ fontSize: 20, color: "#1A1A1A", fontWeight: 700 }}>
            {mode === "ai" ? (isBlack ? "⚫ 내 차례 (흑)" : "⚪ AI 차례 (백)") : (isBlack ? "⚫ 흑돌 차례" : "⚪ 백돌 차례")}
          </span>
        )}
        <button onClick={reset} style={{ padding: "10px 18px", minHeight: 44, borderRadius: 10, border: `2px solid ${C.border}`, background: "#fff", fontSize: 16, fontWeight: 600, cursor: "pointer", color: "#3D3D3D" }}>새 게임</button>
        <button onClick={() => { setMode(null); reset(); }} style={{ padding: "10px 18px", minHeight: 44, borderRadius: 10, border: `2px solid ${C.border}`, background: "#fff", fontSize: 16, fontWeight: 600, cursor: "pointer", color: "#3D3D3D" }}>모드 변경</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${size}, ${cellSize}px)`, gap: 1, margin: "0 auto", width: "fit-content", background: "#DEB887", padding: 4, borderRadius: 8 }}>
        {board.map((row, r) => row.map((cell, c) => (
          <div key={`${r}-${c}`} onClick={() => handlePlace(r, c)} style={{
            width: cellSize, height: cellSize, background: "#DEB887", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: cell || winner || aiThinking ? "default" : "pointer",
            borderRight: c < size - 1 ? "1px solid #B8860B" : "none",
            borderBottom: r < size - 1 ? "1px solid #B8860B" : "none",
          }}>
            {cell && <div style={{
              width: cellSize * 0.75, height: cellSize * 0.75, borderRadius: "50%",
              background: cell === "B" ? "radial-gradient(circle at 35% 35%, #555, #000)" : "radial-gradient(circle at 35% 35%, #fff, #ccc)",
              boxShadow: "1px 1px 3px rgba(0,0,0,0.3)",
              border: lastMove?.[0] === r && lastMove?.[1] === c ? `2px solid ${ct.accent}` : "none",
              animation: lastMove?.[0] === r && lastMove?.[1] === c ? "correctPulse 0.3s ease-out" : "none",
            }} />}
          </div>
        )))}
      </div>
      <div style={{ textAlign: "center", marginTop: 8, fontSize: 12, color: C.textLight }}>
        {mode === "ai" ? "🤖 AI와 대전 중" : "👥 2인 대전 중"}
      </div>
    </div>
  );
}
