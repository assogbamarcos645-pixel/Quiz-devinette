/**
 * App.jsx — Orchestrateur principal de l'application
 */
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HomeScreen } from "./components/HomeScreen.jsx";
import { GameScreen } from "./components/GameScreen.jsx";
import { EndScreen } from "./components/EndScreen.jsx";
import { getQuestionsByTheme } from "./questions.js";
import { useStorage } from "./hooks/useStorage.js";

const QUESTIONS_PER_GAME = 10;

export default function App() {
  const [screen, setScreen] = useState("home");
  const [mode, setMode] = useState("indices");
  const [theme, setTheme] = useState("all");
  const [questions, setQuestions] = useState([]);
  const [finalScore, setFinalScore] = useState(0);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("quizz-dark") === "true" ||
      window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const storage = useStorage();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("quizz-dark", String(isDark));
  }, [isDark]);

  function handleStart(selectedMode, selectedTheme) {
    const all = getQuestionsByTheme(selectedTheme);
    const subset = all.slice(0, QUESTIONS_PER_GAME);
    setMode(selectedMode);
    setTheme(selectedTheme);
    setQuestions(subset);
    setFinalScore(0);
    setScreen("game");
  }

  function handleEnd(score) {
    setFinalScore(score);
    storage.updateBestScore(theme, mode, score);
    setScreen("end");
  }

  function handleReplay() {
    handleStart(mode, theme);
  }

  const bgMap = {
    home: "from-violet-700 via-purple-800 to-fuchsia-900",
    game: "from-indigo-700 via-purple-800 to-violet-900",
    end:  "from-purple-800 via-fuchsia-900 to-rose-900",
  };
  const bg = bgMap[screen] || bgMap.home;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bg} transition-all duration-700`}>
      {/* Decorative blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-lg mx-auto">
        <AnimatePresence mode="wait">
          {screen === "home" && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <HomeScreen
                onStart={handleStart}
                getBestScore={storage.getBestScore}
                isDark={isDark}
                onToggleDark={() => setIsDark(d => !d)}
              />
            </motion.div>
          )}

          {screen === "game" && questions.length > 0 && (
            <motion.div key={`game-${theme}-${mode}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <GameScreen
                questions={questions}
                mode={mode}
                onEnd={handleEnd}
                onHome={() => setScreen("home")}
              />
            </motion.div>
          )}

          {screen === "end" && (
            <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EndScreen
                score={finalScore}
                bestScore={storage.getBestScore(theme, mode)}
                onReplay={handleReplay}
                onHome={() => setScreen("home")}
                mode={mode}
                theme={theme}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
