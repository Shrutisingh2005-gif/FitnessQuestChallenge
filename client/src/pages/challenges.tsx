import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Trophy, Clock, Star, Users, Target, Flame } from "lucide-react";
import type { UserChallenge, Challenge, FriendChallenge } from "@shared/schema";

export default function Challenges() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: userChallenges } = useQuery({
    queryKey: ["/api/challenges"],
  });

  const { data: friendChallenges } = useQuery({
    queryKey: ["/api/friend-challenges"],
  });

  const updateProgress = useMutation({
    mutationFn: async ({ challengeId, progress }: { challengeId: number; progress: number }) => {
      return apiRequest("POST", `/api/challenges/${challengeId}/progress`, { progress });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/profile"] });
      toast({
        title: "Progress updated!",
        description: "Great work! Keep it up!",
      });
    },
  });

  const handleAddProgress = (challengeId: number, maxProgress: number, currentProgress: number) => {
    const remainingProgress = maxProgress - currentProgress;
    const progressToAdd = Math.min(10, remainingProgress);
    
    updateProgress.mutate({
      challengeId,
      progress: progressToAdd,
    });
  };

  const getDifficultyColor = (type: string) => {
    switch (type) {
      case "daily":
        return "bg-success text-white";
      case "weekly":
        return "bg-warning text-white";
      case "friend":
        return "bg-secondary text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "daily":
        return Target;
      case "weekly":
        return Flame;
      case "friend":
        return Users;
      default:
        return Trophy;
    }
  };

  return (
    <div className="mobile-container">
      {/* Header */}
      <div className="gradient-primary px-6 py-6 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Challenges</h1>
            <p className="text-sm opacity-90">Push your limits and grow stronger</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <Tabs defaultValue="my-challenges" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="my-challenges">My Challenges</TabsTrigger>
            <TabsTrigger value="friend-challenges">Friend Challenges</TabsTrigger>
          </TabsList>

          <TabsContent value="my-challenges" className="space-y-4 mt-6">
            {userChallenges && userChallenges.length > 0 ? (
              userChallenges.map((userChallenge: UserChallenge & { challenge: Challenge }) => {
                const progress = Math.min((userChallenge.currentProgress / userChallenge.challenge.targetValue) * 100, 100);
                const TypeIcon = getTypeIcon(userChallenge.challenge.type);

                return (
                  <Card key={userChallenge.id} className="shadow-lg border-0">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <TypeIcon className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg text-dark">{userChallenge.challenge.name}</CardTitle>
                            <p className="text-sm text-gray-600">{userChallenge.challenge.description}</p>
                          </div>
                        </div>
                        <Badge className={getDifficultyColor(userChallenge.challenge.type)}>
                          {userChallenge.challenge.type}
                        </Badge>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Target className="w-4 h-4" />
                            <span>{userChallenge.currentProgress}/{userChallenge.challenge.targetValue}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-warning" />
                            <span>{userChallenge.challenge.rewardXp} XP</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className="text-warning">🪙</span>
                            <span>{userChallenge.challenge.rewardCoins}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-700">Progress</span>
                          <span className="text-sm text-gray-600">{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-3" />
                      </div>

                      <Button
                        onClick={() => handleAddProgress(
                          userChallenge.challenge.id,
                          userChallenge.challenge.targetValue,
                          userChallenge.currentProgress
                        )}
                        disabled={userChallenge.completed || updateProgress.isPending}
                        className={`w-full font-semibold py-3 rounded-xl btn-active ${
                          userChallenge.completed
                            ? "bg-success hover:bg-success/90 text-white"
                            : "bg-primary hover:bg-primary/90 text-white"
                        }`}
                      >
                        {userChallenge.completed ? "Completed! ✓" : "Add Progress"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card className="shadow-lg border-0">
                <CardContent className="p-6 text-center">
                  <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Active Challenges</h3>
                  <p className="text-gray-500">Complete your current level to unlock new challenges!</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="friend-challenges" className="space-y-4 mt-6">
            {friendChallenges && friendChallenges.length > 0 ? (
              friendChallenges.map((friendChallenge: any) => {
                const isChallenger = friendChallenge.challengerId === friendChallenge.challenger.id;
                const myProgress = isChallenger ? friendChallenge.challengerProgress : friendChallenge.challengedProgress;
                const opponentProgress = isChallenger ? friendChallenge.challengedProgress : friendChallenge.challengerProgress;
                const opponent = isChallenger ? friendChallenge.challenged : friendChallenge.challenger;
                
                const myProgressPercent = Math.min((myProgress / friendChallenge.challenge.targetValue) * 100, 100);
                const opponentProgressPercent = Math.min((opponentProgress / friendChallenge.challenge.targetValue) * 100, 100);

                return (
                  <Card key={friendChallenge.id} className="shadow-lg border-0">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg text-dark">{friendChallenge.challenge.name}</CardTitle>
                          <p className="text-sm text-gray-600">vs {opponent.username}</p>
                        </div>
                        <Badge className="bg-secondary text-white">
                          {friendChallenge.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-gray-700">You</span>
                            <span className="text-sm text-gray-600">{myProgress}/{friendChallenge.challenge.targetValue}</span>
                          </div>
                          <Progress value={myProgressPercent} className="h-2" />
                        </div>
                        
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-gray-700">{opponent.username}</span>
                            <span className="text-sm text-gray-600">{opponentProgress}/{friendChallenge.challenge.targetValue}</span>
                          </div>
                          <Progress value={opponentProgressPercent} className="h-2 bg-gray-200" />
                        </div>
                      </div>

                      {friendChallenge.status === "active" && (
                        <Button
                          onClick={() => {
                            toast({
                              title: "Challenge Progress",
                              description: "Friend challenge progress tracking coming soon!",
                            });
                          }}
                          className="w-full bg-secondary hover:bg-secondary/90 text-white font-semibold py-3 rounded-xl mt-4 btn-active"
                        >
                          Update Progress
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card className="shadow-lg border-0">
                <CardContent className="p-6 text-center">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Friend Challenges</h3>
                  <p className="text-gray-500">Challenge your friends to make fitness more fun!</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <BottomNavigation />
    </div>
  );
}
