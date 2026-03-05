"use client";

import { useState, useEffect } from "react";
import { playSound } from "@/lib/sounds";
import { shuffle, PICTURE_PAIRS } from "@/lib/gameData";
import { C, CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";
import ComboPopup from "@/components/common/ComboPopup";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number }) => void;
  catId?: string;
}

export default function PictureMatch({ difficulty, onComplete, catId = "cognitive" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.cognitive;
  const isMobile = useIsMobile();
  const config: Record<string, { pairs: number }> = { easy: { pairs: 4 }, medium: { pairs: 6 }, hard: { pairs: 8 } };
  const pairCount = config[difficulty].pairs;
  const [cards, setCards] = useState<{ id: string; emoji: string; label: string; uid: string }[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const [combo, setCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(false);

  useEffect(() => {
    const selected = shuffle(PICTURE_PAIRS).slice(0, pairCount);
    setCards(shuffle([...selected.map((p, i) => ({ ...p, uid: `a${i}` })), ...selected.map((p, i) => ({ ...p, uid: `b${i}` }))]));
    setMatched([]); setMoves(0); setDone(false); setFlipped([]); setCombo(0);
  }, [pairCount]);

  useEffect(() => {
    if (flipped.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = flipped;
      if (cards[a].id === cards[b].id) {
        playSound("correct");
        const newCombo = combo + 1;
        setCombo(newCombo);
        if (newCombo >= 2) { playSound("combo"); setShowCombo(true); setTimeout(() => setShowCombo(false), 1000); }
        setTimeout(() => {
          setMatched(prev => {
            const next = [...prev, cards[a].id];
            if (next.length === pairCount) { setDone(true); onComplete?.({ score: Math.max(0, 100 - (moves + 1 - pairCount) * 5) }); }
            return next;
          });
          setFlipped([]);
        }, 500);
      } else {
        playSound("wrong"); setCombo(0);
        setTimeout(() => setFlipped([]), 800);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped]);

  const handleClick = (idx: number) => {
    if (flipped.length >= 2 || flipped.includes(idx) || matched.includes(cards[idx].id)) return;
    playSound("tap"); setFlipped(prev => [...prev, idx]);
  };

  if (done) return <ScoreResult score={Math.max(0, 100 - (moves - pairCount) * 5)} accentColor={ct.accent} pastelColor={ct.pastel} />;

  const cardSize = isMobile ? (pairCount <= 4 ? 70 : 60) : (pairCount <= 4 ? 100 : 90);

  return (
    <div style={{ padding: 20 }}>
      <ComboPopup combo={combo} show={showCombo} />
      <div style={{ display: "flex", justifyContent: "center", gap: 28, marginBottom: 18, fontSize: 20, color: "#3D3D3D" }}>
        <span>시도: <strong>{moves}</strong></span>
        <span>매칭: <strong style={{ color: ct.accent }}>{matched.length}/{pairCount}</strong></span>
        {combo >= 2 && <span style={{ color: "#FF9F43", fontWeight: 700 }}>🔥 {combo}콤보</span>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${isMobile ? 3 : 4}, ${cardSize}px)`, gap: isMobile ? 8 : 12, margin: "0 auto", width: "fit-content" }}>
        {cards.map((card, i) => {
          const show = flipped.includes(i) || matched.includes(card.id);
          return (
            <div key={card.uid} onClick={() => handleClick(i)} style={{
              width: cardSize, height: cardSize, borderRadius: 16,
              cursor: show ? "default" : "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              fontSize: show ? (isMobile ? 28 : 40) : (isMobile ? 22 : 30),
              background: matched.includes(card.id) ? ct.cardBg : show ? "#fff" : ct.accent,
              color: show ? "#1A1A1A" : "#fff",
              border: `2px solid ${matched.includes(card.id) ? ct.pastel : "transparent"}`,
              boxShadow: C.shadow, transition: "all 0.3s",
              opacity: matched.includes(card.id) ? 0.7 : 1,
              animation: matched.includes(card.id) ? "correctPulse 0.4s ease-out" : "none",
            }}>
              {show ? (
                <>
                  <span>{card.emoji}</span>
                  <span style={{ fontSize: 14, marginTop: 4, fontWeight: 600 }}>{card.label}</span>
                </>
              ) : "?"}
            </div>
          );
        })}
      </div>
    </div>
  );
}
