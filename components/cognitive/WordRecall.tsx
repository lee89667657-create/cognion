"use client";

import { useState, useEffect } from "react";
import { playSound } from "@/lib/sounds";
import { shuffle, CATEGORIES } from "@/lib/gameData";
import { C, CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number; correct: number; total: number }) => void;
  catId?: string;
}

export default function WordRecall({ difficulty, onComplete, catId = "cognitive" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.cognitive;
  const config: Record<string, { count: number; time: number; distractor: number }> = {
    easy: { count: 4, time: 15, distractor: 4 },
    medium: { count: 6, time: 20, distractor: 6 },
    hard: { count: 8, time: 25, distractor: 8 },
  };
  const { count, time, distractor } = config[difficulty];
  const [phase, setPhase] = useState<"memorize" | "recall" | "result">("memorize");
  const [words, setWords] = useState<string[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [timer, setTimer] = useState(time);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<{ correct: string[]; wrong: string[]; score: number; total: number } | null>(null);

  useEffect(() => {
    const allWords = Object.values(CATEGORIES).flatMap(c => c.items);
    const shuffled = shuffle(allWords);
    setWords(shuffled.slice(0, count));
    setChoices(shuffle([...shuffled.slice(0, count), ...shuffled.slice(count, count + distractor)]));
  }, [count, distractor]);

  useEffect(() => {
    if (phase !== "memorize" || timer <= 0) return;
    const id = setInterval(() => setTimer(t => { if (t <= 1) { setPhase("recall"); return 0; } return t - 1; }), 1000);
    return () => clearInterval(id);
  }, [phase, timer]);

  const toggleWord = (w: string) => {
    playSound("tap");
    setSelected(prev => { const n = new Set(prev); if (n.has(w)) n.delete(w); else n.add(w); return n; });
  };

  const checkResult = () => {
    const correct = [...selected].filter(w => words.includes(w));
    const wrong = [...selected].filter(w => !words.includes(w));
    const score = Math.max(0, Math.round(((correct.length - wrong.length) / words.length) * 100));
    setResult({ correct, wrong, score, total: words.length }); setPhase("result");
    onComplete?.({ score, correct: correct.length, total: words.length });
  };

  return (
    <div style={{ padding: 24 }}>
      {phase === "memorize" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: ct.cardBg, padding: "14px 28px", borderRadius: 16, marginBottom: 24 }}>
            <span style={{ fontSize: 24 }}>⏱️</span>
            <span style={{ fontWeight: 800, color: timer <= 5 ? C.error : "#1A1A1A", fontSize: 26, animation: timer <= 5 ? "pulse 0.5s infinite" : "none" }}>{timer}초</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", margin: "0 auto" }}>
            {words.map((w, i) => (
              <div key={i} style={{
                background: ct.cardBg, padding: "16px 28px", borderRadius: 14,
                fontSize: 22, fontWeight: 700, color: ct.accent,
                animation: `fadeInUp 0.4s ease ${i * 0.1}s both`,
              }}>{w}</div>
            ))}
          </div>
          <button onClick={() => { setPhase("recall"); setTimer(0); playSound("tap"); }} style={{
            marginTop: 28, padding: "0 36px", minHeight: 64, borderRadius: 14,
            border: "none", background: ct.accent, color: "#fff",
            fontSize: 20, fontWeight: 700, cursor: "pointer",
          }}>준비됐어요!</button>
        </div>
      )}
      {phase === "recall" && (
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 22, fontWeight: 700, color: ct.accent, marginBottom: 20 }}>
            아까 본 단어를 골라주세요 ({selected.size}/{count})
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", margin: "0 auto 24px" }}>
            {choices.map((w, i) => {
              const sel = selected.has(w);
              return (
                <div key={i} onClick={() => toggleWord(w)} style={{
                  padding: "16px 24px", minHeight: 60, borderRadius: 14,
                  fontSize: 20, fontWeight: 700, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: sel ? ct.accent : "#fff", color: sel ? "#fff" : "#1A1A1A",
                  border: `2px solid ${sel ? ct.accent : ct.pastel}`,
                  transition: "all 0.2s", transform: sel ? "scale(1.05)" : "scale(1)",
                }}>{w}</div>
              );
            })}
          </div>
          <button onClick={checkResult} style={{
            padding: "0 40px", minHeight: 64, borderRadius: 14,
            border: "none", background: ct.accent, color: "#fff",
            fontSize: 20, fontWeight: 800, cursor: "pointer",
          }}>결과 확인</button>
        </div>
      )}
      {phase === "result" && result && <ScoreResult score={result.score} total={result.total} correct={result.correct.length} accentColor={ct.accent} pastelColor={ct.pastel} />}
    </div>
  );
}
