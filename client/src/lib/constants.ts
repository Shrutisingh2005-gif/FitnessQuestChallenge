export const LEVELS = [
  { id: 1, name: "Beginner", description: "Basic challenges completed", requiredXp: 500, icon: "🌱" },
  { id: 2, name: "Explorer", description: "Cardio challenges mastered", requiredXp: 1250, icon: "🗺️" },
  { id: 3, name: "Warrior", description: "Strength training focus", requiredXp: 2500, icon: "⚔️" },
  { id: 4, name: "Champion", description: "Advanced endurance training", requiredXp: 4000, icon: "🏆" },
  { id: 5, name: "Legend", description: "Elite fitness mastery", requiredXp: 6000, icon: "⭐" },
  { id: 6, name: "Master", description: "Ultimate fitness achievement", requiredXp: 10000, icon: "👑" },
];

export const CHALLENGE_TYPES = {
  DAILY: "daily",
  WEEKLY: "weekly",
  FRIEND: "friend",
} as const;

export const ACHIEVEMENT_TYPES = {
  STREAK: "streak",
  XP: "xp",
  FRIENDS: "friends",
  CHALLENGES: "challenges",
} as const;

export const ACHIEVEMENT_ICONS = {
  medal: "🏅",
  heart: "❤️",
  fire: "🔥",
  users: "👥",
  star: "⭐",
  trophy: "🏆",
  sword: "⚔️",
  shield: "🛡️",
  crown: "👑",
  diamond: "💎",
} as const;
