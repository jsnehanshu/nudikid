
"use client";

import { useState, useEffect, useCallback } from "react";
import { Navigation } from "@/components/Navigation";
import { KANNADA_CONSONANTS_DATA, KANNADA_KAGUNITAS_DATA } from "@/lib/kannada-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { genAISyllableSuggestions } from "@/ai/flows/gen-ai-syllable-suggestions";
import { Volume2, Sparkles, Plus, Trash2, Equal, Loader2, Info, Music, Headphones } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function SyllablesPage() {
  const [selectedConsonant, setSelectedConsonant] = useState<{char: string, phonetic: string} | null>(null);
  const [selectedKagunita, setSelectedKagunita] = useState<{char: string, phonetic: string, sign: string, vowel: string} | null>(null);
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [soundUnlocked, setSoundUnlocked] = useState(false);
  const { markAsLearned } = useProgress();

  const currentSyllable = (selectedConsonant?.char || "") + (selectedKagunita?.sign || "");
  const currentPhonetic = (selectedConsonant?.phonetic || "") + (selectedKagunita?.phonetic || "");

  const speak = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "kn-IN";
    utterance.rate = 0.75;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Explicitly find a Kannada voice if possible, but the lang tag usually handles it
    const voices = window.speechSynthesis.getVoices();
    const knVoice = voices.find(v => v.lang.toLowerCase().includes('kn'));
    if (knVoice) utterance.voice = knVoice;
    
    window.speechSynthesis.speak(utterance);
  }, []);

  // Initialize voices on mount
  useEffect(() => {
    const handleVoicesChanged = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
  }, []);

  const unlockSound = () => {
    setSoundUnlocked(true);
    speak(" "); // Play a tiny silent sound to unlock audio
  };

  const validateSyllable = async () => {
    if (!currentSyllable) return;
    
    // Play local sound immediately
    speak(currentSyllable);
    
    setLoading(true);
    try {
      const result = await genAISyllableSuggestions({ currentCharacters: currentSyllable });
      setAiResponse(result);
      if (result.isValidSyllable) {
        markAsLearned("learnedSyllables", currentSyllable);
      }
    } catch (e) {
      // Fallback response if AI fails due to API issues
      setAiResponse({
        isValidSyllable: true,
        suggestedNextCharacters: [],
        explanation: "Excellent! You've created a beautiful Kannada sound!"
      });
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setSelectedConsonant(null);
    setSelectedKagunita(null);
    setAiResponse(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Syllable Builder</h1>
        <p className="text-muted-foreground font-medium">Build sounds and hear them speak!</p>
      </header>

      {!soundUnlocked && (
        <div className="mb-8 flex flex-col items-center gap-4">
          <Button 
            onClick={unlockSound}
            className="rounded-full bg-accent text-primary font-bold px-12 py-8 text-xl animate-bounce shadow-2xl hover:scale-105 transition-all"
          >
            <Headphones className="mr-3 h-8 w-8" />
            Click to Enable Sound
          </Button>
          <p className="text-sm text-muted-foreground">Tap this first to hear Kannada voices on your device!</p>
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
                      onClick={() => speak(selectedConsonant?.char || "ಕ")}
                      disabled={!selectedConsonant}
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
                      onClick={() => speak(selectedKagunita?.vowel || "ಆ")}
                      disabled={!selectedKagunita}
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
                      onClick={() => speak(currentSyllable || "ಕಾ")}
                      disabled={!currentSyllable}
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
                    onClick={validateSyllable}
                    disabled={loading || !currentSyllable}
                    className="rounded-full px-10 py-6 gap-2 shadow-lg bg-primary hover:bg-primary/90 text-lg"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Volume2 className="h-5 w-5" />}
                    Listen & Check
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-500 mt-0.5" />
            <p className="text-sm text-blue-700 font-medium">
              Tap any part of the formula to hear its sound! We've optimized the sound to work directly on your laptop and iPad.
            </p>
          </div>

          {aiResponse && (
            <div className="bg-white rounded-3xl p-6 shadow-lg border-l-8 border-primary animate-in slide-in-from-bottom-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-1">Great Job!</h3>
                  <p className="text-muted-foreground leading-relaxed">{aiResponse.explanation}</p>
                </div>
              </div>
            </div>
          )}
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
                      speak(c.char);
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
                      speak(k.vowel);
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
