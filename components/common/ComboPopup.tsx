"use client";

export default function ComboPopup({ combo, show }: { combo: number; show: boolean }) {
  if (!show || combo < 2) return null;
  const colors = ["", "", "#FF9F43", "#EE5A24", "#EA2027", "#6F1E51"];
  const color = colors[Math.min(combo, 5)];
  return (
    <div style={{
      position: "fixed", top: "15%", left: "50%", transform: "translateX(-50%)",
      zIndex: 9998, pointerEvents: "none",
      animation: "comboPopIn 0.5s ease-out forwards",
    }}>
      <div style={{
        background: color, color: "#fff", padding: "8px 24px", borderRadius: 20,
        fontSize: combo >= 4 ? 28 : 22, fontWeight: 900, textShadow: "0 2px 4px rgba(0,0,0,0.3)",
        boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
      }}>🔥 {combo}콤보!</div>
    </div>
  );
}
