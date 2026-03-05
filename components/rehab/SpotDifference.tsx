"use client";

import { useState, useEffect, useCallback, useRef } from "react";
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

export default function SpotDifference({ difficulty, onComplete, catId = "rehab" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.rehab;
  const isMobile = useIsMobile();
  const config: Record<string, { size: number; diffs: number }> = { easy: { size: 3, diffs: 2 }, medium: { size: 4, diffs: 3 }, hard: { size: 4, diffs: 4 } };
  const { size, diffs } = config[difficulty];
  const total = size * size;
  const [leftGrid, setLeftGrid] = useState<string[]>([]);
  const [rightGrid, setRightGrid] = useState<string[]>([]);
  const [diffIndices, setDiffIndices] = useState<number[]>([]);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [wrongTap, setWrongTap] = useState<{ idx: number; side: string } | null>(null);
  const [done, setDone] = useState(false);
  const [taps, setTaps] = useState(0);
  const [combo, setCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(false);
  const [cellSize, setCellSize] = useState(80);
  const containerRef = useRef<HTMLDivElement>(null);

  // 화면 너비에 맞게 셀 크기 계산
  useEffect(() => {
    const calcSize = () => {
      const w = containerRef.current?.offsetWidth ?? 700;
      const mobile = window.innerWidth < 768;
      if (mobile) {
        // 모바일: 세로 배치, 셀 50px 고정
        setCellSize(50);
      } else {
        const gap = 10;
        const vsWidth = 40;
        const padding = 20;
        const available = w - vsWidth - padding;
        const gridWidth = available / 2;
        const computed = Math.floor((gridWidth - gap * (size - 1)) / size);
        setCellSize(Math.max(70, Math.min(90, computed)));
      }
    };
    calcSize();
    window.addEventListener("resize", calcSize);
    return () => window.removeEventListener("resize", calcSize);
  }, [size]);

  const generate = useCallback(() => {
    const pool = shuffle(EMOJI_SETS[Math.floor(Math.random() * EMOJI_SETS.length)]);
    const base: string[] = [];
    for (let i = 0; i < total; i++) base.push(pool[i % pool.length]);
    const right = [...base];
    const indices = shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, diffs);
    indices.forEach((idx) => {
      let replacement: string;
      do { replacement = pool[Math.floor(Math.random() * pool.length)]; } while (replacement === base[idx]);
      right[idx] = replacement;
    });
    setLeftGrid(base); setRightGrid(right); setDiffIndices(indices);
    setFound(new Set()); setWrongTap(null); setDone(false); setTaps(0); setCombo(0);
  }, [total, diffs]);

  useEffect(() => { generate(); }, [generate]);

  const calcScore = (tapCount: number) => Math.min(100, Math.max(0, Math.round((1 - Math.max(0, tapCount - diffs) / (diffs * 3)) * 100)));

  const handleTap = (idx: number, side: string) => {
    if (done || found.has(idx)) return;
    setTaps(t => t + 1);
    if (diffIndices.includes(idx)) {
      playSound("correct");
      const newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo >= 2) { playSound("combo"); setShowCombo(true); setTimeout(() => setShowCombo(false), 1000); }
      const next = new Set([...found, idx]);
      setFound(next);
      if (next.size === diffs) {
        setDone(true);
        onComplete?.({ score: calcScore(taps + 1) });
      }
    } else {
      playSound("wrong"); setCombo(0);
      setWrongTap({ idx, side }); setTimeout(() => setWrongTap(null), 500);
    }
  };

  const emojiSize = isMobile ? 24 : Math.max(36, Math.round(cellSize * 0.48));
  const gridGap = isMobile ? 4 : 10;

  const renderGrid = (grid: string[], side: string, label: string) => (
    <div style={{ textAlign: "center" }}>
      {isMobile && (
        <div style={{
          fontSize: 13, fontWeight: 700, color: ct.accent,
          marginBottom: 2,
        }}>{label}</div>
      )}
      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${size}, ${cellSize}px)`,
        gap: gridGap,
        flexShrink: 0,
      }}>
        {grid.map((emoji, i) => {
          const isFound = found.has(i);
          const isWrong = wrongTap?.idx === i && wrongTap?.side === side;
          return (
            <div key={i} onClick={() => handleTap(i, side)} style={{
              width: cellSize, height: cellSize, borderRadius: isMobile ? 10 : 16,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: emojiSize, cursor: "pointer", transition: "all 0.2s", position: "relative",
              background: isFound ? ct.cardBg : isWrong ? "#FFE0E0" : "#fff",
              border: `2px solid ${isFound ? ct.accent : isWrong ? C.error : ct.pastel}`,
              boxShadow: isFound ? `0 2px 8px ${ct.pastel}` : "0 1px 4px rgba(0,0,0,0.06)",
              animation: isFound ? "correctPulse 0.4s ease-out" : isWrong ? "shake 0.3s ease-out" : "none",
            }}>{emoji}{isFound && <span style={{ position: "absolute", fontSize: isMobile ? 12 : 16, top: 2, right: 4 }}>✅</span>}</div>
          );
        })}
      </div>
    </div>
  );

  if (done) return <ScoreResult score={calcScore(taps)} accentColor={ct.accent} pastelColor={ct.pastel} />;

  return (
    <div ref={containerRef} style={{ padding: isMobile ? 8 : 20, position: "relative" }}>
      <ComboPopup combo={combo} show={showCombo} />

      {/* 모바일 태블릿 권장 안내 */}
      {isMobile && (
        <div style={{
          textAlign: "center", marginBottom: 4,
          fontSize: 12, color: "#888", fontWeight: 500,
        }}>📱 태블릿에서 더 잘 즐길 수 있어요</div>
      )}

      {/* 상단 안내 */}
      <div style={{ textAlign: "center", marginBottom: isMobile ? 6 : 16 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: isMobile ? 6 : 10,
          background: ct.cardBg, padding: isMobile ? "4px 12px" : "10px 24px", borderRadius: isMobile ? 10 : 16,
        }}>
          <span style={{ fontSize: isMobile ? 14 : 18, color: "#3D3D3D", fontWeight: 600 }}>
            {isMobile ? "다른 그림 찾기" : "다른 그림을 찾아주세요!"}
          </span>
          <span style={{ fontWeight: 800, color: ct.accent, fontSize: isMobile ? 18 : 24 }}>{found.size}/{diffs}</span>
          {combo >= 2 && <span style={{ fontSize: isMobile ? 14 : 18, color: "#FF9F43", fontWeight: 700 }}>🔥{combo}</span>}
        </div>
      </div>

      {/* 그리드 */}
      <div style={{
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        justifyContent: "center",
        alignItems: "center",
        gap: isMobile ? 2 : 12,
      }}>
        {renderGrid(leftGrid, "left", "원본")}
        {isMobile ? (
          <div style={{
            width: "60%", height: 2, background: ct.pastel,
            margin: "2px 0", borderRadius: 1,
          }} />
        ) : (
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: ct.accent, color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 800, flexShrink: 0,
            boxShadow: `0 2px 8px ${ct.accent}44`,
          }}>VS</div>
        )}
        {renderGrid(rightGrid, "right", "비교")}
      </div>
    </div>
  );
}
