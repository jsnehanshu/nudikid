"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pencil, Puzzle, BookOpen, Award, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/learn/characters", label: "Trace", icon: Pencil },
  { href: "/learn/syllables", label: "Build", icon: Puzzle },
  { href: "/learn/words", label: "Words", icon: BookOpen },
  { href: "/journey", label: "Badges", icon: Award },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border p-2 md:relative md:border-t-0 md:bg-transparent md:flex md:justify-center">
      <div className="flex justify-around items-center max-w-lg mx-auto w-full gap-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-2xl transition-all flex-1",
                isActive 
                  ? "bg-primary text-white scale-110 shadow-lg" 
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              <item.icon className={cn("h-6 w-6", isActive ? "animate-bounce-subtle" : "")} />
              <span className="text-[10px] font-medium mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
