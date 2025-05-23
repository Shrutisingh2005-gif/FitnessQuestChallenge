import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Flame } from "lucide-react";
import type { User } from "@shared/schema";

interface FriendCardProps {
  friend: User;
  onChallenge?: (friendId: number) => void;
}

export function FriendCard({ friend, onChallenge }: FriendCardProps) {
  const getCurrentLevel = (xp: number) => {
    if (xp < 500) return 1;
    if (xp < 1250) return 2;
    if (xp < 2500) return 3;
    if (xp < 4000) return 4;
    if (xp < 6000) return 5;
    return 6;
  };

  const level = getCurrentLevel(friend.totalXp);

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center space-x-4">
      <div className="relative">
        <Avatar className="w-12 h-12">
          <AvatarFallback className="bg-primary text-white font-semibold">
            {friend.username.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success rounded-full border-2 border-white flex items-center justify-center">
          <span className="text-white text-xs font-bold">{level}</span>
        </div>
      </div>
      
      <div className="flex-1">
        <h3 className="font-semibold text-dark">{friend.username}</h3>
        <p className="text-sm text-gray-600">Level {level} • {friend.totalXp.toLocaleString()} XP</p>
        <div className="flex items-center mt-1">
          <Flame className="w-3 h-3 text-warning mr-1" />
          <span className="text-xs text-gray-600">{friend.streak} day streak</span>
        </div>
      </div>
      
      <Button 
        onClick={() => onChallenge?.(friend.id)}
        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-semibold btn-active"
      >
        Challenge
      </Button>
    </div>
  );
}
