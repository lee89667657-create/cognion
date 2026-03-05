"use client";

import { useState, useEffect } from "react";
import { playSound } from "@/lib/sounds";
import { shuffle, SEQUENCE_TASKS } from "@/lib/gameData";
import { C, CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number; correct: number; total: number }) => void;
  catId?: string;
}

export default function Sequence({ difficulty, onComplete, catId = "cognitive" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.cognitive;
  const tasks = SEQUENCE_TASKS[difficulty];
  const [task, setTask] = useState<typeof tasks[0] | null>(null);
  const [userOrder, setUserOrder] = useState<string[]>([]);
  const [remaining, setRemaining] = useState<string[]>([]);
  const [result, setResult] = useState<{ correct: number; total: number; score: number } | null>(null);

  useEffect(() => {
    const t = tasks[Math.floor(Math.random() * tasks.length)];
    setTask(t); setRemaining(shuffle([...t.items])); setUserOrder([]); setResult(null);
  }, [difficulty, tasks]);

  const checkResult = () => {
    if (!task) return;
    let correct = 0;
    userOrder.forEach((item, i) => { if (item === task.correct[i]) correct++; });
    const score = Math.round((correct / task.correct.length) * 100);
    setResult({ correct, total: task.correct.length, score }); onComplete?.({ score, correct, total: task.correct.length });
  };

  if (!task) return null;
  if (result) return <ScoreResult score={result.score} total={result.total} correct={result.correct} accentColor={ct.accent} pastelColor={ct.pastel} />;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: ct.accent }}>📋 {task.title}</div>
      </div>
      {userOrder.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "0 auto 16px", maxWidth: 500 }}>
          {userOrder.map((item, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "14px 20px", minHeight: 52, background: ct.cardBg,
              borderRadius: 12, fontSize: 20, animation: "fadeInUp 0.3s ease-out",
            }}>
              <span style={{ fontWeight: 800, color: ct.accent, fontSize: 22 }}>{i + 1}.</span>
              <span style={{ fontWeight: 700, color: "#1A1A1A" }}>{item}</span>
            </div>
          ))}
          <button onClick={() => { setRemaining(prev => [...prev, userOrder[userOrder.length - 1]]); setUserOrder(prev => prev.slice(0, -1)); playSound("tap"); }}
            style={{
              alignSelf: "center", padding: "12px 24px", minHeight: 48, borderRadius: 10,
              border: `2px solid ${ct.pastel}`, background: "#fff",
              fontSize: 18, fontWeight: 600, cursor: "pointer", marginTop: 4, color: "#3D3D3D",
            }}>↩ 취소</button>
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginBottom: 20 }}>
        {remaining.map((item, i) => (
          <div key={i} onClick={() => { setUserOrder(prev => [...prev, item]); setRemaining(prev => prev.filter((_, j) => j !== i)); playSound("tap"); }}
            style={{
              padding: "16px 24px", minHeight: 56, borderRadius: 14,
              fontSize: 20, fontWeight: 700, color: "#1A1A1A",
              background: "#fff", border: `2px solid ${C.border}`,
              cursor: "pointer", boxShadow: C.shadow, transition: "all 0.2s",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{item}</div>
        ))}
      </div>
      {remaining.length === 0 && (
        <div style={{ textAlign: "center" }}>
          <button onClick={checkResult} style={{
            padding: "0 40px", minHeight: 64, borderRadius: 14,
            border: "none", background: ct.accent, color: "#fff",
            fontSize: 20, fontWeight: 800, cursor: "pointer",
          }}>결과 확인</button>
        </div>
      )}
    </div>
  );
}
