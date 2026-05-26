/**
 * EndScreen.jsx — Écran de fin de partie
 */
import { motion } from "framer-motion";
import { Confetti } from "./Confetti.jsx";
import { useSound } from "../hooks/useSound.js";
import { useEffect } from "react";

function getRank(score) {
  if (score >= 80) return { emoji: "🏆", label: "Champion !", color: "text-yellow-300" };
  if (score >= 50) return { emoji: "🥇", label: "Excellent !", color: "text-orange-300" };
  if (score >= 30) return { emoji: "🥈", label: "Bien joué !", color: "text-slate-300" };
  if (score >= 10) return { emoji: "🥉", label: "Pas mal !", color: "text-amber-600" };
  return { emoji: "💪", label: "Continue !", color: "text-white/80" };
}

export function EndScreen({ score, bestScore, onReplay, onHome, mode, theme }) {
  const rank = getRank(score);
  const isNewBest = score >= bestScore && score > 0;
  const { playWin } = useSound();

  useEffect(() => {
    if (score > 0) playWin();
  }, []);

  function handleShare() {
    const text = `🎮 Devinette! — J'ai scoré ${score} pts (mode: ${mode}, thème: ${theme}) ! Peux-tu faire mieux ? 🤔`;
    if (navigator.share) {
      navigator.share({ title: "Devinette!", text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
      alert("Score copié dans le presse-papier ! 📋");
    }
  }

  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Confetti active={score >= 30} />

      {/* Trophy */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
        className="text-8xl mb-4"
      >
        {rank.emoji}
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`font-display text-4xl mb-1 ${rank.color}`}
      >
        {rank.label}
      </motion.h2>

      {/* Score card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.45, type: "spring" }}
        className="bg-white/15 backdrop-blur-sm rounded-3xl px-10 py-6 mt-4 mb-4 w-full max-w-xs"
      >
        <p className="text-white/70 font-body text-sm mb-1">Score final</p>
        <p className="font-display text-6xl text-white">{score}</p>
        <p className="text-white/60 font-body text-xs mt-1">points</p>

        {isNewBest && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-3 bg-yellow-400/30 rounded-xl px-3 py-2"
          >
            <span className="text-yellow-200 font-display text-sm">🌟 Nouveau record !</span>
          </motion.div>
        )}

        {!isNewBest && bestScore > 0 && (
          <p className="text-white/50 text-xs font-body mt-2">Meilleur : {bestScore} pts</p>
        )}
      </motion.div>

      {/* Motivational tip */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-white/60 font-body text-sm mb-8 max-w-xs"
      >
        {score === 0
          ? "Pas de panique, chaque expert a débuté ici 😄"
          : score < 30
          ? "Tu chauffes ! Encore un effort 🔥"
          : "Tu maîtrises ! Essaie un autre thème 🚀"}
      </motion.p>

      {/* Action buttons */}
      <motion.div
        className="flex flex-col gap-3 w-full max-w-xs"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onReplay}
          className="w-full bg-white text-purple-700 rounded-2xl py-4 font-display text-xl shadow-xl hover:bg-purple-50 transition-all"
        >
          🔄 Rejouer
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleShare}
          className="w-full bg-white/20 text-white border-2 border-white/30 rounded-2xl py-3 font-display text-lg hover:bg-white/30 transition-all"
        >
          📤 Partager mon score
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onHome}
          className="w-full text-white/60 font-body text-sm py-2 hover:text-white/90 transition-all"
        >
          ← Retour à l'accueil
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
