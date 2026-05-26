/**
 * Confetti.jsx — Effet confettis animés
 */
import { useEffect, useState } from "react";

const COLORS = ["#f43f5e", "#8b5cf6", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899", "#3b82f6"];

function ConfettiPiece({ color, left, delay, duration, size, shape }) {
  return (
    <div
      className="confetti-piece"
      style={{
        left: `${left}%`,
        backgroundColor: color,
        width: size,
        height: size,
        borderRadius: shape === "circle" ? "50%" : shape === "triangle" ? "0" : "2px",
        animationDelay: `${delay}ms`,
        animationDuration: `${duration}ms`,
      }}
    />
  );
}

export function Confetti({ active }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!active) { setPieces([]); return; }

    const generated = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      left: Math.random() * 100,
      delay: Math.random() * 800,
      duration: 1200 + Math.random() * 1000,
      size: `${8 + Math.random() * 10}px`,
      shape: ["rect", "circle", "triangle"][Math.floor(Math.random() * 3)],
    }));
    setPieces(generated);

    const timeout = setTimeout(() => setPieces([]), 2500);
    return () => clearTimeout(timeout);
  }, [active]);

  return (
    <>
      {pieces.map(p => (
        <ConfettiPiece key={p.id} {...p} />
      ))}
    </>
  );
}
