"use client";

import { useState } from "react";
import { playSound } from "@/lib/sounds";
import { getAudioCtx } from "@/lib/sounds";
import { getStars } from "@/lib/scoring";
import { C, CAT_THEMES } from "@/lib/colors";
import { PROGRAM_CATEGORIES } from "@/lib/gameData";
import { useIsMobile } from "@/lib/useIsMobile";
import Header from "@/components/common/Header";
import DifficultyBar from "@/components/common/DifficultyBar";
import SpotDifference from "@/components/rehab/SpotDifference";
import HiddenObject from "@/components/rehab/HiddenObject";
import Coloring from "@/components/rehab/Coloring";
import Match3 from "@/components/rehab/Match3";
import Maze from "@/components/rehab/Maze";
import WordRecall from "@/components/cognitive/WordRecall";
import PictureMatch from "@/components/cognitive/PictureMatch";
import CategorySort from "@/components/cognitive/CategorySort";
import Sequence from "@/components/cognitive/Sequence";
import Omok from "@/components/leisure/Omok";
import Puzzle from "@/components/leisure/Puzzle";
import Galaga from "@/components/leisure/Galaga";

interface HistoryItem {
  program: string;
  difficulty: string;
  score: number;
  stars: number;
  date: string;
  patient: string;
}

type Screen = "landing" | "categories" | "programs" | "program" | "history";

// 강한 대비 텍스트 색상 (연한 색 사용 금지)
const TEXT_DARK = "#1A1A1A";
const TEXT_MID = "#3D3D3D";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState("easy");
  const [gameKey, setGameKey] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [totalStars, setTotalStars] = useState(0);
  const [patientName, setPatientName] = useState("");

  const handleComplete = (result: { score: number }) => {
    const stars = getStars(result.score);
    setTotalStars(prev => prev + stars);
    setHistory(prev => [{ program: selectedProgram!, difficulty, score: result.score, stars, date: new Date().toLocaleString("ko-KR"), patient: patientName || "미입력" }, ...prev]);
  };

  const goToCategories = () => {
    playSound("tap"); getAudioCtx();
    setScreen("categories");
  };

  const goToPrograms = (catId: string) => {
    playSound("tap");
    setSelectedCategory(catId);
    setScreen("programs");
  };

  const startProgram = (progId: string) => {
    if (progId.startsWith("coming")) return;
    playSound("tap");
    setSelectedProgram(progId); setScreen("program"); setGameKey(k => k + 1);
    getAudioCtx();
  };

  const goHome = () => { setScreen("landing"); };

  const renderGame = () => {
    const catId = selectedCategory || "rehab";
    const props = { difficulty, onComplete: handleComplete, catId };
    switch (selectedProgram) {
      case "spotdiff": return <SpotDifference key={gameKey} {...props} />;
      case "hidden": return <HiddenObject key={gameKey} {...props} />;
      case "coloring": return <Coloring key={gameKey} {...props} />;
      case "match3": return <Match3 key={gameKey} {...props} />;
      case "maze": return <Maze key={gameKey} {...props} />;
      case "recall": return <WordRecall key={gameKey} {...props} />;
      case "match": return <PictureMatch key={gameKey} {...props} />;
      case "category": return <CategorySort key={gameKey} {...props} />;
      case "sequence": return <Sequence key={gameKey} {...props} />;
      case "omok": return <Omok key={gameKey} {...props} />;
      case "puzzle": return <Puzzle key={gameKey} {...props} />;
      case "galaga": return <Galaga key={gameKey} {...props} />;
      default: return null;
    }
  };

  const isMobile = useIsMobile();
  const programInfo = PROGRAM_CATEGORIES.flatMap(c => c.programs).find(p => p.id === selectedProgram);
  const catInfo = PROGRAM_CATEGORIES.find(c => c.id === selectedCategory);
  const showHeader = screen !== "landing";

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      {showHeader && (
        <Header
          totalStars={totalStars}
          patientName={patientName}
          setPatientName={setPatientName}
          onHome={goHome}
          onHistory={() => setScreen("history")}
        />
      )}

      {/* ═══ 1단계: 랜딩 화면 ═══ */}
      {screen === "landing" && (
        <div style={{
          animation: "fadeIn 0.5s ease-out",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          height: "100vh", padding: "24px 24px", textAlign: "center",
          overflow: "hidden",
        }}>
          {/* 로고 */}
          <div style={{ animation: "bounceIn 0.6s ease-out" }}>
            <div style={{ fontSize: isMobile ? 64 : 88, marginBottom: 4, filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.1))" }}>🧩</div>
            <div style={{ fontSize: isMobile ? 32 : 44, fontWeight: 900, color: C.primary, letterSpacing: -1 }}>인지온</div>
            <div style={{ fontSize: isMobile ? 16 : 20, fontWeight: 600, color: TEXT_MID, marginTop: 2, letterSpacing: 3 }}>認知ON</div>
          </div>

          {/* 슬로건 */}
          <div style={{ fontSize: isMobile ? 20 : 24, fontWeight: 700, color: TEXT_DARK, marginTop: isMobile ? 20 : 28, animation: "fadeInUp 0.5s ease-out 0.2s both" }}>
            인지를 켜다
          </div>
          <div style={{ fontSize: isMobile ? 15 : 18, color: TEXT_MID, marginTop: 6, animation: "fadeInUp 0.5s ease-out 0.3s both" }}>
            재활병원 인지재활 프로그램
          </div>

          {/* 환자 이름 입력 */}
          <div style={{ marginTop: 36, animation: "fadeInUp 0.5s ease-out 0.4s both", width: "100%", maxWidth: 360 }}>
            <input
              value={patientName}
              onChange={e => setPatientName(e.target.value)}
              placeholder="환자 이름 (선택)"
              style={{
                width: "100%", padding: "18px 24px", borderRadius: 16,
                border: `2px solid ${C.border}`, background: "#fff",
                fontSize: 20, textAlign: "center", outline: "none",
                color: TEXT_DARK, transition: "border-color 0.2s",
              }}
              onFocus={e => e.currentTarget.style.borderColor = C.primary}
              onBlur={e => e.currentTarget.style.borderColor = C.border}
            />
          </div>

          {/* 시작 버튼 */}
          <button
            onClick={goToCategories}
            style={{
              marginTop: 24, width: "50%", maxWidth: 320, minWidth: 200,
              height: 70, borderRadius: 18,
              border: "none", background: `linear-gradient(135deg, ${C.primary}, ${C.primaryLight})`,
              color: "#fff", fontSize: 24, fontWeight: 800, cursor: "pointer",
              boxShadow: "0 6px 24px rgba(45,106,79,0.35)",
              transition: "all 0.2s", animation: "fadeInUp 0.5s ease-out 0.5s both",
            }}
            onMouseDown={e => e.currentTarget.style.transform = "scale(0.96)"}
            onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
            onTouchStart={e => e.currentTarget.style.transform = "scale(0.96)"}
            onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
          >
            시작하기
          </button>

          {/* 하단 통계 */}
          <div style={{ marginTop: 36, animation: "fadeInUp 0.5s ease-out 0.6s both", display: "flex", gap: 28, fontSize: 18, color: TEXT_MID }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 22 }}>⭐</span>
              <span style={{ fontWeight: 800, color: "#D97706" }}>{totalStars}</span>
              <span>개</span>
            </div>
            <div style={{ width: 2, background: C.border }} />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span>완료</span>
              <span style={{ fontWeight: 800, color: C.primary }}>{history.length}</span>
              <span>회</span>
            </div>
          </div>

          {/* 기록 버튼 */}
          {history.length > 0 && (
            <button
              onClick={() => setScreen("history")}
              style={{
                marginTop: 16, padding: "14px 28px", borderRadius: 12,
                border: `2px solid ${C.border}`, background: "#fff",
                fontSize: 16, fontWeight: 600, color: TEXT_MID, cursor: "pointer",
                minHeight: 60, animation: "fadeInUp 0.5s ease-out 0.7s both",
              }}
            >📊 수행 기록 보기</button>
          )}
        </div>
      )}

      {/* ═══ 2단계: 카테고리 선택 ═══ */}
      {screen === "categories" && (() => {
        const catStyles: Record<string, { bg: string; text: string }> = {
          rehab: { bg: "#A8D5BA", text: "#1B4332" },
          cognitive: { bg: "#F5C6AA", text: "#7C2D12" },
          leisure: { bg: "#B8C4E8", text: "#312E81" },
        };
        return (
        <div style={{
          animation: "slideInRight 0.4s ease-out",
          height: showHeader ? "calc(100vh - 56px)" : "100vh",
          display: "flex", flexDirection: "column",
          padding: "20px 16px",
          overflow: "hidden",
        }}>
          <div style={{ textAlign: "center", marginBottom: isMobile ? 10 : 16, flexShrink: 0 }}>
            <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 800, color: TEXT_DARK }}>
              {patientName ? `${patientName}님, 무엇을 할까요?` : "무엇을 할까요?"}
            </div>
            {totalStars > 0 && (
              <div style={{ marginTop: 8, fontSize: 18, color: "#D97706", fontWeight: 700 }}>
                ⭐ 오늘 모은 별 {totalStars}개 · 완료 {history.length}회
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, minHeight: 0 }}>
            {PROGRAM_CATEGORIES.map((cat, idx) => {
              const activeCount = cat.programs.filter(p => !p.id.startsWith("coming")).length;
              const comingCount = cat.programs.filter(p => p.id.startsWith("coming")).length;
              const cs = catStyles[cat.id] || { bg: "#eee", text: "#333" };
              return (
                <div
                  key={cat.id}
                  onClick={() => goToPrograms(cat.id)}
                  style={{
                    flex: 1, background: cs.bg,
                    borderRadius: 24, cursor: "pointer",
                    transition: "transform 0.15s ease",
                    animation: `fadeInUp 0.4s ease-out ${idx * 0.1}s both`,
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                  }}
                  onMouseDown={e => e.currentTarget.style.transform = "scale(0.98)"}
                  onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
                  onTouchStart={e => e.currentTarget.style.transform = "scale(0.98)"}
                  onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
                >
                  <div style={{ fontSize: isMobile ? 40 : 60 }}>{cat.icon}</div>
                  <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 800, color: cs.text, marginTop: isMobile ? 4 : 8 }}>{cat.name}</div>
                  <div style={{ fontSize: isMobile ? 14 : 18, color: cs.text, opacity: 0.7, marginTop: 4, fontWeight: 500 }}>{cat.desc}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <span style={{
                      fontSize: 15, fontWeight: 700, color: cs.text,
                      background: "rgba(255,255,255,0.6)", padding: "4px 14px", borderRadius: 8,
                    }}>{activeCount}개 활성</span>
                    {comingCount > 0 && (
                      <span style={{
                        fontSize: 15, fontWeight: 600, color: cs.text, opacity: 0.5,
                        background: "rgba(255,255,255,0.35)", padding: "4px 14px", borderRadius: 8,
                      }}>{comingCount}개 준비중</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        );
      })()}

      {/* ═══ 3단계: 프로그램 선택 ═══ */}
      {screen === "programs" && catInfo && (() => {
        const progCardStyles: Record<string, { bg: string; accent: string; textDark: string }> = {
          rehab: { bg: "#E8F5E9", accent: "#2D6A4F", textDark: "#1B4332" },
          cognitive: { bg: "#FFF3E0", accent: "#E07A5F", textDark: "#7C2D12" },
          leisure: { bg: "#EDE7F6", accent: "#6366F1", textDark: "#312E81" },
        };
        const pcs = progCardStyles[catInfo.id] || { bg: "#F5F5F5", accent: "#666", textDark: "#333" };
        return (
        <div style={{
          animation: "slideInRight 0.4s ease-out",
          padding: "0 20px 20px",
        }}>
          {/* 상단 색상 띠 */}
          <div style={{ height: 4, background: pcs.accent, marginLeft: -20, marginRight: -20, marginBottom: 0 }} />

          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            padding: "20px 0 20px",
          }}>
            <button
              onClick={() => { playSound("tap"); setScreen("categories"); }}
              style={{
                minWidth: 50, minHeight: 50, padding: "0 16px", borderRadius: 14,
                border: `2px solid ${pcs.accent}`, background: "#fff",
                cursor: "pointer", flexShrink: 0,
                display: "flex", alignItems: "center", gap: 6,
                fontSize: 18, fontWeight: 700, color: pcs.accent,
              }}
            ><span style={{ fontSize: 24 }}>←</span> 돌아가기</button>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: pcs.bg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 30, flexShrink: 0,
            }}>{catInfo.icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: pcs.accent }}>{catInfo.name}</div>
              <div style={{ fontSize: 16, color: TEXT_MID, fontWeight: 500 }}>{catInfo.desc}</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)", gap: isMobile ? 12 : 16 }}>
            {catInfo.programs.map((prog, idx) => {
              const isComing = prog.id.startsWith("coming");
              return (
                <div
                  key={prog.id}
                  onClick={() => startProgram(prog.id)}
                  style={{
                    height: isMobile ? 120 : 160, background: isComing ? "#F5F5F5" : pcs.bg,
                    borderRadius: 20, padding: "20px 16px",
                    cursor: isComing ? "default" : "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    borderLeft: isComing ? "none" : `4px solid ${pcs.accent}`,
                    transition: "all 0.2s",
                    textAlign: "center",
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    animation: `scaleIn 0.3s ease-out ${idx * 0.06}s both`,
                  }}
                  onMouseEnter={e => { if (!isComing) { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; } }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; }}
                  onTouchStart={e => { if (!isComing) { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; } }}
                  onTouchEnd={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; }}
                >
                  <div style={{ fontSize: isMobile ? 36 : 50, marginBottom: isMobile ? 4 : 8 }}>{prog.icon}</div>
                  <div style={{ fontSize: isMobile ? 17 : 20, fontWeight: 700, color: isComing ? "#BDBDBD" : pcs.textDark }}>{prog.name}</div>
                  <div style={{ fontSize: 14, color: isComing ? "#BDBDBD" : TEXT_MID, marginTop: 4, lineHeight: 1.4 }}>{prog.desc}</div>
                  {isComing && (
                    <div style={{
                      marginTop: 6, fontSize: 13, fontWeight: 600,
                      color: "#9E9E9E", background: "#EEEEEE",
                      padding: "3px 12px", borderRadius: 6,
                    }}>준비 중</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        );
      })()}

      {/* ═══ 게임 실행 화면 ═══ */}
      {screen === "program" && programInfo && (() => {
        const ct = CAT_THEMES[catInfo?.id || "rehab"] || CAT_THEMES.rehab;
        return (
        <div style={{ animation: "fadeIn 0.3s ease-out" }}>
          {/* 카테고리 색상 상단 바 */}
          <div style={{ height: 4, background: ct.accent }} />

          <div style={{ padding: isMobile ? "12px 10px" : "16px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 8 : 12, marginBottom: isMobile ? 10 : 16, flexWrap: "wrap" }}>
              <button
                onClick={() => { playSound("tap"); setScreen("programs"); }}
                style={{
                  minWidth: isMobile ? 44 : 50, minHeight: isMobile ? 44 : 50, padding: isMobile ? "0 10px" : "0 16px", borderRadius: 14,
                  border: `2px solid ${ct.accent}`, background: "#fff",
                  cursor: "pointer", flexShrink: 0,
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: isMobile ? 15 : 18, fontWeight: 700, color: ct.accent,
                }}
              ><span style={{ fontSize: isMobile ? 20 : 24 }}>←</span>{!isMobile && " 돌아가기"}</button>
              <span style={{ fontSize: isMobile ? 24 : 30 }}>{programInfo.icon}</span>
              <span style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, color: ct.textDark }}>{programInfo.name}</span>
              {catInfo && !isMobile && <span style={{ fontSize: 14, padding: "5px 14px", borderRadius: 8, background: ct.cardBg, color: ct.accent, fontWeight: 700 }}>{catInfo.name}</span>}
            </div>
            <DifficultyBar difficulty={difficulty} setDifficulty={setDifficulty} resetGame={() => setGameKey(k => k + 1)}
              accentColor={ct.accent}
              levels={selectedProgram === "omok" ? { easy: "9×9", medium: "13×13", hard: "15×15" } : selectedProgram === "match3" ? { easy: "90초", medium: "75초", hard: "60초" } : undefined} />
            <div style={{
              background: "#fff", borderRadius: isMobile ? 14 : 20, overflowX: "auto",
              border: `2px solid ${ct.pastel}`,
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              touchAction: "none", WebkitTouchCallout: "none",
            }}>{renderGame()}</div>
            <div style={{ textAlign: "center", marginTop: 16 }}>
              <button onClick={() => setGameKey(k => k + 1)} style={{
                padding: "0 32px", minHeight: 56, borderRadius: 16,
                border: "none", background: ct.accent,
                color: "#fff", fontSize: 18, fontWeight: 700, cursor: "pointer",
                boxShadow: `0 4px 12px ${ct.accent}33`,
                transition: "transform 0.15s",
              }}
              onMouseDown={e => e.currentTarget.style.transform = "scale(0.97)"}
              onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
              onTouchStart={e => e.currentTarget.style.transform = "scale(0.97)"}
              onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
              >🔄 다시 하기</button>
            </div>
          </div>
        </div>
        );
      })()}

      {/* ═══ 수행 기록 ═══ */}
      {screen === "history" && (
        <div style={{ animation: "fadeIn 0.3s ease-out", padding: "20px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={goHome} style={{
              minWidth: 50, minHeight: 50, padding: "0 16px", borderRadius: 14,
              border: `2px solid ${C.primary}`, background: "#fff",
              cursor: "pointer", flexShrink: 0,
              display: "flex", alignItems: "center", gap: 6,
              fontSize: 18, fontWeight: 700, color: C.primary,
            }}><span style={{ fontSize: 24 }}>←</span> 돌아가기</button>
            <span style={{ fontSize: 24, fontWeight: 800, color: TEXT_DARK }}>📊 수행 기록</span>
          </div>
          {history.length === 0 ? (
            <div style={{ textAlign: "center", padding: 60, color: TEXT_MID }}>
              <span style={{ fontSize: 56 }}>📝</span>
              <p style={{ marginTop: 16, fontSize: 20, fontWeight: 600 }}>아직 기록이 없습니다</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {history.map((h, i) => {
                const prog = PROGRAM_CATEGORIES.flatMap(c => c.programs).find(p => p.id === h.program);
                return (
                  <div key={i} style={{
                    background: "#fff", borderRadius: 16, padding: "18px 22px",
                    boxShadow: C.shadow, display: "flex", alignItems: "center", gap: 16,
                    animation: `fadeInUp 0.3s ease-out ${i * 0.05}s both`,
                  }}>
                    <span style={{ fontSize: 30 }}>{prog?.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: TEXT_DARK }}>{prog?.name} <span style={{ color: "#D97706" }}>{"⭐".repeat(h.stars)}</span></div>
                      <div style={{ fontSize: 16, color: TEXT_MID, marginTop: 3 }}>{h.patient} · {h.date}</div>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: h.score >= 80 ? C.success : h.score >= 50 ? "#C45A3C" : "#666" }}>{h.score}점</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
