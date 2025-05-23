import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BottomNavigation } from "@/components/bottom-navigation";
import { ProgressRing } from "@/components/progress-ring";
import { LevelCard } from "@/components/level-card";
import { FriendCard } from "@/components/friend-card";
import { AchievementCard } from "@/components/achievement-card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { LEVELS } from "@/lib/constants";
import { Bell, Trophy, Users, Coins, Flame } from "lucide-react";
import type { User, Level, Challenge, UserChallenge } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profileData } = useQuery({
    queryKey: ["/api/users/profile"],
  });

  const { data: activeChallenge } = useQuery({
    queryKey: ["/api/challenges/active"],
  });

  const { data: friends } = useQuery({
    queryKey: ["/api/friends"],
  });

  const { data: achievements } = useQuery({
    queryKey: ["/api/achievements"],
  });

  const { data: levels } = useQuery({
    queryKey: ["/api/levels"],
  });

  const updateProgress = useMutation({
    mutationFn: async ({ challengeId, progress }: { challengeId: number; progress: number }) => {
      return apiRequest("POST", `/api/challenges/${challengeId}/progress`, { progress });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/profile"] });
      toast({
        title: "Progress updated!",
        description: "Keep up the great work!",
      });
    },
  });

  if (!profileData?.user) {
    return <div>Loading...</div>;
  }

  const user: User = profileData.user;
  const userLevels: Level[] = levels || [];
  const currentLevel = userLevels.find(l => l.level === user.currentLevel);
  const nextLevel = userLevels.find(l => l.level === user.currentLevel + 1);

  const getCurrentLevelProgress = () => {
    if (!currentLevel || !nextLevel) return 100;
    const previousLevelXp = userLevels.find(l => l.level === user.currentLevel - 1)?.requiredXp || 0;
    const currentLevelXp = currentLevel.requiredXp - previousLevelXp;
    const userProgressXp = user.totalXp - previousLevelXp;
    return Math.min((userProgressXp / currentLevelXp) * 100, 100);
  };

  const handleContinueChallenge = () => {
    if (activeChallenge?.challenge) {
      const progress = Math.min(10, activeChallenge.challenge.targetValue - activeChallenge.currentProgress);
      updateProgress.mutate({
        challengeId: activeChallenge.challenge.id,
        progress,
      });
    }
  };

  const handleQuickChallenge = () => {
    toast({
      title: "Quick Challenge!",
      description: "Feature coming soon - create instant challenges!",
    });
  };

  const challengeProgress = activeChallenge ? 
    Math.min((activeChallenge.currentProgress / activeChallenge.challenge.targetValue) * 100, 100) : 0;

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="bg-dark text-white px-4 py-2 flex justify-between items-center text-sm">
        <span>9:41 AM</span>
        <div className="flex items-center space-x-1">
          <span>📶</span>
          <span>📶</span>
          <span>🔋</span>
        </div>
      </div>

      {/* Header */}
      <div className="gradient-primary px-6 py-4 text-white">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-white text-lg font-bold">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm opacity-90">Welcome back,</p>
              <p className="font-bold text-lg">{user.username}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-xs opacity-90">Streak</p>
              <p className="font-bold text-lg">{user.streak}🔥</p>
            </div>
            <button className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-error text-xs rounded-full w-5 h-5 flex items-center justify-center">3</span>
            </button>
          </div>
        </div>
        
        {/* Current Level Progress */}
        <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold">
              Level {user.currentLevel}: {currentLevel?.name || "Unknown"}
            </span>
            <span className="text-sm opacity-90">{user.totalXp.toLocaleString()} XP</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3 mb-2">
            <div 
              className="bg-accent h-3 rounded-full transition-all duration-500" 
              style={{ width: `${getCurrentLevelProgress()}%` }}
            />
          </div>
          <div className="flex justify-between text-xs opacity-90">
            <span>{user.totalXp.toLocaleString()} / {nextLevel?.requiredXp.toLocaleString() || "Max"} XP</span>
            {nextLevel && (
              <span>{(nextLevel.requiredXp - user.totalXp).toLocaleString()} XP to Level {nextLevel.level}</span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="gradient-success rounded-xl p-3 text-center border border-success/20">
            <Trophy className="w-5 h-5 text-success mx-auto mb-1" />
            <p className="font-bold text-lg text-success">{profileData.achievementCount || 0}</p>
            <p className="text-xs text-gray-600">Achievements</p>
          </div>
          <div className="gradient-secondary-light rounded-xl p-3 text-center border border-secondary/20">
            <Users className="w-5 h-5 text-secondary mx-auto mb-1" />
            <p className="font-bold text-lg text-secondary">{profileData.friendCount || 0}</p>
            <p className="text-xs text-gray-600">Friends</p>
          </div>
          <div className="gradient-accent rounded-xl p-3 text-center border border-accent/30">
            <Coins className="w-5 h-5 text-warning mx-auto mb-1" />
            <p className="font-bold text-lg text-warning">{user.coins.toLocaleString()}</p>
            <p className="text-xs text-gray-600">Coins</p>
          </div>
        </div>
      </div>

      {/* Level Progress */}
      <div className="px-6 py-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-dark">Your Journey</h2>
          <button className="text-primary font-semibold text-sm">View All</button>
        </div>
        
        <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
          {userLevels.slice(0, 4).map((level) => (
            <LevelCard
              key={level.id}
              level={level}
              userXp={user.totalXp}
              currentLevel={user.currentLevel}
              isActive={level.level === user.currentLevel}
            />
          ))}
        </div>
      </div>

      {/* Today's Challenge */}
      {activeChallenge && (
        <div className="px-6 py-4">
          <h2 className="text-xl font-bold text-dark mb-4">Today's Challenge</h2>
          <div className="gradient-secondary rounded-2xl p-6 text-white shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg">{activeChallenge.challenge.name}</h3>
                <p className="text-sm opacity-90">{activeChallenge.challenge.description}</p>
              </div>
              <div className="bg-white/20 rounded-full p-3">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <ProgressRing 
                progress={challengeProgress} 
                size={64}
                className="text-white"
              >
                <span className="font-bold text-lg">{activeChallenge.currentProgress}</span>
              </ProgressRing>
              
              <div className="text-right">
                <p className="text-2xl font-bold">+{activeChallenge.challenge.rewardXp} XP</p>
                <p className="text-sm opacity-90">Reward</p>
              </div>
            </div>
            
            <Button
              onClick={handleContinueChallenge}
              disabled={updateProgress.isPending || activeChallenge.completed}
              className="w-full bg-white text-secondary hover:bg-gray-100 font-bold py-3 rounded-xl mt-4 shadow-lg btn-active"
            >
              {activeChallenge.completed ? "Completed!" : "Continue Challenge"}
            </Button>
          </div>
        </div>
      )}

      {/* Friends Section */}
      {friends && friends.length > 0 && (
        <div className="px-6 py-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-dark">Friends & Challenges</h2>
            <button className="text-primary font-semibold text-sm">Invite</button>
          </div>
          
          <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar">
            {friends.slice(0, 3).map((friendship: any) => (
              <FriendCard
                key={friendship.friend.id}
                friend={friendship.friend}
                onChallenge={(friendId) => {
                  toast({
                    title: "Challenge sent!",
                    description: `Challenge sent to ${friendship.friend.username}`,
                  });
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Recent Achievements */}
      {achievements && achievements.length > 0 && (
        <div className="px-6 py-4">
          <h2 className="text-xl font-bold text-dark mb-4">Recent Achievements</h2>
          <div className="grid grid-cols-2 gap-3">
            {achievements.slice(0, 4).map((userAchievement: any, index: number) => (
              <AchievementCard
                key={userAchievement.achievement.id}
                achievement={userAchievement.achievement}
                unlocked={true}
                className={`animate-float`}
                style={{ animationDelay: `${index * 0.5}s` } as any}
              />
            ))}
          </div>
        </div>
      )}

      <BottomNavigation onQuickChallenge={handleQuickChallenge} />
    </div>
  );
}
