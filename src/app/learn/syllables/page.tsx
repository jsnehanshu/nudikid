
"use client";

import { useState, useEffect, useCallback } from "react";
import { Navigation } from "@/components/Navigation";
import { KANNADA_CONSONANTS_DATA, KANNADA_KAGUNITAS_DATA } from "@/lib/kannada-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { genAISyllableSuggestions, type GenAISyllableSuggestionsOutput } from "@/ai/flows/gen-ai-syllable-suggestions";
import { genAITTS } from "@/ai/flows/gen-ai-tts-flow";
import { Volume2, Sparkles, Plus, Trash2, Equal, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function SyllablesPage() {
  const [selectedConsonant, setSelectedConsonant] = useState<{char: string, phonetic: string} | null>(null);
  const [selectedKagunita, setSelectedKagunita] = useState<{char: string, phonetic: string, sign: string, vowel: string} | null>(null);
  const [aiResponse, setAiResponse] = useState<GenAISyllableSuggestionsOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlayingResult, setIsPlayingResult] = useState(false);
  const { markAsLearned } = useProgress();

  const currentSyllable = (selectedConsonant?.char || "") + (selectedKagunita?.sign || "");
  const currentPhonetic = (selectedConsonant?.phonetic || "") + (selectedKagunita?.phonetic || "");

  // Robust voice loader for all browsers/platforms
  useEffect(() => {
    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    
    // Warm up speech synthesis for mobile browsers (iPad)
    const warmUp = () => {
      const u = new SpeechSynthesisUtterance("");
      window.speechSynthesis.speak(u);
      window.removeEventListener('click', warmUp);
    };
    window.addEventListener('click', warmUp);
    return () => window.removeEventListener('click', warmUp);
  }, []);

  const handleSpeakLocal = useCallback((text: string) => {
    if (!text) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "kn-IN";
    utterance.rate = 0.7;
    utterance.pitch = 1.1; 
    
    const voices = window.speechSynthesis.getVoices();
    const knVoice = voices.find(v => v.lang.includes('kn') || v.lang.includes('KN'));
    if (knVoice) {
      utterance.voice = knVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  }, []);

  const handleResultSpeak = async () => {
    if (!currentSyllable) return;
    
    setIsPlayingResult(true);
    
    try {
      // Try high-quality AI TTS
      const audioData = await genAITTS(currentSyllable);
      const audio = new Audio(audioData);
      
      audio.onended = () => setIsPlayingResult(false);
      audio.onerror = () => {
        handleSpeakLocal(currentSyllable);
        setIsPlayingResult(false);
      };

      await audio.play();
    } catch (error) {
      // Fallback to local speech if AI fails (e.g. invalid API key)
      console.warn("AI TTS failed, using browser fallback voice.");
      handleSpeakLocal(currentSyllable);
      setIsPlayingResult(false);
    }
  };

  const validateSyllable = async () => {
    if (!currentSyllable) return;
    setLoading(true);
    try {
      const result = await genAISyllableSuggestions({ currentCharacters: currentSyllable });
      setAiResponse(result);
      if (result.isValidSyllable) {
        markAsLearned("learnedSyllables", currentSyllable);
        handleResultSpeak();
      }
    } catch (e) {
      console.warn("AI Validation failed, performing local action.");
      handleResultSpeak();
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
        <p className="text-muted-foreground font-medium">Mix and match sounds to build words!</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <div className="space-y-6">
          <Card className="bg-white rounded-[2.5rem] border-none shadow-xl overflow-hidden">
            <CardContent className="p-8">
              <div className="flex flex-col items-center gap-8">
                {/* Math Formula Display: ಕ(ka) + ಾ(aa) = ಕಾ(kaa) */}
                <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-6">
                  {/* Consonant Block */}
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      onClick={() => handleSpeakLocal(selectedConsonant?.char || "")}
                      className={`w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center rounded-3xl bg-primary/5 border-4 border-dashed transition-all hover:scale-105 active:scale-95 ${selectedConsonant ? 'border-primary/40 bg-primary/10 shadow-sm' : 'border-primary/20 opacity-40'}`}
                    >
                      <span className="text-4xl sm:text-5xl font-bold text-primary">{selectedConsonant?.char || "?"}</span>
                    </button>
                    <span className="text-xs font-bold text-primary px-3 py-1 bg-primary/5 rounded-full">
                      {selectedConsonant ? `${selectedConsonant.char}(${selectedConsonant.phonetic})` : "ka"}
                    </span>
                  </div>

                  <Plus className="h-6 w-6 text-muted-foreground opacity-50" />

                  {/* Vowel Sign Block */}
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      onClick={() => handleSpeakLocal(selectedKagunita?.vowel || "ಅ")}
                      className={`w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center rounded-3xl bg-accent/10 border-4 border-dashed transition-all hover:scale-105 active:scale-95 ${selectedKagunita ? 'border-accent/50 bg-accent/20 shadow-sm' : 'border-accent/30 opacity-40'}`}
                    >
                      <span className="text-4xl sm:text-5xl font-bold text-primary">{selectedKagunita?.char || "◌"}</span>
                    </button>
                    <span className="text-xs font-bold text-accent-foreground px-3 py-1 bg-accent/20 rounded-full">
                      {selectedKagunita ? `${selectedKagunita.sign}(${selectedKagunita.phonetic})` : "aa"}
                    </span>
                  </div>

                  <Equal className="h-6 w-6 text-muted-foreground opacity-50" />

                  {/* Result Block */}
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      onClick={handleResultSpeak}
                      disabled={!currentSyllable || isPlayingResult}
                      className={`w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center rounded-[2rem] bg-primary text-white shadow-lg transition-all ${currentSyllable ? 'hover:scale-110 active:scale-95 shadow-primary/30' : 'bg-muted text-muted-foreground opacity-30 scale-95'}`}
                    >
                      {isPlayingResult ? (
                        <Loader2 className="h-12 w-12 animate-spin" />
                      ) : (
                        <span className="text-5xl sm:text-6xl font-bold">{currentSyllable || "?"}</span>
                      )}
                    </button>
                    <span className="text-xs font-bold text-primary px-4 py-1 bg-primary/10 rounded-full">
                      {currentPhonetic ? `${currentSyllable}(${currentPhonetic})` : "kaa"}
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
                    className="rounded-full px-8 gap-2 shadow-lg bg-primary hover:bg-primary/90 transition-transform active:scale-95"
                  >
                    <Sparkles className="h-4 w-4" />
                    {loading ? "Checking..." : "Check Sound"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {aiResponse && (
            <div className="bg-white rounded-3xl p-6 shadow-lg border-l-8 border-primary animate-in slide-in-from-bottom-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  {aiResponse.isValidSyllable ? <Volume2 className="h-6 w-6 text-primary" /> : <Sparkles className="h-6 w-6 text-accent" />}
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-1">
                    {aiResponse.isValidSyllable ? "Great job!" : "Almost there!"}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{aiResponse.explanation}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">1. Select Letter</h3>
            <ScrollArea className="h-[250px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_CONSONANTS_DATA.map((c) => (
                  <button
                    key={c.char}
                    onClick={() => {
                      setSelectedConsonant(c);
                      handleSpeakLocal(c.char);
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
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">2. Select Sound</h3>
            <ScrollArea className="h-[250px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_KAGUNITAS_DATA.map((k) => (
                  <button
                    key={k.char}
                    onClick={() => {
                      setSelectedKagunita(k);
                      handleSpeakLocal(k.vowel);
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
