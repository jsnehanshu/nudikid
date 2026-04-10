"use client";

import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { KANNADA_CONSONANTS_DATA, KANNADA_KAGUNITAS_DATA } from "@/lib/kannada-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { genAISyllableSuggestions, type GenAISyllableSuggestionsOutput } from "@/ai/flows/gen-ai-syllable-suggestions";
import { Volume2, Sparkles, Plus, Trash2, CheckCircle2, Equals } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";

export default function SyllablesPage() {
  const [selectedConsonant, setSelectedConsonant] = useState<{char: string, phonetic: string} | null>(null);
  const [selectedKagunita, setSelectedKagunita] = useState<{char: string, phonetic: string} | null>(null);
  const [aiResponse, setAiResponse] = useState<GenAISyllableSuggestionsOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { markAsLearned } = useProgress();

  // Logic for combining characters: Kannada syllables are formed by combining a consonant with a vowel sign (kagunita)
  const currentSyllable = (selectedConsonant?.char || "") + (selectedKagunita?.char || "");

  const validateSyllable = async () => {
    if (!currentSyllable) return;
    setLoading(true);
    try {
      const result = await genAISyllableSuggestions({ currentCharacters: currentSyllable });
      setAiResponse(result);
      if (result.isValidSyllable) {
        markAsLearned("learnedSyllables", currentSyllable);
      }
    } catch (e) {
      toast({
        title: "AI Help Unavailable",
        description: "Something went wrong while asking for AI help.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text: string) => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "kn-IN";
    window.speechSynthesis.speak(utterance);
  };

  const clear = () => {
    setSelectedConsonant(null);
    setSelectedKagunita(null);
    setAiResponse(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="text-center mb-12">
        <h1 className="text-3xl font-bold text-primary">Syllable Builder</h1>
        <p className="text-muted-foreground font-medium">Combine characters to make new sounds!</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        <div className="space-y-8">
          <Card className="bg-white rounded-[2rem] border-none shadow-xl overflow-hidden">
            <CardContent className="p-8 text-center">
              {/* Interactive Formula Display */}
              <div className="flex flex-wrap justify-center items-center gap-4 mb-12">
                {/* Consonant Part */}
                <div className="flex flex-col items-center gap-2">
                  <button 
                    onClick={() => handleSpeak(selectedConsonant?.char || "")}
                    disabled={!selectedConsonant}
                    className={`w-24 h-24 flex items-center justify-center rounded-3xl bg-primary/5 border-4 border-dashed border-primary/20 text-5xl font-bold text-primary transition-all ${selectedConsonant ? 'border-solid border-primary/40 hover:bg-primary/10 scale-105 shadow-sm' : 'opacity-50'}`}
                  >
                    {selectedConsonant?.char || "?"}
                  </button>
                  <span className="text-sm font-bold text-muted-foreground">
                    {selectedConsonant ? `${selectedConsonant.char} (${selectedConsonant.phonetic})` : "Pick a letter"}
                  </span>
                  {selectedConsonant && <Volume2 className="h-4 w-4 text-primary opacity-40" />}
                </div>

                <Plus className="h-6 w-6 text-muted-foreground" />

                {/* Vowel Sign Part */}
                <div className="flex flex-col items-center gap-2">
                  <button 
                    onClick={() => handleSpeak(selectedKagunita?.char || "ಅ")}
                    disabled={!selectedKagunita}
                    className={`w-24 h-24 flex items-center justify-center rounded-3xl bg-accent/10 border-4 border-dashed border-accent/30 text-5xl font-bold text-primary transition-all ${selectedKagunita ? 'border-solid border-accent/50 hover:bg-accent/20 scale-105 shadow-sm' : 'opacity-50'}`}
                  >
                    {selectedKagunita?.char || "◌"}
                  </button>
                  <span className="text-sm font-bold text-muted-foreground">
                    {selectedKagunita ? `${selectedKagunita.char || "ಅ"} (${selectedKagunita.phonetic})` : "Pick a sound"}
                  </span>
                  {selectedKagunita && <Volume2 className="h-4 w-4 text-primary opacity-40" />}
                </div>

                <Equals className="h-6 w-6 text-muted-foreground" />

                {/* Resulting Syllable Part */}
                <div className="flex flex-col items-center gap-2">
                  <button 
                    onClick={() => handleSpeak(currentSyllable)}
                    disabled={!currentSyllable}
                    className={`w-32 h-32 flex items-center justify-center rounded-3xl bg-primary text-white text-6xl font-bold shadow-lg transition-all ${currentSyllable ? 'hover:scale-110' : 'bg-muted text-muted-foreground scale-95 opacity-50'}`}
                  >
                    {currentSyllable || "?"}
                  </button>
                  <span className="text-sm font-bold text-primary">
                    {currentSyllable ? "New Sound!" : "Combine them!"}
                  </span>
                  {currentSyllable && <Volume2 className="h-5 w-5 text-primary opacity-60" />}
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={clear}
                  className="rounded-full px-8 gap-2 border-primary text-primary"
                >
                  <Trash2 className="h-5 w-5" />
                  Clear
                </Button>
                <Button 
                  size="lg" 
                  onClick={validateSyllable}
                  disabled={loading || !currentSyllable}
                  className="rounded-full px-8 gap-2 shadow-lg bg-primary hover:bg-primary/90"
                >
                  <Sparkles className="h-5 w-5" />
                  {loading ? "Asking AI..." : "Check with AI"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {aiResponse && (
            <div className="bg-white rounded-3xl p-6 shadow-lg animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-start gap-4 mb-4">
                {aiResponse.isValidSyllable ? (
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                ) : (
                  <Sparkles className="h-8 w-8 text-accent" />
                )}
                <div>
                  <h3 className="text-xl font-bold">
                    {aiResponse.isValidSyllable ? "Great job!" : "Keep trying!"}
                  </h3>
                  <p className="text-muted-foreground">{aiResponse.explanation}</p>
                </div>
              </div>

              {aiResponse.suggestedNextCharacters.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold mb-2">Try these next:</p>
                  <div className="flex flex-wrap gap-2">
                    {aiResponse.suggestedNextCharacters.map((s) => (
                      <Button
                        key={s}
                        variant="secondary"
                        onClick={() => {
                          const kData = KANNADA_KAGUNITAS_DATA.find(k => k.char === s);
                          const cData = KANNADA_CONSONANTS_DATA.find(c => c.char === s);
                          if (kData) setSelectedKagunita(kData);
                          else if (cData) setSelectedConsonant(cData);
                        }}
                        className="rounded-xl text-lg font-bold h-12 w-12"
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">1</span>
              Pick a Letter
            </h3>
            <ScrollArea className="h-[250px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_CONSONANTS_DATA.map((c) => (
                  <button
                    key={c.char}
                    onClick={() => {
                      setSelectedConsonant(c);
                      handleSpeak(c.char);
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
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-accent/20 text-primary flex items-center justify-center text-xs">2</span>
              Pick a Sound
            </h3>
            <ScrollArea className="h-[250px] pr-2">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_KAGUNITAS_DATA.map((k) => (
                  <button
                    key={k.char}
                    onClick={() => {
                      setSelectedKagunita(k);
                      // Pronounce the vowel sound clearly
                      handleSpeak(k.char || 'ಅ');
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
