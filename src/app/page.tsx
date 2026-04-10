import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Pencil, Puzzle, BookOpen, Award, Volume2 } from "lucide-react";

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 md:pt-16 pb-24">
      <header className="text-center mb-12">
        <div className="inline-block p-4 bg-secondary rounded-full mb-4 animate-bounce-subtle">
           <Volume2 className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl font-bold text-primary mb-2">Nudi Kid</h1>
        <p className="text-xl text-muted-foreground font-medium">Learn Kannada the fun way!</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/learn/characters">
          <Card className="group border-none shadow-lg hover:shadow-xl transition-all cursor-pointer bg-white overflow-hidden rounded-3xl h-full">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="p-5 bg-primary/10 rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors">
                <Pencil className="h-10 w-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">Character Canvas</h2>
                <p className="text-muted-foreground">Practice tracing vowels & consonants</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/learn/syllables">
          <Card className="group border-none shadow-lg hover:shadow-xl transition-all cursor-pointer bg-white overflow-hidden rounded-3xl h-full">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="p-5 bg-accent/20 rounded-2xl group-hover:bg-accent transition-colors">
                <Puzzle className="h-10 w-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">Syllable Builder</h2>
                <p className="text-muted-foreground">Mix & match to make sounds</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/learn/words">
          <Card className="group border-none shadow-lg hover:shadow-xl transition-all cursor-pointer bg-white overflow-hidden rounded-3xl h-full">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="p-5 bg-blue-100 rounded-2xl group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <BookOpen className="h-10 w-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">Word Discovery</h2>
                <p className="text-muted-foreground">Learn basic words with AI help</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/journey">
          <Card className="group border-none shadow-lg hover:shadow-xl transition-all cursor-pointer bg-white overflow-hidden rounded-3xl h-full">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="p-5 bg-orange-100 rounded-2xl group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <Award className="h-10 w-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">My Journey</h2>
                <p className="text-muted-foreground">See how much you've learned!</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <Navigation />
    </div>
  );
}
