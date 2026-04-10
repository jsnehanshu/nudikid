
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Canvas } from "@/components/Canvas";
import { Navigation } from "@/components/Navigation";
import { KANNADA_VOWELS_DATA, KANNADA_CONSONANTS_DATA } from "@/lib/kannada-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/hooks/use-progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Volume2, CheckCircle2, Headphones } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function CharactersPage() {
  const [selectedChar, setSelectedChar] = useState(KANNADA_VOWELS_DATA[0].char);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const { progress, markAsLearned } = useProgress();
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const speakLocal = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "kn-IN";
      utterance.rate = 0.75;
      utterance.volume = 1.0;
      
      const knVoice = voicesRef.current.find(v => v.lang.toLowerCase().includes('kn'));
      if (knVoice) utterance.voice = knVoice;
      
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("Speech error:", err);
    }
  }, []);

  const handleEnableSound = () => {
    setSoundEnabled(true);
    speakLocal("ಅ"); 
    toast({
      title: "Sound Enabled",
      description: "Now you can hear the characters!",
    });
  };

  const handleComplete = () => {
    markAsLearned("learnedCharacters", selectedChar);
    toast({
      title: "Well Done!",
      description: `You've learned ${selectedChar}!`,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Character Canvas</h1>
        <p className="text-muted-foreground font-medium">Trace the letters and hear their sounds!</p>
      </header>

      {!soundEnabled && (
        <div className="mb-8 flex justify-center">
          <Button 
            onClick={handleEnableSound}
            className="rounded-full bg-accent text-primary font-bold px-8 py-6 shadow-lg animate-bounce"
          >
            <Headphones className="mr-2 h-5 w-5" />
            Click to Enable Sound
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 items-start">
        <div className="space-y-6">
          <Canvas guideText={selectedChar} onClear={() => {}} />
          
          <div className="flex justify-center gap-4">
            <Button 
              size="lg" 
              onClick={() => speakLocal(selectedChar)}
              className="rounded-full px-8 gap-2 bg-accent text-accent-foreground hover:bg-accent/80 shadow-md"
            >
              <Volume2 className="h-5 w-5" />
              Listen
            </Button>
            <Button 
              size="lg" 
              onClick={handleComplete}
              className="rounded-full px-8 gap-2 shadow-lg hover:scale-105 transition-transform"
            >
              <CheckCircle2 className="h-5 w-5" />
              I'm Done!
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-lg">
          <Tabs defaultValue="vowels" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-2xl mb-4">
              <TabsTrigger value="vowels" className="rounded-xl">Vowels</TabsTrigger>
              <TabsTrigger value="consonants" className="rounded-xl">Consonants</TabsTrigger>
            </TabsList>
            
            <TabsContent value="vowels">
              <ScrollArea className="h-[400px] pr-4">
                <div className="grid grid-cols-4 gap-2">
                  {KANNADA_VOWELS_DATA.map((v) => (
                    <button
                      key={v.char}
                      onClick={() => {
                        setSelectedChar(v.char);
                        speakLocal(v.char);
                      }}
                      className={`
                        aspect-square text-2xl font-bold rounded-2xl transition-all relative
                        ${selectedChar === v.char ? 'bg-primary text-white scale-110 shadow-md' : 'bg-muted hover:bg-primary/20'}
                        ${progress.learnedCharacters.includes(v.char) ? 'ring-2 ring-accent' : ''}
                      `}
                    >
                      {v.char}
                      {progress.learnedCharacters.includes(v.char) && (
                        <div className="absolute -top-1 -right-1 bg-accent rounded-full p-0.5 shadow-sm">
                          <CheckCircle2 className="h-3 w-3 text-primary" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="consonants">
              <ScrollArea className="h-[400px] pr-4">
                <div className="grid grid-cols-4 gap-2">
                  {KANNADA_CONSONANTS_DATA.map((c) => (
                    <button
                      key={c.char}
                      onClick={() => {
                        setSelectedChar(c.char);
                        speakLocal(c.char);
                      }}
                      className={`
                        aspect-square text-2xl font-bold rounded-2xl transition-all relative
                        ${selectedChar === c.char ? 'bg-primary text-white scale-110 shadow-md' : 'bg-muted hover:bg-primary/20'}
                        ${progress.learnedCharacters.includes(c.char) ? 'ring-2 ring-accent' : ''}
                      `}
                    >
                      {c.char}
                      {progress.learnedCharacters.includes(c.char) && (
                        <div className="absolute -top-1 -right-1 bg-accent rounded-full p-0.5 shadow-sm">
                          <CheckCircle2 className="h-3 w-3 text-primary" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Navigation />
    </div>
  );
}
