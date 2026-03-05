"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { playSound } from "@/lib/sounds";
import { CAT_THEMES } from "@/lib/colors";
import ScoreResult from "@/components/common/ScoreResult";
import { useIsMobile } from "@/lib/useIsMobile";

interface Props {
  difficulty: string;
  onComplete?: (result: { score: number }) => void;
  catId?: string;
}

interface Entity {
  id: number;
  x: number;
  y: number;
  type: string;
  hp: number;
  speed: number;
  zigzag?: boolean;
  zigDir?: number;
  kind: "enemy" | "fruit" | "bomb" | "golden" | "balloon" | "boss" | "item";
  itemType?: string;
  bossMaxHp?: number;
}

interface Missile {
  id: number;
  x: number;
  y: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  emoji: string;
  tick: number;
}

const FIELD_W = 400;
const FIELD_H = 560;
const SHIP_W = 40;
const MISSILE_SPEED = 8;
const HIT_DIST = 28;

const FRUITS = ["🍎", "🍊", "🍇", "🍓", "🍌"];
const ITEMS = [
  { type: "heart", emoji: "❤️", label: "생명 +1" },
  { type: "triple", emoji: "⚡", label: "3연발!" },
  { type: "shield", emoji: "🛡️", label: "보호막!" },
  { type: "x2", emoji: "⭐", label: "점수 2배!" },
];

export default function Galaga({ difficulty, onComplete, catId = "leisure" }: Props) {
  const ct = CAT_THEMES[catId] || CAT_THEMES.leisure;
  const isMobile = useIsMobile();
  const scale = isMobile ? 0.8 : 1;

  const fireInterval = difficulty === "easy" ? 18 : difficulty === "medium" ? 30 : 42;

  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  // Render state
  const [rShipX, setRShipX] = useState(FIELD_W / 2);
  const [rEntities, setREntities] = useState<Entity[]>([]);
  const [rMissiles, setRMissiles] = useState<Missile[]>([]);
  const [rParticles, setRParticles] = useState<Particle[]>([]);
  const [rScore, setRScore] = useState(0);
  const [rLives, setRLives] = useState(3);
  const [rWave, setRWave] = useState(1);
  const [rCombo, setRCombo] = useState(0);
  const [rAnnounce, setRAnnounce] = useState("");
  const [rBuff, setRBuff] = useState("");
  const [rShield, setRShield] = useState(false);
  const [rBossHp, setRBossHp] = useState<{ cur: number; max: number } | null>(null);
  const [starOffsetY, setStarOffsetY] = useState(0);

  const fieldRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const lastTimeRef = useRef(0);

  // Game state ref (not triggering renders)
  const g = useRef({
    shipX: FIELD_W / 2,
    entities: [] as Entity[],
    missiles: [] as Missile[],
    particles: [] as Particle[],
    score: 0, lives: 3, wave: 1, combo: 0,
    nid: 0, mid: 0, pid: 0,
    spawnTimer: 0, fireTimer: 0,
    gameOver: false,
    triple: 0, shield: false, x2: 0,
    waveEnemies: 0, waveCleared: false,
    announceTimer: 0, buffTimer: 0, buffText: "",
    starY: 0,
  });

  const [stars] = useState(() =>
    Array.from({ length: 50 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
    }))
  );

  const spawnEntity = useCallback((kind: Entity["kind"], type: string, x: number, y: number, hp: number, speed: number, extra?: Partial<Entity>) => {
    const e: Entity = { id: g.current.nid++, x, y, type, hp, speed, kind, ...extra };
    g.current.entities.push(e);
  }, []);

  const addParticles = useCallback((x: number, y: number, count: number, emoji: string) => {
    for (let i = 0; i < count; i++) {
      g.current.particles.push({
        id: g.current.pid++, x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        emoji, tick: 0,
      });
    }
  }, []);

  const spawnWave = useCallback((wave: number) => {
    const s = g.current;
    const speedBase = 0.6 + wave * 0.08;

    // Boss every 5 waves
    if (wave % 5 === 0) {
      const bossHp = 5 + Math.floor(wave / 5) * 2;
      spawnEntity("boss", wave % 10 === 0 ? "🐉" : "👹", FIELD_W / 2, -40, bossHp, speedBase * 0.4, {
        zigzag: true, zigDir: 1, bossMaxHp: bossHp,
      });
      s.waveEnemies = 1;
      return;
    }

    const cols = Math.min(3 + Math.floor(wave / 3), 6);
    const rows = wave >= 8 ? 2 : 1;
    const spacing = FIELD_W / (cols + 1);

    const types: { emoji: string; kind: Entity["kind"]; hp: number }[] = [];
    if (wave <= 2) types.push({ emoji: "🎈", kind: "balloon", hp: 1 });
    else types.push({ emoji: "👾", kind: "enemy", hp: 1 });
    if (wave >= 3) types.push({ emoji: "🛸", kind: "enemy", hp: 1 });
    if (wave >= 6) types.push({ emoji: "🌀", kind: "enemy", hp: 2 });

    let count = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = types[Math.floor(Math.random() * types.length)];
        const zigzag = t.emoji === "🌀";
        spawnEntity(t.kind, t.emoji, spacing * (c + 1), -30 - r * 50, t.hp, speedBase + Math.random() * 0.2, {
          zigzag, zigDir: Math.random() > 0.5 ? 1 : -1,
        });
        count++;
      }
    }

    // Random fruit
    if (Math.random() < 0.4) {
      const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];
      spawnEntity("fruit", fruit, Math.random() * (FIELD_W - 60) + 30, -60, 1, speedBase * 0.6);
    }

    // Random bomb
    if (wave >= 4 && Math.random() < 0.3) {
      spawnEntity("bomb", "💣", Math.random() * (FIELD_W - 60) + 30, -80, 1, speedBase * 0.8);
      count++;
    }

    // Golden star
    if (Math.random() < 0.15) {
      spawnEntity("golden", "🌟", -20, 100 + Math.random() * 200, 1, 0, {
        zigzag: false, speed: 3 + Math.random() * 2,
        zigDir: 1, // moves right
      });
    }

    s.waveEnemies = count;
  }, [spawnEntity]);

  const startGame = useCallback(() => {
    const s = g.current;
    s.shipX = FIELD_W / 2; s.entities = []; s.missiles = []; s.particles = [];
    s.score = 0; s.lives = 3; s.wave = 1; s.combo = 0;
    s.nid = 0; s.mid = 0; s.pid = 0;
    s.spawnTimer = 0; s.fireTimer = 0; s.gameOver = false;
    s.triple = 0; s.shield = false; s.x2 = 0;
    s.waveEnemies = 0; s.waveCleared = false;
    s.announceTimer = 0; s.buffTimer = 0; s.buffText = ""; s.starY = 0;
    setRScore(0); setRLives(3); setRWave(1); setRCombo(0);
    setGameOver(false); setStarted(true);
    setRAnnounce(""); setRBuff(""); setRShield(false); setRBossHp(null);
    spawnWave(1);
    setRAnnounce("WAVE 1 START!");
    s.announceTimer = 60;
    lastTimeRef.current = performance.now();
  }, [spawnWave]);

  // Game loop
  useEffect(() => {
    if (!started || gameOver) return;

    const tick = (time: number) => {
      const dt = Math.min((time - lastTimeRef.current) / 16.67, 3);
      lastTimeRef.current = time;
      const s = g.current;
      if (s.gameOver) return;

      // Timers
      if (s.triple > 0) s.triple -= dt;
      if (s.x2 > 0) s.x2 -= dt;
      if (s.announceTimer > 0) s.announceTimer -= dt;
      if (s.buffTimer > 0) s.buffTimer -= dt;

      // Star scroll
      s.starY = (s.starY + 0.3 * dt) % 100;

      // Auto fire
      s.fireTimer += dt;
      if (s.fireTimer >= fireInterval) {
        s.fireTimer = 0;
        if (s.triple > 0) {
          s.missiles.push({ id: s.mid++, x: s.shipX - 14, y: FIELD_H - 60 });
          s.missiles.push({ id: s.mid++, x: s.shipX, y: FIELD_H - 60 });
          s.missiles.push({ id: s.mid++, x: s.shipX + 14, y: FIELD_H - 60 });
        } else {
          s.missiles.push({ id: s.mid++, x: s.shipX, y: FIELD_H - 60 });
        }
      }

      // Move missiles
      s.missiles = s.missiles.filter(m => { m.y -= MISSILE_SPEED * dt; return m.y > -20; });

      // Move entities
      s.entities.forEach(e => {
        if (e.kind === "golden") {
          e.x += (e.zigDir || 1) * e.speed * dt;
        } else {
          e.y += e.speed * dt;
          if (e.zigzag && e.zigDir) {
            e.x += e.zigDir * (e.kind === "boss" ? 2 : 1.5) * dt;
            if (e.x < 30) e.zigDir = 1;
            if (e.x > FIELD_W - 30) e.zigDir = -1;
          }
        }
      });

      // Remove off-screen golden stars
      s.entities = s.entities.filter(e => !(e.kind === "golden" && e.x > FIELD_W + 30));

      // Collision: missiles vs entities
      const hitM = new Set<number>();
      const deadE = new Set<number>();

      for (const m of s.missiles) {
        for (const e of s.entities) {
          if (hitM.has(m.id) || deadE.has(e.id)) continue;
          if (e.kind === "fruit" || e.kind === "item") continue;
          const dx = Math.abs(m.x - e.x), dy = Math.abs(m.y - e.y);
          const hitR = e.kind === "boss" ? 36 : HIT_DIST;
          if (dx < hitR && dy < hitR) {
            hitM.add(m.id);
            e.hp--;
            if (e.hp <= 0) {
              deadE.add(e.id);
              const pts = e.kind === "boss" ? 100 : e.kind === "bomb" ? 20 : e.kind === "golden" ? 50 : e.kind === "balloon" ? 5 : 10;
              s.score += pts * (s.x2 > 0 ? 2 : 1);
              s.combo++;

              // Particles
              addParticles(e.x, e.y, e.kind === "boss" ? 8 : 4, "💥");

              // Bomb chain explosion
              if (e.kind === "bomb") {
                s.entities.forEach(other => {
                  if (deadE.has(other.id) || other.kind === "fruit" || other.kind === "item") return;
                  const bx = Math.abs(other.x - e.x), by = Math.abs(other.y - e.y);
                  if (bx < 60 && by < 60) {
                    deadE.add(other.id);
                    s.score += 10 * (s.x2 > 0 ? 2 : 1);
                    addParticles(other.x, other.y, 3, "💥");
                  }
                });
                addParticles(e.x, e.y, 6, "🔥");
              }

              // Boss defeat
              if (e.kind === "boss") {
                addParticles(e.x, e.y, 12, "🎆");
                playSound("combo");
              } else {
                playSound("correct");
              }

              // Item drop (20% chance for enemies)
              if ((e.kind === "enemy" || e.kind === "balloon") && Math.random() < 0.2) {
                const item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
                spawnEntity("item", item.emoji, e.x, e.y, 1, 1.2, { itemType: item.type });
              }
            } else {
              playSound("tap");
            }
          }
        }
      }

      s.missiles = s.missiles.filter(m => !hitM.has(m.id));
      s.entities = s.entities.filter(e => !deadE.has(e.id));

      // Ship collision: fruits, items, golden stars touching ship
      const shipY = FIELD_H - 50;
      s.entities = s.entities.filter(e => {
        const dx = Math.abs(e.x - s.shipX), dy = Math.abs(e.y - shipY);
        if (dx < 30 && dy < 30) {
          if (e.kind === "fruit") {
            s.score += 15 * (s.x2 > 0 ? 2 : 1);
            s.combo++;
            addParticles(e.x, e.y, 3, "✨");
            playSound("correct");
            return false;
          }
          if (e.kind === "item") {
            playSound("combo");
            if (e.itemType === "heart") { s.lives = Math.min(5, s.lives + 1); s.buffText = "❤️ 생명 +1"; }
            if (e.itemType === "triple") { s.triple = 300; s.buffText = "⚡ 3연발!"; }
            if (e.itemType === "shield") { s.shield = true; s.buffText = "🛡️ 보호막!"; }
            if (e.itemType === "x2") { s.x2 = 600; s.buffText = "⭐ 점수 2배!"; }
            s.buffTimer = 60;
            addParticles(e.x, e.y, 5, "✨");
            return false;
          }
          if (e.kind === "golden") {
            s.score += 50 * (s.x2 > 0 ? 2 : 1);
            addParticles(e.x, e.y, 5, "⭐");
            playSound("combo");
            return false;
          }
        }
        return true;
      });

      // Enemies reaching bottom
      const escaped = s.entities.filter(e =>
        (e.kind === "enemy" || e.kind === "balloon" || e.kind === "boss") && e.y > FIELD_H - 20
      );
      if (escaped.length > 0) {
        s.entities = s.entities.filter(e => !escaped.includes(e));
        if (s.shield) {
          s.shield = false;
          s.buffText = "🛡️ 보호막 사용!";
          s.buffTimer = 40;
          playSound("tap");
        } else {
          s.lives -= escaped.length;
          s.combo = 0;
          playSound("wrong");
        }
        if (s.lives <= 0) {
          s.lives = 0;
          s.gameOver = true;
          setGameOver(true);
          setRScore(s.score);
          setRLives(0);
          const fs = Math.min(100, Math.round(s.score / 10));
          onComplete?.({ score: fs });
          return;
        }
      }

      // Remove off-screen fruits/items
      s.entities = s.entities.filter(e => !(e.kind === "fruit" && e.y > FIELD_H + 20));
      s.entities = s.entities.filter(e => !(e.kind === "item" && e.y > FIELD_H + 20));

      // Wave progression
      const aliveEnemies = s.entities.filter(e =>
        e.kind === "enemy" || e.kind === "balloon" || e.kind === "boss" || e.kind === "bomb"
      );
      if (aliveEnemies.length === 0 && !s.waveCleared) {
        s.waveCleared = true;
        s.wave++;
        s.announceTimer = 80;
        setRAnnounce(`WAVE ${s.wave} START!`);
        setTimeout(() => {
          if (!g.current.gameOver) {
            g.current.waveCleared = false;
            spawnWave(g.current.wave);
          }
        }, 1300);
      }

      // Tick particles
      s.particles = s.particles.filter(p => {
        p.tick += dt;
        p.x += p.vx * dt * 0.5;
        p.y += p.vy * dt * 0.5;
        return p.tick < 18;
      });

      // Boss HP bar
      const boss = s.entities.find(e => e.kind === "boss");

      // Sync to render
      setRShipX(s.shipX);
      setREntities([...s.entities]);
      setRMissiles([...s.missiles]);
      setRParticles([...s.particles]);
      setRScore(s.score);
      setRLives(s.lives);
      setRWave(s.wave);
      setRCombo(s.combo);
      setRAnnounce(s.announceTimer > 0 ? rAnnounce : "");
      setRBuff(s.buffTimer > 0 ? s.buffText : "");
      setRShield(s.shield);
      setRBossHp(boss ? { cur: boss.hp, max: boss.bossMaxHp || boss.hp } : null);
      setStarOffsetY(s.starY);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, gameOver]);

  const handlePointer = (e: React.PointerEvent | React.TouchEvent) => {
    if (gameOver || !started) return;
    if ("preventDefault" in e) e.preventDefault();
    const rect = fieldRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = "touches" in e ? e.touches[0].clientX : (e as React.PointerEvent).clientX;
    const x = (clientX - rect.left) / scale;
    g.current.shipX = Math.max(SHIP_W / 2, Math.min(FIELD_W - SHIP_W / 2, x));
  };

  const calcFinalScore = () => Math.min(100, Math.round(rScore / 10));

  // Game Over
  if (gameOver && started) {
    return <ScoreResult score={calcFinalScore()} accentColor={ct.accent} pastelColor={ct.pastel}>
      <div style={{ marginTop: 12, display: "flex", justifyContent: "center", gap: 24, fontSize: 18, color: "#888" }}>
        <div>점수: <strong style={{ color: "#FBBF24" }}>{rScore}</strong></div>
        <div>웨이브: <strong style={{ color: ct.accent }}>{rWave}</strong></div>
      </div>
    </ScoreResult>;
  }

  // Start Screen
  if (!started) {
    return (
      <div style={{
        padding: 36, textAlign: "center",
        background: "#1a1a2e", borderRadius: 20, margin: 16,
        minHeight: 300, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontSize: 64, marginBottom: 12 }}>🚀</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 8 }}>갤러그</div>
        <div style={{ fontSize: 16, color: "#8888aa", marginBottom: 6 }}>
          터치하여 우주선을 움직이세요
        </div>
        <div style={{ fontSize: 14, color: "#666688", marginBottom: 24, lineHeight: 1.6 }}>
          미사일 자동 발사 · 아이템을 모아보세요!<br />
          ❤️ 생명 · ⚡ 3연발 · 🛡️ 보호막 · ⭐ 2배점수
        </div>
        <button onClick={startGame} style={{
          padding: "0 40px", minHeight: 64, borderRadius: 16,
          border: "none", background: ct.accent, color: "#fff",
          fontSize: 22, fontWeight: 800, cursor: "pointer",
          boxShadow: `0 4px 16px ${ct.accent}55`,
        }}>게임 시작</button>
      </div>
    );
  }

  // Combo label
  let comboLabel = "";
  if (rCombo >= 15) comboLabel = "AMAZING!! 🔥🔥";
  else if (rCombo >= 10) comboLabel = "GREAT! 🔥";
  else if (rCombo >= 5) comboLabel = "NICE! ✨";
  else if (rCombo >= 3) comboLabel = `COMBO x${rCombo}`;

  return (
    <div style={{ padding: "8px 16px" }}>
      {/* HUD */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 6, padding: "0 4px",
      }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: "#FBBF24" }}>💎 {rScore}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {rShield && <span style={{ fontSize: 16 }}>🛡️</span>}
          {comboLabel && <span style={{ fontSize: 14, fontWeight: 700, color: "#FBBF24", animation: "pulse 0.5s infinite" }}>{comboLabel}</span>}
          <span style={{ fontSize: 14, color: "#888", fontWeight: 600 }}>W{rWave}</span>
        </div>
        <div style={{ fontSize: 18 }}>
          {"❤️".repeat(Math.max(0, rLives))}{"🖤".repeat(Math.max(0, 3 - rLives))}
          {rLives > 3 && <span style={{ fontSize: 12, color: "#EF4444", fontWeight: 700 }}>+{rLives - 3}</span>}
        </div>
      </div>

      {/* Boss HP bar */}
      {rBossHp && (
        <div style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            <span style={{ fontSize: 14, color: "#EF4444", fontWeight: 700 }}>BOSS</span>
            <div style={{ width: 200, height: 10, background: "#333", borderRadius: 5, overflow: "hidden" }}>
              <div style={{
                height: "100%", background: "linear-gradient(90deg, #EF4444, #F97316)",
                width: `${(rBossHp.cur / rBossHp.max) * 100}%`, borderRadius: 5,
                transition: "width 0.2s",
              }} />
            </div>
            <span style={{ fontSize: 12, color: "#888" }}>{rBossHp.cur}/{rBossHp.max}</span>
          </div>
        </div>
      )}

      {/* Game field */}
      <div style={{
        width: FIELD_W * scale, height: FIELD_H * scale,
        margin: "0 auto", overflow: "hidden",
      }}>
      <div
        ref={fieldRef}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onTouchMove={handlePointer}
        onTouchStart={handlePointer}
        style={{
          width: FIELD_W, height: FIELD_H,
          background: "#1a1a2e",
          borderRadius: 16, overflow: "hidden",
          position: "relative",
          touchAction: "none", cursor: "crosshair",
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          transform: `scale(${scale})`, transformOrigin: "top left",
        }}
      >
        {/* Scrolling stars */}
        {stars.map((s, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${s.x}%`,
            top: `${((s.y + starOffsetY) % 100)}%`,
            width: s.size, height: s.size,
            background: "#fff", borderRadius: "50%",
            opacity: 0.5,
          }} />
        ))}

        {/* Entities */}
        {rEntities.map(e => {
          const isBoss = e.kind === "boss";
          const isItem = e.kind === "item";
          const sz = isBoss ? 48 : isItem ? 28 : 30;
          return (
            <div key={e.id} style={{
              position: "absolute",
              left: e.x - sz / 2, top: e.y - sz / 2,
              width: sz, height: sz,
              fontSize: isBoss ? 44 : isItem ? 24 : 26,
              display: "flex", alignItems: "center", justifyContent: "center",
              animation: isItem ? "pulse 0.8s infinite" : "none",
              filter: isItem ? "drop-shadow(0 0 6px rgba(255,255,255,0.6))" : "none",
            }}>{e.type}</div>
          );
        })}

        {/* Missiles */}
        {rMissiles.map(m => (
          <div key={m.id} style={{
            position: "absolute", left: m.x - 5, top: m.y - 8,
            fontSize: 14,
          }}>⚡</div>
        ))}

        {/* Particles */}
        {rParticles.map(p => (
          <div key={p.id} style={{
            position: "absolute", left: p.x - 8, top: p.y - 8,
            fontSize: 16,
            opacity: 1 - p.tick / 18,
            transform: `scale(${1 + p.tick / 12})`,
            pointerEvents: "none",
          }}>{p.emoji}</div>
        ))}

        {/* Ship */}
        <div style={{
          position: "absolute",
          left: rShipX - 20, top: FIELD_H - 52,
          fontSize: 38,
          filter: `drop-shadow(0 0 8px ${ct.accent}88)`,
          transition: "left 0.06s linear",
        }}>🚀</div>

        {/* Shield indicator */}
        {rShield && (
          <div style={{
            position: "absolute",
            left: rShipX - 24, top: FIELD_H - 58,
            width: 48, height: 48, borderRadius: "50%",
            border: "2px solid rgba(99,200,255,0.5)",
            background: "rgba(99,200,255,0.1)",
            pointerEvents: "none",
          }} />
        )}

        {/* Wave announcement */}
        {rAnnounce && (
          <div style={{
            position: "absolute", top: FIELD_H / 2 - 30, left: 0, right: 0,
            textAlign: "center", fontSize: 30, fontWeight: 800,
            color: "#fff", textShadow: "0 0 20px rgba(99,102,241,0.8)",
            animation: "bounceIn 0.4s ease-out",
            pointerEvents: "none",
          }}>{rAnnounce}</div>
        )}

        {/* Buff text */}
        {rBuff && (
          <div style={{
            position: "absolute", top: 60, left: 0, right: 0,
            textAlign: "center", fontSize: 22, fontWeight: 700,
            color: "#FBBF24", textShadow: "0 0 10px rgba(251,191,36,0.5)",
            animation: "fadeInUp 0.3s ease-out",
            pointerEvents: "none",
          }}>{rBuff}</div>
        )}
      </div>
      </div>

      <div style={{ textAlign: "center", marginTop: 6, fontSize: 13, color: "#888" }}>
        화면을 터치하여 우주선을 움직이세요
      </div>
    </div>
  );
}
