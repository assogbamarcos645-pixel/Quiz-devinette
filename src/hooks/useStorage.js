/**
 * useStorage.js — Gestion du localStorage pour scores et progression
 */
import { useState, useCallback } from "react";

const STORAGE_KEY = "quizz-devinette-v1";

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // silently fail (private browsing)
  }
}

const defaultData = {
  bestScores: {},       // { "all-indices": 120, ... }
  totalGames: 0,
  totalCorrect: 0,
};

export function useStorage() {
  const [data, setData] = useState(() => ({ ...defaultData, ...(load() || {}) }));

  const getBestScore = useCallback((theme, mode) => {
    const key = `${theme}-${mode}`;
    return data.bestScores[key] || 0;
  }, [data]);

  const updateBestScore = useCallback((theme, mode, score) => {
    const key = `${theme}-${mode}`;
    setData(prev => {
      const updated = {
        ...prev,
        totalGames: prev.totalGames + 1,
        bestScores: {
          ...prev.bestScores,
          [key]: Math.max(prev.bestScores[key] || 0, score),
        },
      };
      save(updated);
      return updated;
    });
  }, []);

  const addCorrect = useCallback((count = 1) => {
    setData(prev => {
      const updated = { ...prev, totalCorrect: prev.totalCorrect + count };
      save(updated);
      return updated;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh = { ...defaultData };
    save(fresh);
    setData(fresh);
  }, []);

  return { ...data, getBestScore, updateBestScore, addCorrect, resetAll };
}
