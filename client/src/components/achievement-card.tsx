import { cn } from "@/lib/utils";
import { ACHIEVEMENT_ICONS } from "@/lib/constants";

interface AchievementCardProps {
  achievement: {
    id: number;
    name: string;
    description: string;
    icon: string;
    rewardXp: number;
  };
  unlocked?: boolean;
  className?: string;
}

export function AchievementCard({ achievement, unlocked = true, className }: AchievementCardProps) {
  const getGradientClass = () => {
    switch (achievement.icon) {
      case "medal":
        return "gradient-accent border-accent/30";
      case "heart":
        return "gradient-success border-success/30";
      case "fire":
        return "gradient-primary-light border-primary/30";
      case "users":
        return "gradient-secondary-light border-secondary/30";
      default:
        return "gradient-accent border-accent/30";
    }
  };

  const getIconBg = () => {
    switch (achievement.icon) {
      case "medal":
        return "bg-accent";
      case "heart":
        return "bg-success";
      case "fire":
        return "bg-primary";
      case "users":
        return "bg-secondary";
      default:
        return "bg-accent";
    }
  };

  const iconEmoji = ACHIEVEMENT_ICONS[achievement.icon as keyof typeof ACHIEVEMENT_ICONS] || "🏅";

  return (
    <div className={cn(
      "rounded-xl p-4 text-center border transform transition-transform btn-active",
      unlocked ? getGradientClass() : "bg-gray-100 border-gray-200 opacity-50",
      className
    )}>
      <div className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 shadow-lg animate-float",
        unlocked ? getIconBg() : "bg-gray-300"
      )}>
        <span className="text-white text-lg">{iconEmoji}</span>
      </div>
      
      <h3 className={cn(
        "font-bold text-sm",
        unlocked ? "text-dark" : "text-gray-500"
      )}>
        {achievement.name}
      </h3>
      
      <p className={cn(
        "text-xs",
        unlocked ? "text-gray-600" : "text-gray-400"
      )}>
        {achievement.description}
      </p>
      
      <div className="mt-2">
        <span className={cn(
          "text-xs font-semibold px-2 py-1 rounded-full",
          unlocked 
            ? `${getIconBg().replace("bg-", "bg-")}/20 ${getIconBg().replace("bg-", "text-")}`
            : "bg-gray-200 text-gray-500"
        )}>
          +{achievement.rewardXp} XP
        </span>
      </div>
    </div>
  );
}
