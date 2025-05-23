import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AchievementCard } from "@/components/achievement-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useLogout } from "@/lib/auth";
import { LEVELS } from "@/lib/constants";
import { 
  User, 
  Trophy, 
  Target, 
  Users, 
  Coins, 
  Flame, 
  Star, 
  Crown,
  LogOut,
  Settings,
  Calendar,
  TrendingUp
} from "lucide-react";
import { useLocation } from "wouter";
import type { User as UserType } from "@shared/schema";

export default function Profile() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const logout = useLogout();
  const queryClient = useQueryClient();

  const { data: profileData } = useQuery({
    queryKey: ["/api/users/profile"],
  });

  const { data: achievements } = useQuery({
    queryKey: ["/api/achievements"],
  });

  const { data: leaderboard } = useQuery({
    queryKey: ["/api/leaderboard"],
  });

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      toast({
        title: "Logged out successfully",
        description: "See you next time!",
      });
      setLocation("/login");
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!profileData?.user) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <User className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const user: UserType = profileData.user;
  const currentLevel = LEVELS.find(l => l.id === user.currentLevel) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.id === user.currentLevel + 1);
  
  const getCurrentLevelProgress = () => {
    if (!nextLevel) return 100;
    const previousLevelXp = LEVELS.find(l => l.id === user.currentLevel - 1)?.requiredXp || 0;
    const currentLevelXp = currentLevel.requiredXp - previousLevelXp;
    const userProgressXp = user.totalXp - previousLevelXp;
    return Math.min((userProgressXp / currentLevelXp) * 100, 100);
  };

  const getGlobalRank = () => {
    if (!leaderboard) return "...";
    const userIndex = leaderboard.findIndex((u: UserType) => u.id === user.id);
    return userIndex !== -1 ? userIndex + 1 : "Unranked";
  };

  const getDaysActive = () => {
    if (!user.createdAt) return 0;
    const createdDate = new Date(user.createdAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - createdDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="mobile-container">
      {/* Header */}
      <div className="gradient-primary px-6 py-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Profile</h1>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              onClick={() => {
                toast({
                  title: "Settings",
                  description: "Settings page coming soon!",
                });
              }}
            >
              <Settings className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              onClick={handleLogout}
              disabled={logout.isPending}
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Profile Header */}
        <div className="text-center mb-6">
          <Avatar className="w-20 h-20 mx-auto mb-4 border-4 border-white/30">
            <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
              {user.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h2 className="text-2xl font-bold mb-1">{user.username}</h2>
          <div className="flex items-center justify-center space-x-2 mb-3">
            <Badge className="bg-white/20 text-white border-0">
              {currentLevel.icon} Level {user.currentLevel}
            </Badge>
            <Badge className="bg-white/20 text-white border-0">
              Rank #{getGlobalRank()}
            </Badge>
          </div>
          
          {/* Level Progress */}
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold">{currentLevel.name}</span>
              <span className="text-sm opacity-90">{user.totalXp.toLocaleString()} XP</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3 mb-2">
              <div 
                className="bg-accent h-3 rounded-full transition-all duration-500" 
                style={{ width: `${getCurrentLevelProgress()}%` }}
              />
            </div>
            <div className="flex justify-between text-xs opacity-90">
              <span>{getCurrentLevelProgress().toFixed(1)}% Complete</span>
              {nextLevel && (
                <span>{(nextLevel.requiredXp - user.totalXp).toLocaleString()} XP to {nextLevel.name}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="gradient-primary-light border border-primary/20">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-2">
                <Flame className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-primary">{user.streak}</p>
              <p className="text-sm text-gray-600">Day Streak</p>
            </CardContent>
          </Card>

          <Card className="gradient-accent border border-accent/30">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center mx-auto mb-2">
                <Coins className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-warning">{user.coins.toLocaleString()}</p>
              <p className="text-sm text-gray-600">Coins</p>
            </CardContent>
          </Card>

          <Card className="gradient-success border border-success/30">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-success rounded-full flex items-center justify-center mx-auto mb-2">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-success">{profileData.achievementCount || 0}</p>
              <p className="text-sm text-gray-600">Achievements</p>
            </CardContent>
          </Card>

          <Card className="gradient-secondary-light border border-secondary/20">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-2">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-secondary">{getDaysActive()}</p>
              <p className="text-sm text-gray-600">Days Active</p>
            </CardContent>
          </Card>
        </div>

        {/* Level Journey */}
        <Card className="shadow-lg border-0 mb-6">
          <CardHeader>
            <CardTitle className="text-lg text-dark flex items-center space-x-2">
              <Crown className="w-5 h-5 text-warning" />
              <span>Level Journey</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {LEVELS.map((level, index) => {
                const isCompleted = user.currentLevel > level.id;
                const isCurrent = user.currentLevel === level.id;
                const isLocked = user.currentLevel < level.id;

                return (
                  <div key={level.id} className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      isCompleted 
                        ? "bg-success text-white" 
                        : isCurrent 
                        ? "bg-primary text-white" 
                        : "bg-gray-300 text-gray-500"
                    }`}>
                      {isCompleted ? "✓" : level.id}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm">{level.name}</span>
                        <span className="text-xs">{level.icon}</span>
                        {isCurrent && (
                          <Badge variant="secondary" className="text-xs">Current</Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600">{level.requiredXp.toLocaleString()} XP required</p>
                    </div>
                    {isCurrent && (
                      <div className="text-right">
                        <p className="text-xs text-primary font-semibold">
                          {getCurrentLevelProgress().toFixed(1)}%
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        {achievements && achievements.length > 0 && (
          <Card className="shadow-lg border-0 mb-6">
            <CardHeader>
              <CardTitle className="text-lg text-dark flex items-center space-x-2">
                <Star className="w-5 h-5 text-warning" />
                <span>Achievements ({achievements.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {achievements.map((userAchievement: any, index: number) => (
                  <AchievementCard
                    key={userAchievement.achievement.id}
                    achievement={userAchievement.achievement}
                    unlocked={true}
                    className="animate-float"
                    style={{ animationDelay: `${index * 0.2}s` } as any}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity */}
        <Card className="shadow-lg border-0 mb-6">
          <CardHeader>
            <CardTitle className="text-lg text-dark flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-success" />
              <span>Activity Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total XP Earned</span>
                <span className="font-semibold text-primary">{user.totalXp.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Current Streak</span>
                <span className="font-semibold text-warning">{user.streak} days 🔥</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Friends Connected</span>
                <span className="font-semibold text-secondary">{profileData.friendCount || 0}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Member Since</span>
                <span className="font-semibold text-dark">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Recently"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard Preview */}
        {leaderboard && leaderboard.length > 0 && (
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-lg text-dark flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-warning" />
                <span>Global Leaderboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboard.slice(0, 5).map((leaderUser: UserType, index: number) => {
                  const isCurrentUser = leaderUser.id === user.id;
                  
                  return (
                    <div 
                      key={leaderUser.id}
                      className={`flex items-center space-x-3 p-2 rounded-lg ${
                        isCurrentUser ? "bg-primary/10 border border-primary/20" : ""
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        index === 0 
                          ? "bg-warning text-white" 
                          : index === 1 
                          ? "bg-gray-400 text-white"
                          : index === 2
                          ? "bg-amber-600 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}>
                        {index + 1}
                      </div>
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className={`text-sm font-semibold ${
                          isCurrentUser ? "bg-primary text-white" : "bg-gray-200"
                        }`}>
                          {leaderUser.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className={`font-semibold text-sm ${isCurrentUser ? "text-primary" : "text-dark"}`}>
                          {leaderUser.username} {isCurrentUser && "(You)"}
                        </p>
                        <p className="text-xs text-gray-600">{leaderUser.totalXp.toLocaleString()} XP</p>
                      </div>
                      {index < 3 && (
                        <span className="text-lg">
                          {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
