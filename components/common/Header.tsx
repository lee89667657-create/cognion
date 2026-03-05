"use client";

import { useState } from "react";
import { C } from "@/lib/colors";

interface HeaderProps {
  totalStars: number;
  patientName: string;
  setPatientName: (name: string) => void;
  onHome: () => void;
  onHistory: () => void;
}

export default function Header({ totalStars, patientName, setPatientName, onHome, onHistory }: HeaderProps) {
  const [showNameInput, setShowNameInput] = useState(false);

  return (
    <>
      <header style={{ background: "#fff", borderBottom: `1px solid ${C.border}`, padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={onHome}>
          <span style={{ fontSize: 26 }}>🧩</span>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.primary, letterSpacing: -0.5 }}>인지온 <span style={{ fontSize: 11, fontWeight: 400, color: C.textLight }}>認知ON</span></div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {totalStars > 0 && <span style={{ fontSize: 13, background: C.warmLight, padding: "3px 10px", borderRadius: 8, fontWeight: 700, color: "#F59E0B" }}>⭐ {totalStars}</span>}
          {patientName && <span style={{ fontSize: 12, background: C.primaryPale, padding: "3px 10px", borderRadius: 6, fontWeight: 600, color: C.primary }}>👤 {patientName}</span>}
          <button onClick={() => setShowNameInput(!showNameInput)} style={{ padding: "5px 12px", borderRadius: 6, border: `1px solid ${C.border}`, background: "#fff", fontSize: 12, cursor: "pointer", color: C.textLight }}>설정</button>
          <button onClick={onHistory} style={{ padding: "5px 12px", borderRadius: 6, border: `1px solid ${C.border}`, background: "#fff", fontSize: 12, cursor: "pointer", color: C.textLight }}>📊</button>
        </div>
      </header>
      {showNameInput && (
        <div style={{ background: "#fff", padding: "10px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}>
          <input value={patientName} onChange={e => setPatientName(e.target.value)} placeholder="환자 이름" style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13, width: 160, outline: "none" }} />
          <button onClick={() => setShowNameInput(false)} style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: C.primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>확인</button>
        </div>
      )}
    </>
  );
}
