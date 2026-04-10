"use client";

import { useState, useEffect } from "react";

type ProgressData = {
  learnedCharacters: string[];
  learnedSyllables: string[];
  learnedWords: string[];
};

export function useProgress() {
  const [progress, setProgress] = useState<ProgressData>({
    learnedCharacters: [],
    learnedSyllables: [],
    learnedWords: [],
  });

  useEffect(() => {
    const saved = localStorage.getItem("nudi-kid-progress");
    if (saved) {
      try {
        setProgress(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse progress", e);
      }
    }
  }, []);

  const saveProgress = (newProgress: ProgressData) => {
    setProgress(newProgress);
    localStorage.setItem("nudi-kid-progress", JSON.stringify(newProgress));
  };

  const markAsLearned = (type: keyof ProgressData, item: string) => {
    if (!progress[type].includes(item)) {
      const newProgress = {
        ...progress,
        [type]: [...progress[type], item],
      };
      saveProgress(newProgress);
    }
  };

  return { progress, markAsLearned };
}
