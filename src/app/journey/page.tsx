"use client";

import { Navigation } from "@/components/Navigation";
import { useProgress } from "@/hooks/use-progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Award, CheckCircle2, Star, Pencil, Puzzle, BookOpen } from "lucide-react";

export default function JourneyPage() {
  const { progress } = useProgress();

  const charTotal = 50; // Vowels + Consonants total
  const charProgress = (progress.learnedCharacters.length / charTotal) * 100;
  
  const syllableProgress = Math.min((progress.learnedSyllables.length / 20) * 100, 100);
  const wordProgress = Math.min((progress.learnedWords.length / 20) * 100, 100);

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-32">
      <header className="text-center mb-12">
        <div className="inline-block p-4 bg-accent rounded-full mb-4">
          <Award className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-4xl font-bold text-primary mb-2">My Learning Journey</h1>
        <p className="text-muted-foreground font-medium">See how many badges you've earned!</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="rounded-3xl border-none shadow-lg bg-white overflow-hidden">
          <CardHeader className="pb-2 bg-primary/10">
            <CardTitle className="text-xl flex items-center gap-2">
              <Pencil className="h-5 w-5 text-primary" />
              Characters
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-4xl font-bold text-primary mb-4">
              {progress.learnedCharacters.length}
              <span className="text-lg text-muted-foreground font-normal ml-1">learned</span>
            </div>
            <Progress value={charProgress} className="h-3 mb-2" />
            <p className="text-xs text-muted-foreground text-center">Master all 50 to get a Star!</p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-none shadow-lg bg-white overflow-hidden">
          <CardHeader className="pb-2 bg-accent/20">
            <CardTitle className="text-xl flex items-center gap-2">
              <Puzzle className="h-5 w-5 text-primary" />
              Syllables
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-4xl font-bold text-primary mb-4">
              {progress.learnedSyllables.length}
              <span className="text-lg text-muted-foreground font-normal ml-1">found</span>
            </div>
            <Progress value={syllableProgress} className="h-3 mb-2" />
            <p className="text-xs text-muted-foreground text-center">Keep building more sounds!</p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-none shadow-lg bg-white overflow-hidden">
          <CardHeader className="pb-2 bg-blue-100">
            <CardTitle className="text-xl flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              Words
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-4xl font-bold text-blue-600 mb-4">
              {progress.learnedWords.length}
              <span className="text-lg text-muted-foreground font-normal ml-1">mastered</span>
            </div>
            <Progress value={wordProgress} className="h-3 mb-2" />
            <p className="text-xs text-muted-foreground text-center">New words await your discovery!</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 shadow-xl">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <Star className="h-7 w-7 text-accent fill-accent" />
          My Achievement Badges
        </h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          <BadgeItem 
            active={progress.learnedCharacters.length > 0} 
            icon={<Pencil />} 
            label="First Letter" 
            color="bg-green-100"
          />
          <BadgeItem 
            active={progress.learnedCharacters.length >= 10} 
            icon={<Award />} 
            label="Letter Pro" 
            color="bg-primary/20"
          />
          <BadgeItem 
            active={progress.learnedSyllables.length > 0} 
            icon={<Puzzle />} 
            label="Sound Maker" 
            color="bg-accent/30"
          />
          <BadgeItem 
            active={progress.learnedWords.length > 0} 
            icon={<BookOpen />} 
            label="Word Seeker" 
            color="bg-blue-100"
          />
          <BadgeItem 
            active={progress.learnedWords.length >= 5} 
            icon={<Star />} 
            label="Vocabulary King" 
            color="bg-yellow-100"
          />
        </div>
      </div>

      <Navigation />
    </div>
  );
}

function BadgeItem({ active, icon, label, color }: { active: boolean; icon: React.ReactNode; label: string; color: string }) {
  return (
    <div className={`flex flex-col items-center p-4 rounded-3xl transition-all ${active ? 'opacity-100 scale-100' : 'opacity-30 grayscale scale-95'}`}>
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3 shadow-md ${active ? color : 'bg-muted'}`}>
        {icon}
      </div>
      <span className="text-sm font-bold text-center leading-tight">{label}</span>
      {active && <CheckCircle2 className="h-4 w-4 text-primary mt-1" />}
    </div>
  );
}
