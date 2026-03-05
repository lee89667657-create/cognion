"use client";

import { useState, useEffect, useCallback } from "react";
import { playSound } from "@/lib/sounds";
import { CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number }) => void;
  catId?: string;
}

const EMOJI_THEMES = [
  ["🍎", "🍊", "🍋", "🍇", "🍓", "🍑", "🍒", "🥝", "🍌", "🍈", "🫐", "🥭", "🍍", "🥥", "🍐", "🍅"],
  ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔"],
  ["🌸", "🌺", "🌻", "🌹", "🌷", "🪻", "💐", "🌼", "🏵️", "🌾", "🍀", "🌿", "🌵", "🎋", "🎍", "🍃"],
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Puzzle({ difficulty, onComplete, catId = "leisure" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.leisure;
  const isMobile = useIsMobile();
  const config: Record<string, { size: number; cellSize: number; mobileCellSize: number }> = {
    easy: { size: 2, cellSize: 130, mobileCellSize: 50 },
    medium: { size: 3, cellSize: 100, mobileCellSize: 50 },
    hard: { size: 4, cellSize: 80, mobileCellSize: 50 },
  };
  const { size, cellSize: tabletCellSize, mobileCellSize } = config[difficulty];
  const cellSize = isMobile ? mobileCellSize : tabletCellSize;
  const total = size * size;

  const [solution, setSolution] = useState<string[]>([]);
  const [board, setBoard] = useState<(string | null)[]>([]);
  const [tray, setTray] = useState<(string | null)[]>([]);
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [placed, setPlaced] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [justPlaced, setJustPlaced] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const generate = useCallback(() => {
    const theme = EMOJI_THEMES[Math.floor(Math.random() * EMOJI_THEMES.length)];
    const picked = theme.slice(0, total);
    setSolution(picked);
    setBoard(Array(total).fill(null));
    setTray(shuffle([...picked]));
    setSelectedPiece(null);
    setPlaced(0);
    setMistakes(0);
    setDone(false);
    setWrongSlot(null);
    setJustPlaced(null);
  }, [total]);

  useEffect(() => { generate(); }, [generate]);

  const handlePieceTap = (idx: number) => {
    if (done || tray[idx] === null) return;
    playSound("tap");
    setSelectedPiece(selectedPiece === idx ? null : idx);
    setWrongSlot(null);
  };

  const handleSlotTap = (slotIdx: number) => {
    if (done || selectedPiece === null || board[slotIdx] !== null) return;

    const piece = tray[selectedPiece];
    if (piece === solution[slotIdx]) {
      playSound("correct");
      const newBoard = [...board];
      newBoard[slotIdx] = piece;
      setBoard(newBoard);
      const newTray = [...tray];
      newTray[selectedPiece] = null;
      setTray(newTray);
      setSelectedPiece(null);
      setJustPlaced(slotIdx);
      setTimeout(() => setJustPlaced(null), 500);
      const newPlaced = placed + 1;
      setPlaced(newPlaced);

      if (newPlaced === total) {
        playSound("complete");
        setDone(true);
        const score = Math.max(0, 100 - mistakes * 10);
        onComplete?.({ score });
      }
    } else {
      playSound("wrong");
      setMistakes(m => m + 1);
      setWrongSlot(slotIdx);
      setTimeout(() => setWrongSlot(null), 500);
    }
  };

  const calcScore = () => Math.max(0, 100 - mistakes * 10);

  if (done) {
    return <ScoreResult score={calcScore()} accentColor={ct.accent} pastelColor={ct.pastel} />;
  }

  const emojiSize = isMobile ? 24 : Math.round(cellSize * 0.6);
  const gap = isMobile ? 4 : 6;
  const gridPad = isMobile ? 4 : 8;
  const borderRadius = isMobile ? 8 : 14;

  return (
    <div style={{ padding: isMobile ? 8 : 16 }}>
      {/* 모바일 태블릿 권장 안내 */}
      {isMobile && (
        <div style={{
          textAlign: "center", marginBottom: 4,
          fontSize: 12, color: "#888", fontWeight: 500,
        }}>📱 태블릿에서 더 잘 즐길 수 있어요</div>
      )}

      {/* Status bar + Instruction 한 줄로 */}
      <div style={{ textAlign: "center", marginBottom: isMobile ? 6 : 14 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: isMobile ? 8 : 16, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: isMobile ? 4 : 8,
            background: "#E8F5E9", padding: isMobile ? "4px 10px" : "8px 20px", borderRadius: isMobile ? 8 : 12,
          }}>
            <span style={{ fontSize: isMobile ? 13 : 16, color: "#3D3D3D", fontWeight: 600 }}>완성</span>
            <span style={{ fontSize: isMobile ? 16 : 24, fontWeight: 800, color: "#2D6A4F" }}>{placed}/{total}</span>
          </div>
          {mistakes > 0 && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: isMobile ? 4 : 8,
              background: "#FFE8E0", padding: isMobile ? "4px 10px" : "8px 20px", borderRadius: isMobile ? 8 : 12,
            }}>
              <span style={{ fontSize: isMobile ? 13 : 16, color: "#3D3D3D", fontWeight: 600 }}>실수</span>
              <span style={{ fontSize: isMobile ? 16 : 24, fontWeight: 800, color: "#E07A5F" }}>{mistakes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Instruction - 모바일에서 짧게 */}
      {!isMobile && (
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div style={{
            display: "inline-block", background: ct.cardBg,
            padding: "8px 20px", borderRadius: 12,
            fontSize: 16, fontWeight: 600, color: ct.textDark,
          }}>
            {selectedPiece !== null
              ? "👈 왼쪽 퍼즐 판에서 알맞은 자리를 터치하세요!"
              : "👉 오른쪽에서 조각을 골라주세요!"}
          </div>
        </div>
      )}

      {/* Layout */}
      <div style={{
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        justifyContent: "center",
        alignItems: isMobile ? "center" : "flex-start",
        gap: isMobile ? 6 : 20,
      }}>
        {/* Puzzle Board */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            display: "inline-block", background: ct.accent,
            padding: isMobile ? "2px 10px" : "4px 16px", borderRadius: isMobile ? 6 : 10, marginBottom: isMobile ? 4 : 8,
            fontSize: isMobile ? 12 : 15, fontWeight: 700, color: "#fff",
          }}>{isMobile && selectedPiece !== null ? "⬇️ 자리를 터치!" : "퍼즐 판"}</div>
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${size}, ${cellSize}px)`,
            gap,
            background: ct.pastel,
            padding: gridPad,
            borderRadius: isMobile ? 10 : 16,
          }}>
            {board.map((cell, i) => {
              const isFilled = cell !== null;
              const isWrong = wrongSlot === i;
              const isJust = justPlaced === i;
              return (
                <div
                  key={i}
                  onClick={() => handleSlotTap(i)}
                  style={{
                    width: cellSize, height: cellSize, borderRadius,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: emojiSize,
                    background: "#fff",
                    border: isFilled
                      ? `3px solid #2D6A4F`
                      : isWrong
                        ? `3px solid #E07A5F`
                        : selectedPiece !== null
                          ? `3px dashed ${ct.accent}`
                          : `2px dashed #9999CC`,
                    cursor: !isFilled && selectedPiece !== null ? "pointer" : "default",
                    transition: "all 0.2s",
                    boxShadow: isFilled ? "0 2px 8px rgba(45,106,79,0.15)" : "none",
                    animation: isJust
                      ? "correctPulse 0.4s ease-out"
                      : isWrong
                        ? "shake 0.3s ease-out"
                        : "none",
                  }}
                >
                  {isFilled ? cell : (
                    <span style={{ opacity: 0.4 }}>{solution[i]}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Piece Tray */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            display: "inline-block", background: ct.cardBg,
            padding: isMobile ? "2px 10px" : "4px 16px", borderRadius: isMobile ? 6 : 10, marginBottom: isMobile ? 4 : 8,
            fontSize: isMobile ? 12 : 15, fontWeight: 700, color: ct.textDark,
          }}>{isMobile && selectedPiece === null ? "⬇️ 조각을 골라요!" : "조각 선택"}</div>
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${size}, ${cellSize}px)`,
            gap,
            background: ct.pastel + "66",
            padding: gridPad,
            borderRadius: isMobile ? 10 : 16,
          }}>
            {tray.map((piece, i) => {
              const isEmpty = piece === null;
              const isSelected = selectedPiece === i;
              return (
                <div
                  key={i}
                  onClick={() => handlePieceTap(i)}
                  style={{
                    width: cellSize, height: cellSize, borderRadius,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: emojiSize,
                    background: isEmpty
                      ? ct.cardBg
                      : isSelected
                        ? ct.cardBg
                        : "#fff",
                    border: isEmpty
                      ? `2px dashed ${ct.pastel}`
                      : `3px solid ${isSelected ? ct.accent : ct.pastel}`,
                    cursor: isEmpty ? "default" : "pointer",
                    transition: "all 0.15s",
                    transform: isSelected ? "scale(1.05)" : "scale(1)",
                    boxShadow: isSelected
                      ? `0 4px 16px ${ct.accent}33`
                      : isEmpty
                        ? "none"
                        : "0 1px 4px rgba(0,0,0,0.06)",
                    opacity: isEmpty ? 0.3 : 1,
                  }}
                >
                  {!isEmpty && piece}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
