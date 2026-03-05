"use client";

import { useState, useEffect, useCallback } from "react";
import { playSound } from "@/lib/sounds";
import { shuffle } from "@/lib/gameData";
import { C, CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number }) => void;
  catId?: string;
}

export default function Maze({ difficulty, onComplete, catId = "rehab" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.rehab;
  const isMobile = useIsMobile();
  const config: Record<string, { size: number }> = { easy: { size: 5 }, medium: { size: 7 }, hard: { size: 9 } };
  const mazeSize = config[difficulty].size;
  const [maze, setMaze] = useState<number[][]>([]);
  const [path, setPath] = useState<number[][]>([]);
  const [done, setDone] = useState(false);
  const [moves, setMoves] = useState(0);

  const generateMaze = useCallback(() => {
    const rows = mazeSize, cols = mazeSize;
    const grid = Array.from({ length: rows }, () => Array(cols).fill(1));
    const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
    function carve(r: number, c: number) {
      visited[r][c] = true; grid[r][c] = 0;
      const dirs = shuffle([[0, 2], [0, -2], [2, 0], [-2, 0]]);
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]) {
          grid[r + dr / 2][c + dc / 2] = 0; carve(nr, nc);
        }
      }
    }
    carve(0, 0);
    grid[rows - 1][cols - 1] = 0;
    if (grid[rows - 2][cols - 1] === 1 && grid[rows - 1][cols - 2] === 1) grid[rows - 2][cols - 1] = 0;
    setMaze(grid); setPath([[0, 0]]); setDone(false); setMoves(0);
  }, [mazeSize]);

  useEffect(() => { generateMaze(); }, [generateMaze]);

  const calcScore = (m: number) => Math.min(100, Math.max(0, Math.round((1 - Math.max(0, m - mazeSize * 2) / (mazeSize * 2)) * 100)));

  const handleCellTap = (r: number, c: number) => {
    if (done || maze[r]?.[c] !== 0) return;
    const [lr, lc] = path[path.length - 1];
    const dist = Math.abs(r - lr) + Math.abs(c - lc);
    if (dist === 1) {
      playSound("tap");
      if (path.length >= 2 && path[path.length - 2][0] === r && path[path.length - 2][1] === c) {
        setPath(prev => prev.slice(0, -1));
      } else {
        const newPath = [...path, [r, c]];
        setPath(newPath); setMoves(m => m + 1);
        if (r === mazeSize - 1 && c === mazeSize - 1) {
          setDone(true); playSound("complete");
          onComplete?.({ score: calcScore(moves + 1) });
        }
      }
    }
  };

  const isOnPath = (r: number, c: number) => path.some(([pr, pc]) => pr === r && pc === c);
  const isHead = (r: number, c: number) => { const last = path[path.length - 1]; return last?.[0] === r && last?.[1] === c; };
  const cellSize = isMobile
    ? (mazeSize <= 5 ? 56 : mazeSize <= 7 ? 42 : 34)
    : (mazeSize <= 5 ? 80 : mazeSize <= 7 ? 60 : 48);

  if (done) return <ScoreResult score={calcScore(moves)} accentColor={ct.accent} pastelColor={ct.pastel} />;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: ct.cardBg, padding: "10px 24px", borderRadius: 16,
        }}>
          <span style={{ fontSize: 18, color: "#3D3D3D", fontWeight: 600 }}>🚀 출발 → 🏁 도착으로 길을 따라가세요!</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${mazeSize}, ${cellSize}px)`, gap: 3, margin: "0 auto", width: "fit-content" }}>
        {maze.map((row, r) => row.map((cell, c) => {
          const isStart = r === 0 && c === 0;
          const isEnd = r === mazeSize - 1 && c === mazeSize - 1;
          const onPath = isOnPath(r, c);
          const head = isHead(r, c);
          return (
            <div key={`${r}-${c}`} onClick={() => handleCellTap(r, c)} style={{
              width: cellSize, height: cellSize, borderRadius: cell === 1 ? 4 : 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: cell === 1 ? C.text : head ? ct.accent : onPath ? ct.cardBg : "#fff",
              border: `1px solid ${cell === 1 ? C.text : ct.pastel}`,
              cursor: cell === 0 ? "pointer" : "default", transition: "all 0.15s",
              fontSize: cellSize <= 48 ? 22 : 28,
            }}>
              {isStart && "🚀"}{isEnd && "🏁"}{head && !isStart && !isEnd && "😊"}
            </div>
          );
        }))}
      </div>
    </div>
  );
}
