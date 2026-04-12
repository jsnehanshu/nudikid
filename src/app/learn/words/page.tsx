
"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { genAIWordDiscovery, type GenAIWordDiscoveryOutput } from "@/ai/flows/gen-ai-word-discovery-flow";
import { Volume2, RefreshCw, ChevronRight, CheckCircle2, Headphones } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function WordsPage() {
  const [words, setWords] = useState<GenAIWordDiscoveryOutput>([]);
  const [loading, setLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const { progress, markAsLearned } = useProgress();

  const FALLBACK_WORDS: GenAIWordDiscoveryOutput = [
    { word: "ಮನೆ", meaning: "House", exampleSentenceKannada: "ಇದು ನನ್ನ ಮನೆ.", exampleSentenceEnglish: "This is my house." },
    { word: "ಆನೆ", meaning: "Elephant", exampleSentenceKannada: "ಆನೆ ದೊಡ್ಡ ಪ್ರಾಣಿ.", exampleSentenceEnglish: "The elephant is a big animal." },
    { word: "ಗಿಡ", meaning: "Plant", exampleSentenceKannada: "ಗಿಡ ಹಸಿರಾಗಿದೆ.", exampleSentenceEnglish: "The plant is green." }
  ];

  const fetchWords = async () => {
    setLoading(true);
    try {
      // AI might fail due to API key issues, so we wrap in a try-catch
      const result = await genAIWordDiscovery({
        learnedCharacters: progress.learnedCharacters.length > 0 ? progress.learnedCharacters.slice(0, 5) : ["ಕ", "ಮ"],
        learnedSyllables: progress.learnedSyllables.length > 0 ? progress.learnedSyllables.slice(0, 5) : ["ಮಾ"],
        numWords: 3
      });
      setWords(result);
    } catch (e) {
      console.warn("AI Word Discovery failed, using fallback words.");
      setWords(FALLBACK_WORDS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWords();
  }, []);

  const speakLocal = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "kn-IN";
    utterance.rate = 0.8;
    utterance.volume = 1.0;
    
    const speak = () => {
      const voices = window.speechSynthesis.getVoices();
      const knVoice = voices.find(v => v.lang.toLowerCase().includes('kn'));
      if (knVoice) {
        utterance.voice = knVoice;
      }
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        speak();
        window.speechSynthesis.onvoiceschanged = null; // Remove listener after use
      };
    } else {
      speak();
    }
  }, []);

  const handleEnableSound = () => {
    setSoundEnabled(true);
    speakLocal(" "); 
    toast({
      title: "Sound Enabled",
      description: "Now you can hear the words!",
    });
  };

  const playAudio = (base64?: string, word?: string) => {
    if (base64) {
      const audio = new Audio(base64);
      audio.play().catch(() => {
        if (word) speakLocal(word);
      });
    } else if (word) {
      speakLocal(word);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Word Discovery</h1>
          <p className="text-muted-foreground font-medium">New words just for you!</p>
        </div>
        <div className="flex gap-2">
          {!soundEnabled && (
            <Button 
              onClick={handleEnableSound}
              className="rounded-full bg-accent text-primary font-bold px-6 shadow-md"
            >
              <Headphones className="mr-2 h-4 w-4" />
              Enable Sound
            </Button>
          )}
          <Button 
            variant="outline" 
            onClick={fetchWords} 
            disabled={loading}
            className="rounded-full gap-2 border-primary text-primary hover:bg-primary/5"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            New Words
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <Card key={i} className="rounded-3xl border-none shadow-md animate-pulse h-48 bg-muted" />
          ))
        ) : (
          words.map((w, idx) => (
            <Card key={idx} className="group border-none shadow-lg bg-white overflow-hidden rounded-[2rem] hover:shadow-xl transition-all">
              <CardContent className="p-0 flex flex-col md:flex-row">
                <div className="md:w-48 w-full h-48 relative bg-accent/20 flex items-center justify-center">
                  <Image 
                    src={`https://picsum.photos/seed/${w.word}/400/300`} 
                    alt={w.meaning}
                    fill
                    className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                </div>
                
                <div className="flex-1 p-8">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-5xl font-bold text-primary mb-2">{w.word}</h2>
                      <p className="text-2xl font-semibold text-muted-foreground">{w.meaning}</p>
                    </div>
                    <Button 
                      size="icon" 
                      onClick={() => playAudio(w.audioPronunciationBase64, w.word)}
                      className="h-16 w-16 rounded-full bg-secondary text-primary hover:scale-110 transition-transform shadow-md"
                    >
                      <Volume2 className="h-8 w-8" />
                    </Button>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-2xl border-l-4 border-primary">
                    <p className="text-lg font-medium text-foreground mb-1">"{w.exampleSentenceKannada}"</p>
                    <p className="text-sm text-muted-foreground italic">{w.exampleSentenceEnglish}</p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <Button 
                      onClick={() => markAsLearned("learnedWords", w.word)}
                      className={`rounded-full gap-2 px-6 ${progress.learnedWords.includes(w.word) ? 'bg-primary/20 text-primary cursor-default' : 'bg-primary'}`}
                    >
                      {progress.learnedWords.includes(w.word) ? (
                        <>
                          <CheckCircle2 className="h-5 w-5" />
                          Learned!
                        </>
                      ) : (
                        <>
                          I Learned This!
                          <ChevronRight className="h-5 w-5" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Navigation />
    </div>
  );
}
