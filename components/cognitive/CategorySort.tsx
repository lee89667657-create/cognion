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

interface SortItem {
  item: string;
  category: string;
}

export default function CategorySort({ difficulty, onComplete, catId = "cognitive" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.cognitive;
  const config: Record<string, { catCount: number; itemPerCat: number }> = { easy: { catCount: 2, itemPerCat: 3 }, medium: { catCount: 3, itemPerCat: 3 }, hard: { catCount: 3, itemPerCat: 4 } };
  const { catCount, itemPerCat } = config[difficulty];
  const [categories, setCategories] = useState<{ key: string; name: string; emoji: string; items: string[] }[]>([]);
  const [items, setItems] = useState<SortItem[]>([]);
  const [bins, setBins] = useState<Record<string, SortItem[]>>({});
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number; score: number } | null>(null);

  useEffect(() => {
    const catKeys = shuffle(Object.keys(CATEGORIES)).slice(0, catCount);
    const cats = catKeys.map(k => ({ key: k, ...CATEGORIES[k] }));
    setCategories(cats);
    setItems(shuffle(cats.flatMap(c => shuffle(c.items).slice(0, itemPerCat).map(item => ({ item, category: c.key })))));
    const b: Record<string, SortItem[]> = {}; catKeys.forEach(k => b[k] = []); setBins(b); setResult(null); setSelectedItem(null);
  }, [catCount, itemPerCat]);

  const handleClickAssign = (catKey: string) => {
    if (selectedItem === null) return;
    const item = items[selectedItem];
    const isCorrect = item.category === catKey;
    if (isCorrect) playSound("correct"); else playSound("tap");
    setBins(prev => ({ ...prev, [catKey]: [...prev[catKey], item] }));
    setItems(prev => prev.filter((_, i) => i !== selectedItem)); setSelectedItem(null);
  };

  const checkResult = () => {
    let correct = 0, total = 0;
    Object.entries(bins).forEach(([catKey, binItems]) => { binItems.forEach(item => { total++; if (item.category === catKey) correct++; }); });
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    setResult({ correct, total, score }); onComplete?.({ score, correct, total });
  };

  if (result) return <ScoreResult score={result.score} total={result.total} correct={result.correct} accentColor={ct.accent} pastelColor={ct.pastel} />;

  return (
    <div style={{ padding: 20 }}>
      <p style={{ textAlign: "center", fontSize: 22, color: "#1A1A1A", fontWeight: 700, marginBottom: 16 }}>
        단어를 알맞은 분류에 넣어주세요
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginBottom: 24, minHeight: 56 }}>
        {items.map((item, i) => (
          <div key={i} onClick={() => { setSelectedItem(selectedItem === i ? null : i); playSound("tap"); }}
            style={{
              padding: "16px 22px", minHeight: 56, borderRadius: 14,
              fontSize: 20, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: selectedItem === i ? ct.cardBg : "#fff",
              border: `2px solid ${selectedItem === i ? ct.accent : ct.pastel}`,
              cursor: "pointer", transition: "all 0.2s",
              transform: selectedItem === i ? "scale(1.05)" : "scale(1)",
              color: "#1A1A1A",
            }}>{item.item}</div>
        ))}
        {items.length === 0 && <span style={{ color: "#3D3D3D", fontSize: 18, fontWeight: 600 }}>모두 분류 완료! 🎉</span>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(catCount, 3)}, 1fr)`, gap: 12 }}>
        {categories.map(cat => (
          <div key={cat.key} onClick={() => handleClickAssign(cat.key)}
            style={{
              background: "#fff", borderRadius: 16,
              border: `3px dashed ${selectedItem !== null ? ct.accent : ct.pastel}`,
              padding: 18, minHeight: 140,
              cursor: selectedItem !== null ? "pointer" : "default",
              transition: "all 0.2s",
            }}>
            <div style={{ textAlign: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 32 }}>{cat.emoji}</span>
              <div style={{ fontSize: 20, fontWeight: 800, color: ct.accent, marginTop: 4 }}>{cat.name}</div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
              {bins[cat.key]?.map((item, j) => (
                <span key={j} onClick={(e) => { e.stopPropagation(); setBins(prev => ({ ...prev, [cat.key]: prev[cat.key].filter((_, k) => k !== j) })); setItems(prev => [...prev, item]); }}
                  style={{
                    padding: "8px 14px", borderRadius: 8, fontSize: 16, fontWeight: 600,
                    background: item.category === cat.key ? ct.cardBg : "#FFE8E0",
                    border: `1px solid ${C.border}`, cursor: "pointer", color: "#1A1A1A",
                  }}>{item.item} ×</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <div style={{ textAlign: "center", marginTop: 20 }}>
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
