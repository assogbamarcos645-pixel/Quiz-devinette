/**
 * HomeScreen.jsx — Écran d'accueil
 */
import { motion } from "framer-motion";
import { MODES, THEMES } from "../questions.js";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

export function HomeScreen({ onStart, getBestScore, isDark, onToggleDark }) {
  return (
    <motion.div
      className="min-h-screen flex flex-col items-center px-4 py-8 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <div />
        <button
          onClick={onToggleDark}
          className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-xl transition-all active:scale-95"
          aria-label="Basculer mode sombre/clair"
        >
          {isDark ? "☀️" : "🌙"}
        </button>
      </div>

      {/* Logo / titre */}
      <motion.div
        className="text-center mb-8"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
      >
        <div className="text-7xl mb-3 animate-bounce">🤔</div>
        <h1 className="font-display text-5xl text-white drop-shadow-lg">Devinette!</h1>
        <p className="text-white/80 text-lg mt-1 font-body">Le quiz qui déchire 🔥</p>
      </motion.div>

      {/* Sélection mode */}
      <motion.div className="w-full max-w-md" variants={container} initial="hidden" animate="show">
        <motion.h2 variants={item} className="text-white/90 font-display text-xl mb-3 text-center">
          Choisis ton mode
        </motion.h2>
        <div className="flex flex-col gap-3 mb-6">
          {MODES.map(mode => (
            <ModeCard key={mode.id} mode={mode} onStart={onStart} getBestScore={getBestScore} />
          ))}
        </div>

        {/* Sélection thème après avoir choisi un mode */}
        <motion.h2 variants={item} className="text-white/90 font-display text-xl mb-3 text-center">
          Ou choisis un thème
        </motion.h2>
        <div className="grid grid-cols-3 gap-3 mb-8">
          {THEMES.map(theme => (
            <motion.button
              key={theme.id}
              variants={item}
              whileTap={{ scale: 0.92 }}
              onClick={() => onStart("indices", theme.id)}
              className={`bg-gradient-to-br ${theme.color} rounded-2xl p-4 flex flex-col items-center gap-1 shadow-lg`}
            >
              <span className="text-3xl">{theme.emoji}</span>
              <span className="text-white font-display text-sm">{theme.label}</span>
              <span className="text-white/70 text-xs font-body">
                ⭐ {getBestScore(theme.id, "indices")}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function ModeCard({ mode, onStart, getBestScore }) {
  const best = getBestScore("all", mode.id);
  return (
    <motion.button
      variants={{
        hidden: { opacity: 0, x: -30 },
        show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
      }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onStart(mode.id, "all")}
      className={`bg-gradient-to-r ${mode.color} rounded-2xl p-4 flex items-center gap-4 shadow-xl w-full text-left active:brightness-90`}
    >
      <span className="text-4xl">{mode.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="text-white font-display text-xl">{mode.label}</div>
        <div className="text-white/75 text-sm font-body">{mode.description}</div>
      </div>
      {best > 0 && (
        <div className="text-right shrink-0">
          <div className="text-white/60 text-xs font-body">Meilleur</div>
          <div className="text-white font-display text-lg">{best}</div>
        </div>
      )}
    </motion.button>
  );
}
