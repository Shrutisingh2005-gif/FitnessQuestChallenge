import { db } from "./db";
import { levels, challenges, achievements } from "@shared/schema";

export async function initializeDatabase() {
  try {
    // Create tables if they don't exist
    console.log("Initializing database with fitness data...");
    
    // Initialize levels
    const levelData = [
      { level: 1, name: "Beginner", description: "Basic challenges completed", requiredXp: 500, rewardCoins: 100 },
      { level: 2, name: "Explorer", description: "Cardio challenges mastered", requiredXp: 1250, rewardCoins: 200 },
      { level: 3, name: "Warrior", description: "Strength training focus", requiredXp: 2500, rewardCoins: 300 },
      { level: 4, name: "Champion", description: "Advanced endurance training", requiredXp: 4000, rewardCoins: 400 },
      { level: 5, name: "Legend", description: "Elite fitness mastery", requiredXp: 6000, rewardCoins: 500 },
      { level: 6, name: "Master", description: "Ultimate fitness achievement", requiredXp: 10000, rewardCoins: 1000 },
    ];

    // Check if levels already exist
    const existingLevels = await db.select().from(levels).limit(1);
    if (existingLevels.length === 0) {
      await db.insert(levels).values(levelData);
      console.log("✓ Fitness levels initialized");
    }

    // Initialize challenges
    const challengeData = [
      { name: "Push-Up Power", description: "Complete 50 push-ups", type: "daily", targetValue: 50, rewardXp: 200, rewardCoins: 50, levelId: 1 },
      { name: "Cardio Crusher", description: "Run for 30 minutes", type: "daily", targetValue: 30, rewardXp: 300, rewardCoins: 75, levelId: 2 },
      { name: "Strength Builder", description: "Complete 100 squats", type: "daily", targetValue: 100, rewardXp: 250, rewardCoins: 60, levelId: 3 },
      { name: "Endurance Test", description: "Exercise for 60 minutes", type: "weekly", targetValue: 60, rewardXp: 500, rewardCoins: 125, levelId: 4 },
      { name: "Elite Challenge", description: "Complete 200 burpees", type: "weekly", targetValue: 200, rewardXp: 750, rewardCoins: 200, levelId: 5 },
      { name: "Master's Trial", description: "Complete ultimate workout", type: "weekly", targetValue: 1, rewardXp: 1000, rewardCoins: 300, levelId: 6 },
    ];

    const existingChallenges = await db.select().from(challenges).limit(1);
    if (existingChallenges.length === 0) {
      await db.insert(challenges).values(challengeData);
      console.log("✓ Fitness challenges initialized");
    }

    // Initialize achievements
    const achievementData = [
      { name: "First Week", description: "Complete 7 days", icon: "medal", type: "streak", requirement: 7, rewardXp: 100, rewardCoins: 25 },
      { name: "Cardio King", description: "50 cardio sessions", icon: "heart", type: "challenges", requirement: 50, rewardXp: 250, rewardCoins: 50 },
      { name: "Hot Streak", description: "7 day streak", icon: "fire", type: "streak", requirement: 7, rewardXp: 150, rewardCoins: 30 },
      { name: "Social Fit", description: "Add 5 friends", icon: "users", type: "friends", requirement: 5, rewardXp: 200, rewardCoins: 40 },
      { name: "XP Master", description: "Earn 5000 XP", icon: "star", type: "xp", requirement: 5000, rewardXp: 500, rewardCoins: 100 },
    ];

    const existingAchievements = await db.select().from(achievements).limit(1);
    if (existingAchievements.length === 0) {
      await db.insert(achievements).values(achievementData);
      console.log("✓ Fitness achievements initialized");
    }

    console.log("🚀 Database initialization complete!");
    return true;
  } catch (error) {
    console.error("Database initialization failed:", error);
    return false;
  }
}