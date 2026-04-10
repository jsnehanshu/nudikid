
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Navigation } from "@/components/Navigation";
import { KANNADA_CONSONANTS_DATA, KANNADA_KAGUNITAS_DATA } from "@/lib/kannada-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { Volume2, Plus, Trash2, Equal, Headphones, AlertCircle, Info } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";

export default function SyllablesPage() {
  const [selectedConsonant, setSelectedConsonant] = useState<{char: string, phonetic: string} | null>(null);
  const [selectedKagunita, setSelectedKagunita] = useState<{char: string, phonetic: string, sign: string, vowel: string} | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [status, setStatus] = useState<string>("Sound is locked. Click the button above!");
  const { markAsLearned } = useProgress();
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const currentSyllable = (selectedConsonant?.char || "") + (selectedKagunita?.sign || "");
  const currentPhonetic = (selectedConsonant?.phonetic || "") + (selectedKagunita?.phonetic || "");

  // Initialize voices
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      voicesRef.current = v;
      const knVoice = v.find(voice => voice.lang.toLowerCase().includes('kn'));
      if (knVoice) {
        setStatus("Kannada voice found! Ready to speak.");
      } else if (v.length > 0) {
        setStatus("Using default voice (Kannada pack not installed).");
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speakLocal = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "kn-IN";
    utterance.rate = 0.7; // Slower for kids to follow
    utterance.pitch = 1.1; // Slightly higher/friendly pitch
    utterance.volume = 1.0; // MAX Volume

    // Find the best voice
    const knVoice = voicesRef.current.find(v => v.lang.toLowerCase().includes('kn'));
    if (knVoice) utterance.voice = knVoice;

    utterance.onstart = () => setStatus(`Speaking: ${text}`);
    utterance.onerror = (e) => {
      console.error("Speech Error:", e);
      setStatus(`Speech Error: ${e.error}`);
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  const handleEnableSound = () => {
    setSoundEnabled(true);
    // Priming the engine with a greeting
    speakLocal("ನಮಸ್ಕಾರ");
    toast({
      title: "Sound Activated",
      description: "Tap any letter or sign to hear it!",
    });
  };

  const handleCheck = () => {
    if (!currentSyllable) return;
    speakLocal(currentSyllable);
    markAsLearned("learnedSyllables", currentSyllable);
  };

  const clear = () => {
    setSelectedConsonant(null);
    setSelectedKagunita(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Syllable Builder</h1>
        <p className="text-muted-foreground font-medium">Build sounds like a magic formula!</p>
      </header>

      {!soundEnabled && (
        <div className="mb-8 flex flex-col items-center p-8 bg-primary/10 rounded-[2.5rem] border-4 border-primary border-dashed animate-bounce-subtle">
          <Button 
            onClick={handleEnableSound}
            size="lg"
            className="rounded-full bg-primary text-white font-bold px-12 py-8 text-2xl shadow-2xl hover:scale-105 transition-all"
          >
            <Headphones className="mr-3 h-8 w-8" />
            Click to Enable Sound
          </Button>
          <p className="text-lg text-primary font-bold mt-4 text-center">
            Tap this big button to unlock the voice!
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <div className="space-y-6">
          <Card className="bg-white rounded-[2.5rem] border-none shadow-2xl overflow-hidden ring-4 ring-primary/5">
            <CardContent className="p-10">
              <div className="flex flex-col items-center gap-10">
                
                {/* THE SOUND FORMULA */}
                <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8">
                  
                  {/* Part 1: Consonant */}
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      onClick={() => speakLocal(selectedConsonant?.char || "ಕ")}
                      className={`w-24 h-24 sm:w-32 sm:h-32 flex flex-col items-center justify-center rounded-[2rem] transition-all hover:scale-110 active:scale-95 shadow-xl border-4 ${selectedConsonant ? 'border-primary bg-primary/10' : 'border-dashed border-gray-200 bg-muted/30 opacity-60'}`}
                    >
                      <span className="text-5xl sm:text-6xl font-bold text-primary">{selectedConsonant?.char || "ಕ"}</span>
                    </button>
                    <span className="text-lg font-bold text-primary">
                      ({selectedConsonant?.phonetic || "ka"})
                    </span>
                  </div>

                  <Plus className="h-8 w-8 text-muted-foreground/40" />

                  {/* Part 2: Vowel Sign */}
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      onClick={() => speakLocal(selectedKagunita?.vowel || "ಆ")}
                      className={`w-24 h-24 sm:w-32 sm:h-32 flex flex-col items-center justify-center rounded-[2rem] transition-all hover:scale-110 active:scale-95 shadow-xl border-4 ${selectedKagunita ? 'border-accent bg-accent/20' : 'border-dashed border-gray-200 bg-muted/30 opacity-60'}`}
                    >
                      <span className="text-5xl sm:text-6xl font-bold text-primary">{selectedKagunita?.char || "ಾ"}</span>
                    </button>
                    <span className="text-lg font-bold text-accent-foreground">
                      ({selectedKagunita?.phonetic || "aa"})
                    </span>
                  </div>

                  <Equal className="h-8 w-8 text-muted-foreground/40" />

                  {/* Part 3: Result */}
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      onClick={() => speakLocal(currentSyllable || "ಕಾ")}
                      className={`w-32 h-32 sm:w-40 sm:h-40 flex flex-col items-center justify-center rounded-[2.5rem] bg-primary text-white shadow-2xl transition-all ${currentSyllable ? 'hover:scale-125 active:scale-95 ring-8 ring-primary/20' : 'opacity-20 grayscale'}`}
                    >
                      <span className="text-6xl sm:text-7xl font-bold">{currentSyllable || "ಕಾ"}</span>
                    </button>
                    <span className="text-xl font-bold text-primary">
                      ({currentPhonetic || "kaa"})
                    </span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button 
                    variant="outline"
                    onClick={clear}
                    className="rounded-full px-8 py-6 gap-2 border-2 border-primary text-primary font-bold text-lg"
                  >
                    <Trash2 className="h-5 w-5" />
                    Reset
                  </Button>
                  <Button 
                    onClick={handleCheck}
                    disabled={!currentSyllable}
                    className="rounded-full px-12 py-8 gap-3 shadow-2xl bg-primary hover:bg-primary/90 text-xl font-bold"
                  >
                    <Volume2 className="h-7 w-7" />
                    Hear Syllable
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-100 border-2 border-blue-200 rounded-[2rem] p-6 flex items-start gap-4 shadow-sm">
            <Info className="h-7 w-7 text-blue-500 mt-1 shrink-0" />
            <p className="text-lg text-blue-800 font-bold leading-tight">
              Tap any part of the formula above to hear the sound! If you don't hear anything, make sure your volume is up and you clicked the "Enable Sound" button.
            </p>
          </div>

          <div className="text-xs font-mono text-muted-foreground bg-muted p-3 rounded-xl flex items-center gap-2 border">
            <AlertCircle className="h-4 w-4" />
            Status: {status}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-[2rem] p-6 shadow-xl border-t-8 border-primary">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 text-center">1. Choose Letter</h3>
            <ScrollArea className="h-[200px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_CONSONANTS_DATA.map((c) => (
                  <button
                    key={c.char}
                    onClick={() => {
                      setSelectedConsonant(c);
                      speakLocal(c.char);
                    }}
                    className={`aspect-square text-2xl font-bold rounded-2xl transition-all ${selectedConsonant?.char === c.char ? 'bg-primary text-white shadow-lg scale-110 ring-4 ring-primary/20' : 'bg-muted hover:bg-primary/10'}`}
                  >
                    {c.char}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="bg-white rounded-[2rem] p-6 shadow-xl border-t-8 border-accent">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 text-center">2. Choose Sound</h3>
            <ScrollArea className="h-[200px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_KAGUNITAS_DATA.map((k) => (
                  <button
                    key={k.char}
                    onClick={() => {
                      setSelectedKagunita(k);
                      speakLocal(k.vowel);
                    }}
                    className={`aspect-square text-2xl font-bold rounded-2xl transition-all ${selectedKagunita?.char === k.char ? 'bg-accent text-primary shadow-lg scale-110 ring-4 ring-accent/20' : 'bg-muted hover:bg-accent/20'}`}
                  >
                    {k.char || 'ಅ'}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>

      <Navigation />
    </div>
  );
}

