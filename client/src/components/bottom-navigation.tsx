import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, Gamepad2, Trophy, Users, User, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/games", icon: Gamepad2, label: "Games" },
  { path: "/challenges", icon: Trophy, label: "Challenges" },
  { path: "/friends", icon: Users, label: "Friends" },
  { path: "/profile", icon: User, label: "Profile" },
];

interface BottomNavigationProps {
  onQuickChallenge?: () => void;
}

export function BottomNavigation({ onQuickChallenge }: BottomNavigationProps) {
  const [location] = useLocation();

  return (
    <>
      <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-sm bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="flex justify-around py-3">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location === path;
            
            return (
              <Link key={path} href={path}>
                <button className={cn(
                  "flex flex-col items-center space-y-1 transition-colors",
                  isActive ? "text-primary" : "text-gray-400 hover:text-gray-600"
                )}>
                  <Icon className="w-5 h-5" />
                  <span className={cn(
                    "text-xs",
                    isActive && "font-semibold"
                  )}>
                    {label}
                  </span>
                  {label === "Challenges" && (
                    <div className="absolute -top-1 -right-2 w-3 h-3 bg-error rounded-full" />
                  )}
                </button>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Floating Action Button */}
      <Button
        onClick={onQuickChallenge}
        className="fixed bottom-24 right-6 w-16 h-16 gradient-primary rounded-full shadow-lg text-white text-xl transform transition-transform hover:scale-110 btn-active animate-bounce-slow z-40"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Bottom padding to account for fixed navigation */}
      <div className="h-20" />
    </>
  );
}
