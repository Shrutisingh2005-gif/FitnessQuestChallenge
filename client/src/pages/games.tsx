import { useState } from "react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Gamepad2, Dumbbell, Heart, Zap, Clock, Star } from "lucide-react";

const fitnessGames = [
  {
    id: 1,
    name: "Push-Up Challenge",
    description: "See how many push-ups you can do in 2 minutes",
    difficulty: "Beginner",
    duration: 2,
    xpReward: 150,
    coinsReward: 25,
    icon: Dumbbell,
    color: "text-primary",
    bgColor: "bg-primary/10",
    category: "Strength",
  },
  {
    id: 2,
    name: "Cardio Burst",
    description: "High-intensity interval training session",
    difficulty: "Intermediate",
    duration: 10,
    xpReward: 300,
    coinsReward: 50,
    icon: Heart,
    color: "text-error",
    bgColor: "bg-error/10",
    category: "Cardio",
  },
  {
    id: 3,
    name: "Flexibility Flow",
    description: "Guided stretching and yoga routine",
    difficulty: "Beginner",
    duration: 15,
    xpReward: 200,
    coinsReward: 35,
    icon: Zap,
    color: "text-secondary",
    bgColor: "bg-secondary/10",
    category: "Flexibility",
  },
  {
    id: 4,
    name: "Endurance Test",
    description: "Test your stamina with this challenging workout",
    difficulty: "Advanced",
    duration: 20,
    xpReward: 500,
    coinsReward: 100,
    icon: Star,
    color: "text-warning",
    bgColor: "bg-warning/10",
    category: "Endurance",
  },
];

const categories = ["All", "Strength", "Cardio", "Flexibility", "Endurance"];

export default function Games() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [gameProgress, setGameProgress] = useState<Record<number, number>>({});

  const filteredGames = selectedCategory === "All" 
    ? fitnessGames 
    : fitnessGames.filter(game => game.category === selectedCategory);

  const handleStartGame = (gameId: number) => {
    setGameProgress(prev => ({ ...prev, [gameId]: 0 }));
    toast({
      title: "Game Started!",
      description: "Good luck with your workout!",
    });

    // Simulate game progress
    const interval = setInterval(() => {
      setGameProgress(prev => {
        const currentProgress = prev[gameId] || 0;
        const newProgress = Math.min(currentProgress + 10, 100);
        
        if (newProgress >= 100) {
          clearInterval(interval);
          const game = fitnessGames.find(g => g.id === gameId);
          toast({
            title: "Game Completed! 🎉",
            description: `You earned ${game?.xpReward} XP and ${game?.coinsReward} coins!`,
          });
        }
        
        return { ...prev, [gameId]: newProgress };
      });
    }, 500);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-success text-white";
      case "Intermediate":
        return "bg-warning text-white";
      case "Advanced":
        return "bg-error text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="mobile-container">
      {/* Header */}
      <div className="gradient-primary px-6 py-6 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Fitness Games</h1>
            <p className="text-sm opacity-90">Turn your workout into play</p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="px-6 py-4">
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className={`whitespace-nowrap ${
                selectedCategory === category 
                  ? "bg-primary text-white" 
                  : "text-gray-600 border-gray-300"
              }`}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Games Grid */}
      <div className="px-6 pb-24 space-y-4">
        {filteredGames.map((game) => {
          const Icon = game.icon;
          const progress = gameProgress[game.id] || 0;
          const isPlaying = progress > 0 && progress < 100;
          const isCompleted = progress >= 100;

          return (
            <Card key={game.id} className="shadow-lg border-0 overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${game.bgColor}`}>
                      <Icon className={`w-6 h-6 ${game.color}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-dark">{game.name}</CardTitle>
                      <p className="text-sm text-gray-600">{game.description}</p>
                    </div>
                  </div>
                  <Badge className={getDifficultyColor(game.difficulty)}>
                    {game.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{game.duration} min</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-warning" />
                      <span>{game.xpReward} XP</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="text-warning">🪙</span>
                      <span>{game.coinsReward}</span>
                    </div>
                  </div>
                </div>

                {isPlaying && (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">Progress</span>
                      <span className="text-sm text-gray-600">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                )}

                <Button
                  onClick={() => handleStartGame(game.id)}
                  disabled={isPlaying}
                  className={`w-full font-semibold py-3 rounded-xl btn-active ${
                    isCompleted
                      ? "bg-success hover:bg-success/90 text-white"
                      : isPlaying
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-primary hover:bg-primary/90 text-white"
                  }`}
                >
                  {isCompleted 
                    ? "Completed! ✓" 
                    : isPlaying 
                    ? "In Progress..." 
                    : "Start Game"
                  }
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <BottomNavigation />
    </div>
  );
}
