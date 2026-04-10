"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { genAIWordDiscovery, type GenAIWordDiscoveryOutput } from "@/ai/flows/gen-ai-word-discovery-flow";
import { Volume2, RefreshCw, ChevronRight, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function WordsPage() {
  const [words, setWords] = useState<GenAIWordDiscoveryOutput>([]);
  const [loading, setLoading] = useState(false);
  const { progress, markAsLearned } = useProgress();

  const fetchWords = async () => {
    setLoading(true);
    try {
      const result = await genAIWordDiscovery({
        learnedCharacters: progress.learnedCharacters.slice(0, 5),
        learnedSyllables: progress.learnedSyllables.slice(0, 5),
        numWords: 3
      });
      setWords(result);
    } catch (e) {
      toast({
        title: "AI Help Unavailable",
        description: "Failed to discover new words. Using fallback.",
        variant: "destructive"
      });
      setWords([
        { word: "ಮನೆ", meaning: "House", exampleSentenceKannada: "ಇದು ನನ್ನ ಮನೆ.", exampleSentenceEnglish: "This is my house." },
        { word: "ಆನೆ", meaning: "Elephant", exampleSentenceKannada: "ಆನೆ ದೊಡ್ಡ ಪ್ರಾಣಿ.", exampleSentenceEnglish: "The elephant is a big animal." },
        { word: "ಗಿಡ", meaning: "Plant", exampleSentenceKannada: "ಗಿಡ ಹಸಿರಾಗಿದೆ.", exampleSentenceEnglish: "The plant is green." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWords();
  }, []);

  const playAudio = (base64?: string, word?: string) => {
    if (base64) {
      const audio = new Audio(base64);
      audio.play().catch(err => {
        console.error("AI Audio play failed, falling back:", err);
        if (word) speakLocal(word);
      });
    } else if (word) {
      speakLocal(word);
    }
  };

  const speakLocal = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "kn-IN";
    utterance.rate = 0.8;
    const voices = window.speechSynthesis.getVoices();
    const knVoice = voices.find(v => v.lang.startsWith('kn'));
    if (knVoice) utterance.voice = knVoice;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-bold text-primary">Word Discovery</h1>
          <p className="text-muted-foreground font-medium">New words just for you!</p>
        </div>
        <Button 
          variant="outline" 
          onClick={fetchWords} 
          disabled={loading}
          className="rounded-full gap-2 border-primary text-primary hover:bg-primary/5"
        >
          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Get New Words
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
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
                    data-ai-hint="simple illustration"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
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