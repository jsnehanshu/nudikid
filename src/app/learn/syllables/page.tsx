"use client";

import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { KANNADA_CONSONANTS, KANNADA_KAGUNITAS } from "@/lib/kannada-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { genAISyllableSuggestions, type GenAISyllableSuggestionsOutput } from "@/ai/flows/gen-ai-syllable-suggestions";
import { Volume2, Sparkles, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";

export default function SyllablesPage() {
  const [consonant, setConsonant] = useState("");
  const [kagunitas, setKagunitas] = useState("");
  const [aiResponse, setAiResponse] = useState<GenAISyllableSuggestionsOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { markAsLearned } = useProgress();

  const currentSyllable = consonant + kagunitas;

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

  const handleSpeak = () => {
    if (!currentSyllable) return;
    const utterance = new SpeechSynthesisUtterance(currentSyllable);
    utterance.lang = "kn-IN";
    window.speechSynthesis.speak(utterance);
  };

  const clear = () => {
    setConsonant("");
    setKagunitas("");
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
            <CardContent className="p-12 text-center flex flex-col items-center">
              <div className="w-full flex justify-center items-center gap-4 mb-8">
                <div className="w-32 h-32 flex items-center justify-center rounded-3xl bg-primary/5 border-4 border-dashed border-primary/20 text-6xl font-bold text-primary">
                  {consonant || "?"}
                </div>
                <Plus className="h-8 w-8 text-muted-foreground" />
                <div className="w-32 h-32 flex items-center justify-center rounded-3xl bg-accent/10 border-4 border-dashed border-accent/30 text-6xl font-bold text-primary">
                  {kagunitas || "?"}
                </div>
              </div>

              <div className="text-7xl font-bold text-primary mb-8 h-24 flex items-center">
                {currentSyllable}
              </div>

              <div className="flex gap-4">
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
                  <div className="flex gap-2">
                    {aiResponse.suggestedNextCharacters.map((s) => (
                      <Button
                        key={s}
                        variant="secondary"
                        onClick={() => {
                          if (KANNADA_KAGUNITAS.includes(s)) setKagunitas(s);
                          else setConsonant(s);
                        }}
                        className="rounded-xl text-lg font-bold"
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
            <h3 className="font-bold mb-4">Pick a Letter</h3>
            <ScrollArea className="h-[200px]">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_CONSONANTS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setConsonant(c)}
                    className={`aspect-square text-xl font-bold rounded-xl transition-all ${consonant === c ? 'bg-primary text-white' : 'bg-muted hover:bg-muted/80'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <h3 className="font-bold mb-4">Pick a Sound</h3>
            <ScrollArea className="h-[200px]">
              <div className="grid grid-cols-4 gap-2">
                {KANNADA_KAGUNITAS.map((k) => (
                  <button
                    key={k}
                    onClick={() => setKagunitas(k)}
                    className={`aspect-square text-xl font-bold rounded-xl transition-all ${kagunitas === k ? 'bg-accent text-primary' : 'bg-muted hover:bg-muted/80'}`}
                  >
                    {k || 'None'}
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
