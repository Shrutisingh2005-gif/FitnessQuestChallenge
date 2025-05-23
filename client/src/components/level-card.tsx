import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Lock, Sword } from "lucide-react";

interface LevelCardProps {
  level: {
    id: number;
    name: string;
    description: string;
    requiredXp: number;
    level: number;
  };
  userXp: number;
  currentLevel: number;
  isActive?: boolean;
}

export function LevelCard({ level, userXp, currentLevel, isActive }: LevelCardProps) {
  const isCompleted = currentLevel > level.level;
  const isLocked = currentLevel < level.level;
  const progress = isActive ? Math.min((userXp / level.requiredXp) * 100, 100) : 0;

  const getIcon = () => {
    if (isCompleted) {
      return <CheckCircle className="w-6 h-6 text-white" />;
    } else if (isLocked) {
      return <Lock className="w-6 h-6 text-gray-500" />;
    } else {
      return <Sword className="w-6 h-6 text-white" />;
    }
  };

  const getIconBg = () => {
    if (isCompleted) return "bg-success";
    if (isLocked) return "bg-gray-300";
    return "gradient-primary";
  };

  const getCardStyle = () => {
    if (isActive) return "gradient-primary-light border-2 border-primary/30";
    if (isCompleted) return "bg-white border border-gray-100";
    return "bg-gray-50 border border-gray-200 opacity-60";
  };

  const getProgressColor = () => {
    if (isCompleted) return "bg-success";
    if (isActive) return "gradient-primary";
    return "bg-gray-300";
  };

  return (
    <div className={cn(
      "flex items-center space-x-4 rounded-xl p-4 shadow-sm",
      getCardStyle()
    )}>
      <div className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center shadow-lg",
        getIconBg(),
        isActive && "animate-pulse-slow"
      )}>
        {getIcon()}
      </div>
      
      <div className="flex-1">
        <h3 className={cn(
          "font-semibold",
          isLocked ? "text-gray-600" : "text-dark"
        )}>
          Level {level.level}: {level.name}
        </h3>
        <p className={cn(
          "text-sm",
          isLocked ? "text-gray-500" : "text-gray-600"
        )}>
          {level.description}
        </p>
        
        <div className="flex items-center mt-1">
          <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
            <div 
              className={cn("h-2 rounded-full transition-all duration-500", getProgressColor())}
              style={{ width: `${isCompleted ? 100 : progress}%` }}
            />
          </div>
          <span className={cn(
            "text-xs font-semibold",
            isCompleted ? "text-success" : isActive ? "text-primary" : "text-gray-500"
          )}>
            {isCompleted ? "100%" : isLocked ? "Locked" : `${Math.round(progress)}%`}
          </span>
        </div>
      </div>
      
      <div className="text-right">
        <div className={cn(
          "rounded-lg px-2 py-1",
          isCompleted ? "bg-success/10" : isActive ? "bg-primary/10" : "bg-gray-100"
        )}>
          <span className={cn(
            "text-xs font-semibold",
            isCompleted ? "text-success" : isActive ? "text-primary" : "text-gray-500"
          )}>
            {isCompleted ? `+${level.requiredXp} XP` : isActive ? "ACTIVE" : "LOCKED"}
          </span>
        </div>
      </div>
    </div>
  );
}
