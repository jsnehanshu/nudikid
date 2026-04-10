
"use client";

import { useState, useEffect, useCallback } from "react";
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
  const [debugInfo, setDebugInfo] = useState<string>("Waiting for sound activation...");
  const { markAsLearned } = useProgress();

  const currentSyllable = (selectedConsonant?.char || "") + (selectedKagunita?.sign || "");
  const currentPhonetic = (selectedConsonant?.phonetic || "") + (selectedKagunita?.phonetic || "");

  const speakLocal = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    
    try {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "kn-IN";
      utterance.rate = 0.7; // Slower for kids
      utterance.pitch = 1.0;
      utterance.volume = 1.0; // Max volume
      
      // Try to find a specific Kannada voice
      const voices = window.speechSynthesis.getVoices();
      const knVoice = voices.find(v => v.lang.toLowerCase().includes('kn'));
      
      if (knVoice) {
        utterance.voice = knVoice;
        setDebugInfo(`Active Voice: ${knVoice.name}`);
      } else {
        setDebugInfo("Kannada voice not found. Using system default.");
      }

      utterance.onstart = () => console.log("Speech started");
      utterance.onerror = (e) => setDebugInfo(`Speech error: ${e.error}`);

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("Local speech failed:", err);
      setDebugInfo(`Local speech failed: ${err}`);
    }
  }, []);

  // Pre-load voices for Safari/Chrome
  useEffect(() => {
    const initVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const kn = voices.find(v => v.lang.toLowerCase().includes('kn'));
        setDebugInfo(kn ? "Kannada voice ready!" : "No Kannada voice found on this device.");
      }
    };
    initVoices();
    window.speechSynthesis.addEventListener('voiceschanged', initVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', initVoices);
  }, []);

  const handleEnableSound = () => {
    setSoundEnabled(true);
    // Crucial: Browsers need a real interaction to unlock audio
    speakLocal("ನಮಸ್ಕಾರ"); // Speaks "Namaskara"
    toast({
      title: "Sound Activated",
      description: "You should hear 'Namaskara'. If not, check your device volume!",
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
        <p className="text-muted-foreground font-medium">Mix letters to make new sounds!</p>
      </header>

      {!soundEnabled && (
        <div className="mb-8 flex flex-col items-center p-6 bg-accent/20 rounded-3xl border-2 border-primary animate-pulse">
          <Button 
            onClick={handleEnableSound}
            size="lg"
            className="rounded-full bg-primary text-white font-bold px-12 py-8 text-xl shadow-2xl hover:scale-105 transition-all"
          >
            <Headphones className="mr-3 h-8 w-8" />
            Click to Enable Sound
          </Button>
          <p className="text-sm text-primary font-bold mt-4 text-center">
            REQUIRED: Click this first to hear sound on your laptop or iPad!
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <div className="space-y-6">
          <Card className="bg-white rounded-[2.5rem] border-none shadow-xl overflow-hidden">
            <CardContent className="p-8">
              <div className="flex flex-col items-center gap-8">
                
                {/* Visual Formula: ಕ(ka) + ಾ(aa) = ಕಾ(kaa) */}
                <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6">
                  
                  {/* Part 1: Consonant */}
                  <div className="flex flex-col items-center gap-2">
                    <button 
                      onClick={() => speakLocal(selectedConsonant?.char || "ಕ")}
                      className={`w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-md border-4 ${selectedConsonant ? 'border-primary bg-primary/10' : 'border-dashed border-gray-200 opacity-40'}`}
                    >
                      <span className="text-4xl sm:text-5xl font-bold text-primary">{selectedConsonant?.char || "ಕ"}</span>
                    </button>
                    <span className="text-sm font-bold text-primary">
                      {selectedConsonant ? `${selectedConsonant.char}(${selectedConsonant.phonetic})` : "Letter"}
                    </span>
                  </div>

                  <Plus className="h-6 w-6 text-muted-foreground opacity-50" />

                  {/* Part 2: Vowel Sign */}
                  <div className="flex flex-col items-center gap-2">
                    <button 
                      onClick={() => speakLocal(selectedKagunita?.vowel || "ಆ")}
                      className={`w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-md border-4 ${selectedKagunita ? 'border-accent bg-accent/20' : 'border-dashed border-gray-200 opacity-40'}`}
                    >
                      <span className="text-4xl sm:text-5xl font-bold text-primary">{selectedKagunita?.char || "ಾ"}</span>
                    </button>
                    <span className="text-sm font-bold text-accent-foreground">
                      {selectedKagunita ? `${selectedKagunita.char}(${selectedKagunita.phonetic})` : "Sound"}
                    </span>
                  </div>

                  <Equal className="h-6 w-6 text-muted-foreground opacity-50" />

                  {/* Part 3: Result */}
                  <div className="flex flex-col items-center gap-2">
                    <button 
                      onClick={() => speakLocal(currentSyllable || "ಕಾ")}
                      className={`w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center rounded-[2rem] bg-primary text-white shadow-lg transition-all ${currentSyllable ? 'hover:scale-110 active:scale-95 shadow-primary/30' : 'opacity-20 grayscale'}`}
                    >
                      <span className="text-5xl sm:text-6xl font-bold">{currentSyllable || "ಕಾ"}</span>
                    </button>
                    <span className="text-sm font-bold text-primary">
                      {currentPhonetic ? `${currentSyllable}(${currentPhonetic})` : "Result"}
                    </span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button 
                    variant="outline"
                    onClick={clear}
                    className="rounded-full px-6 gap-2 border-primary text-primary"
                  >
                    <Trash2 className="h-4 w-4" />
                    Reset
                  </Button>
                  <Button 
                    onClick={handleCheck}
                    disabled={!currentSyllable}
                    className="rounded-full px-10 py-6 gap-2 shadow-lg bg-primary hover:bg-primary/90 text-lg"
                  >
                    <Volume2 className="h-5 w-5" />
                    Hear Syllable
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-500 mt-0.5" />
            <p className="text-sm text-blue-700 font-medium">
              Tap any letter or sign in the formula above to hear it! If silent, click <b>"Click to Enable Sound"</b> first.
            </p>
          </div>

          <div className="text-[10px] text-muted-foreground bg-muted p-2 rounded-lg flex items-center gap-2">
            <AlertCircle className="h-3 w-3" />
            System Status: {debugInfo}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">1. Pick a Letter</h3>
            <ScrollArea className="h-[200px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_CONSONANTS_DATA.map((c) => (
                  <button
                    key={c.char}
                    onClick={() => {
                      setSelectedConsonant(c);
                      speakLocal(c.char);
                    }}
                    className={`aspect-square text-xl font-bold rounded-xl transition-all ${selectedConsonant?.char === c.char ? 'bg-primary text-white shadow-md scale-110' : 'bg-muted hover:bg-primary/10'}`}
                  >
                    {c.char}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">2. Pick a Sound</h3>
            <ScrollArea className="h-[200px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_KAGUNITAS_DATA.map((k) => (
                  <button
                    key={k.char}
                    onClick={() => {
                      setSelectedKagunita(k);
                      speakLocal(k.vowel);
                    }}
                    className={`aspect-square text-xl font-bold rounded-xl transition-all ${selectedKagunita?.char === k.char ? 'bg-accent text-primary shadow-md scale-110' : 'bg-muted hover:bg-accent/20'}`}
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
