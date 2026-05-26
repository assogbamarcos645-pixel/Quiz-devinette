/**
 * GameScreen.jsx — Écran principal de jeu
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TimerRing } from "./TimerRing.jsx";
import { Confetti } from "./Confetti.jsx";
import { useSound } from "../hooks/useSound.js";

const MAX_TIME = 30;
const MAX_HEARTS = 3;
const POINTS_NO_HINT = 10;
const POINTS_ONE_HINT = 5;
const POINTS_TWO_HINTS = 0;

function normalise(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

export function GameScreen({ questions, mode, onEnd, onHome }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealedHints, setRevealedHints] = useState([0]);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MAX_TIME);
  const [feedback, setFeedback] = useState(null); // "correct" | "wrong" | "timeout"
  const [showExplication, setShowExplication] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [inputAnim, setInputAnim] = useState("");
  const [blurLevel, setBlurLevel] = useState(20);
  const [questionAnim, setQuestionAnim] = useState("enter");

  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const { playSuccess, playError, playTick, playHint } = useSound();

  const currentQ = questions[questionIndex];
  const isLast = questionIndex >= questions.length - 1;

  // ── Timer ─────────────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    setTimeLeft(MAX_TIME);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeout();
          return 0;
        }
        if (prev <= 6) playTick();
        return prev - 1;
      });
    }, 1000);
  }, [questionIndex]); // eslint-disable-line

  const stopTimer = useCallback(() => clearInterval(timerRef.current), []);

  // ── Image blur effect ─────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== "image" || feedback) return;
    setBlurLevel(20);
    const interval = setInterval(() => {
      setBlurLevel(prev => Math.max(0, prev - 0.7));
    }, 1000);
    return () => clearInterval(interval);
  }, [questionIndex, mode, feedback]);

  // ── Start timer on new question ───────────────────────────────────────────
  useEffect(() => {
    if (feedback) return;
    startTimer();
    setQuestionAnim("enter");
    if (inputRef.current) inputRef.current.focus();
    return stopTimer;
  }, [questionIndex, feedback]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  function handleTimeout() {
    stopTimer();
    setFeedback("timeout");
    setShowExplication(true);
    playError();
    setHearts(prev => {
      const next = prev - 1;
      if (next <= 0) setTimeout(endGame, 1800);
      return next;
    });
  }

  function handleSubmit(e) {
    e?.preventDefault();
    if (feedback || !answer.trim()) return;
    stopTimer();

    const correct = normalise(answer) === normalise(currentQ.reponse);

    if (correct) {
      const pts = hintsUsed === 0 ? POINTS_NO_HINT : hintsUsed === 1 ? POINTS_ONE_HINT : POINTS_TWO_HINTS;
      setScore(prev => prev + pts);
      setFeedback("correct");
      setShowConfetti(true);
      setShowExplication(true);
      playSuccess();
      setTimeout(() => setShowConfetti(false), 2000);
    } else {
      setFeedback("wrong");
      setShowExplication(false);
      setInputAnim("shake");
      playError();
      setHearts(prev => {
        const next = prev - 1;
        if (next <= 0) {
          setTimeout(endGame, 500);
        }
        return next;
      });
      setTimeout(() => {
        setInputAnim("");
        if (hearts > 1) {
          setFeedback(null);
          setAnswer("");
          startTimer();
        } else {
          setFeedback("timeout");
          setShowExplication(true);
        }
      }, 600);
      return;
    }
  }

  function handleNextQuestion() {
    if (isLast) { endGame(); return; }
    setQuestionAnim("exit");
    setTimeout(() => {
      setQuestionIndex(prev => prev + 1);
      setAnswer("");
      setHintsUsed(0);
      setRevealedHints([0]);
      setFeedback(null);
      setShowExplication(false);
    }, 250);
  }

  function handleHint() {
    if (hintsUsed >= 2 || revealedHints.length >= 3) return;
    playHint();
    const nextHint = revealedHints.length;
    setRevealedHints(prev => [...prev, nextHint]);
    setHintsUsed(prev => prev + 1);
    setHearts(prev => Math.max(0, prev - 1));
  }

  function endGame() {
    stopTimer();
    onEnd(score);
  }

  // ── Render helpers ────────────────────────────────────────────────────────
  const hintAvailable = hintsUsed < 2 && revealedHints.length < 3 && !feedback;
  const pointsForCorrect = hintsUsed === 0 ? POINTS_NO_HINT : hintsUsed === 1 ? POINTS_ONE_HINT : POINTS_TWO_HINTS;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto px-4 py-4 safe-bottom">
      <Confetti active={showConfetti} />

      {/* Top bar */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onHome}
          className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-body text-sm active:scale-95 transition-all"
        >
          ← Accueil
        </button>

        {/* Hearts */}
        <div className="flex gap-1">
          {Array.from({ length: MAX_HEARTS }).map((_, i) => (
            <motion.span
              key={i}
              className="text-2xl"
              animate={i >= hearts ? { scale: [1, 1.4, 0.8] } : {}}
            >
              {i < hearts ? "❤️" : "🖤"}
            </motion.span>
          ))}
        </div>

        {/* Score */}
        <div className="bg-white/20 rounded-xl px-3 py-1 text-white font-display text-xl">
          {score} pts
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-white/20 rounded-full h-2 mb-4">
        <motion.div
          className="bg-white rounded-full h-2"
          animate={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
      <div className="text-white/60 text-xs font-body text-center mb-4">
        Question {questionIndex + 1} / {questions.length}
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={questionIndex}
          className="flex-1 flex flex-col"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.25 }}
        >
          {/* Theme badge */}
          <div className="flex items-center justify-between mb-3">
            <span className="bg-white/20 text-white text-xs font-body px-3 py-1 rounded-full capitalize">
              {currentQ.theme}
            </span>
            <span className="text-white/60 text-xs font-body">
              {pointsForCorrect > 0 ? `+${pointsForCorrect} pts` : "Aucun point"}
            </span>
          </div>

          {/* Mode: Image */}
          {mode === "image" && (
            <div className="relative rounded-3xl overflow-hidden mb-4 aspect-square bg-white/10 flex items-center justify-center">
              <div
                className="text-9xl select-none transition-all duration-1000"
                style={{ filter: `blur(${blurLevel}px)` }}
              >
                {currentQ.emoji}
              </div>
              <div className="absolute inset-0 flex items-end justify-center pb-3">
                <span className="text-white/50 text-xs font-body bg-black/30 px-2 py-1 rounded-full">
                  L'image se dévoile progressivement…
                </span>
              </div>
            </div>
          )}

          {/* Mode: Description / Indices */}
          {(mode === "indices" || mode === "description") && (
            <div className="bg-white/15 backdrop-blur-sm rounded-3xl p-5 mb-4 flex flex-col gap-3">
              {mode === "description" && (
                <div className="text-center text-5xl mb-2">{currentQ.emoji}</div>
              )}
              {revealedHints.map(idx => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3"
                >
                  <span className="shrink-0 w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-white font-display text-sm">
                    {idx + 1}
                  </span>
                  <p className="text-white font-body text-base leading-snug pt-0.5">
                    {currentQ.indices[idx]}
                  </p>
                </motion.div>
              ))}
            </div>
          )}

          {/* Feedback overlay */}
          <AnimatePresence>
            {feedback && feedback !== "wrong" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className={`rounded-3xl p-4 mb-4 text-center ${
                  feedback === "correct"
                    ? "bg-green-500/30 border-2 border-green-400"
                    : "bg-red-500/30 border-2 border-red-400"
                }`}
              >
                <div className="text-4xl mb-1">{feedback === "correct" ? "🎉" : "⏰"}</div>
                <p className="text-white font-display text-xl mb-1">
                  {feedback === "correct"
                    ? `Bravo ! +${pointsForCorrect} pts`
                    : `Raté ! La réponse était : `}
                </p>
                {feedback !== "correct" && (
                  <p className="text-white font-display text-2xl capitalize">{currentQ.reponse}</p>
                )}
                {showExplication && (
                  <p className="text-white/80 font-body text-sm mt-2">{currentQ.explication}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Timer + input */}
          {!feedback && (
            <div className="flex items-center gap-3 mb-4">
              <TimerRing timeLeft={timeLeft} maxTime={MAX_TIME} />
              <form onSubmit={handleSubmit} className="flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  placeholder="Ta réponse…"
                  className={`w-full bg-white/20 backdrop-blur-sm border-2 border-white/30 focus:border-white rounded-2xl px-4 py-3 text-white placeholder-white/50 font-body text-lg outline-none transition-all ${
                    inputAnim === "shake" ? "animate-shake" : ""
                  }`}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck="false"
                />
              </form>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 mt-auto">
            {!feedback ? (
              <>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleHint}
                  disabled={!hintAvailable}
                  className={`flex-1 rounded-2xl py-4 font-display text-lg transition-all ${
                    hintAvailable
                      ? "bg-amber-400 hover:bg-amber-300 text-amber-900 shadow-lg"
                      : "bg-white/10 text-white/30 cursor-not-allowed"
                  }`}
                >
                  💡 Indice{hintsUsed > 0 ? ` (${hintsUsed}/2)` : ""}
                  {hintAvailable && <span className="text-sm block font-body opacity-75">-1 ❤️</span>}
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  disabled={!answer.trim()}
                  className={`flex-1 rounded-2xl py-4 font-display text-lg transition-all ${
                    answer.trim()
                      ? "bg-white text-purple-700 shadow-lg hover:bg-purple-50"
                      : "bg-white/10 text-white/30 cursor-not-allowed"
                  }`}
                >
                  ✅ Valider
                </motion.button>
              </>
            ) : (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNextQuestion}
                className="w-full bg-white text-purple-700 rounded-2xl py-4 font-display text-xl shadow-xl hover:bg-purple-50 transition-all"
              >
                {isLast ? "🏁 Voir les résultats" : "➡️ Question suivante"}
              </motion.button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
