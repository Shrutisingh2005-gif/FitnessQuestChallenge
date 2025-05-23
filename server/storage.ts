import {
  users,
  levels,
  userLevelProgress,
  challenges,
  userChallenges,
  friendships,
  friendChallenges,
  achievements,
  userAchievements,
  type User,
  type InsertUser,
  type Level,
  type InsertLevel,
  type Challenge,
  type InsertChallenge,
  type UserChallenge,
  type InsertUserChallenge,
  type Friendship,
  type InsertFriendship,
  type FriendChallenge,
  type InsertFriendChallenge,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type InsertUserAchievement,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Level operations
  getAllLevels(): Promise<Level[]>;
  getLevel(id: number): Promise<Level | undefined>;
  createLevel(level: InsertLevel): Promise<Level>;

  // Challenge operations
  getAllChallenges(): Promise<Challenge[]>;
  getChallengesByLevel(levelId: number): Promise<Challenge[]>;
  getChallenge(id: number): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;

  // User challenge operations
  getUserChallenges(userId: number): Promise<(UserChallenge & { challenge: Challenge })[]>;
  getUserActiveChallenge(userId: number): Promise<(UserChallenge & { challenge: Challenge }) | undefined>;
  createUserChallenge(userChallenge: InsertUserChallenge): Promise<UserChallenge>;
  updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined>;

  // Friendship operations
  getFriends(userId: number): Promise<(Friendship & { friend: User })[]>;
  getPendingFriendRequests(userId: number): Promise<(Friendship & { requester: User })[]>;
  createFriendship(friendship: InsertFriendship): Promise<Friendship>;
  updateFriendship(id: number, status: string): Promise<Friendship | undefined>;

  // Friend challenge operations
  getFriendChallenges(userId: number): Promise<(FriendChallenge & { challenger: User; challenged: User; challenge: Challenge })[]>;
  createFriendChallenge(friendChallenge: InsertFriendChallenge): Promise<FriendChallenge>;
  updateFriendChallenge(id: number, updates: Partial<FriendChallenge>): Promise<FriendChallenge | undefined>;

  // Achievement operations
  getAllAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: number): Promise<(UserAchievement & { achievement: Achievement })[]>;
  createUserAchievement(userAchievement: InsertUserAchievement): Promise<UserAchievement>;

  // Leaderboard
  getLeaderboard(): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getAllLevels(): Promise<Level[]> {
    return await db.select().from(levels).orderBy(levels.level);
  }

  async getLevel(id: number): Promise<Level | undefined> {
    const [level] = await db.select().from(levels).where(eq(levels.id, id));
    return level || undefined;
  }

  async createLevel(level: InsertLevel): Promise<Level> {
    const [newLevel] = await db
      .insert(levels)
      .values(level)
      .returning();
    return newLevel;
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges);
  }

  async getChallengesByLevel(levelId: number): Promise<Challenge[]> {
    return await db.select().from(challenges).where(eq(challenges.levelId, levelId));
  }

  async getChallenge(id: number): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [newChallenge] = await db
      .insert(challenges)
      .values(challenge)
      .returning();
    return newChallenge;
  }

  async getUserChallenges(userId: number): Promise<(UserChallenge & { challenge: Challenge })[]> {
    const result = await db
      .select()
      .from(userChallenges)
      .innerJoin(challenges, eq(userChallenges.challengeId, challenges.id))
      .where(eq(userChallenges.userId, userId));
    
    return result.map(row => ({
      ...row.user_challenges,
      challenge: row.challenges
    }));
  }

  async getUserActiveChallenge(userId: number): Promise<(UserChallenge & { challenge: Challenge }) | undefined> {
    const result = await db
      .select()
      .from(userChallenges)
      .innerJoin(challenges, eq(userChallenges.challengeId, challenges.id))
      .where(eq(userChallenges.userId, userId))
      .where(eq(userChallenges.completed, false))
      .limit(1);
    
    if (result.length === 0) return undefined;
    
    return {
      ...result[0].user_challenges,
      challenge: result[0].challenges
    };
  }

  async createUserChallenge(userChallenge: InsertUserChallenge): Promise<UserChallenge> {
    const [newUserChallenge] = await db
      .insert(userChallenges)
      .values(userChallenge)
      .returning();
    return newUserChallenge;
  }

  async updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined> {
    const [updated] = await db
      .update(userChallenges)
      .set(updates)
      .where(eq(userChallenges.id, id))
      .returning();
    return updated || undefined;
  }

  async getFriends(userId: number): Promise<(Friendship & { friend: User })[]> {
    const result = await db
      .select()
      .from(friendships)
      .innerJoin(users, eq(friendships.addresseeId, users.id))
      .where(eq(friendships.requesterId, userId))
      .where(eq(friendships.status, "accepted"));
    
    return result.map(row => ({
      ...row.friendships,
      friend: row.users
    }));
  }

  async getPendingFriendRequests(userId: number): Promise<(Friendship & { requester: User })[]> {
    const result = await db
      .select()
      .from(friendships)
      .innerJoin(users, eq(friendships.requesterId, users.id))
      .where(eq(friendships.addresseeId, userId))
      .where(eq(friendships.status, "pending"));
    
    return result.map(row => ({
      ...row.friendships,
      requester: row.users
    }));
  }

  async createFriendship(friendship: InsertFriendship): Promise<Friendship> {
    const [newFriendship] = await db
      .insert(friendships)
      .values(friendship)
      .returning();
    return newFriendship;
  }

  async updateFriendship(id: number, status: string): Promise<Friendship | undefined> {
    const [updated] = await db
      .update(friendships)
      .set({ status })
      .where(eq(friendships.id, id))
      .returning();
    return updated || undefined;
  }

  async getFriendChallenges(userId: number): Promise<(FriendChallenge & { challenger: User; challenged: User; challenge: Challenge })[]> {
    // This is a complex query - for now return empty array
    return [];
  }

  async createFriendChallenge(friendChallenge: InsertFriendChallenge): Promise<FriendChallenge> {
    const [newFriendChallenge] = await db
      .insert(friendChallenges)
      .values(friendChallenge)
      .returning();
    return newFriendChallenge;
  }

  async updateFriendChallenge(id: number, updates: Partial<FriendChallenge>): Promise<FriendChallenge | undefined> {
    const [updated] = await db
      .update(friendChallenges)
      .set(updates)
      .where(eq(friendChallenges.id, id))
      .returning();
    return updated || undefined;
  }

  async getAllAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getUserAchievements(userId: number): Promise<(UserAchievement & { achievement: Achievement })[]> {
    const result = await db
      .select()
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId));
    
    return result.map(row => ({
      ...row.user_achievements,
      achievement: row.achievements
    }));
  }

  async createUserAchievement(userAchievement: InsertUserAchievement): Promise<UserAchievement> {
    const [newUserAchievement] = await db
      .insert(userAchievements)
      .values(userAchievement)
      .returning();
    return newUserAchievement;
  }

  async getLeaderboard(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(users.totalXp)
      .limit(10);
  }
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private levels: Map<number, Level>;
  private userLevelProgress: Map<number, any>;
  private challenges: Map<number, Challenge>;
  private userChallenges: Map<number, UserChallenge>;
  private friendships: Map<number, Friendship>;
  private friendChallenges: Map<number, FriendChallenge>;
  private achievements: Map<number, Achievement>;
  private userAchievements: Map<number, UserAchievement>;
  private currentId: number;

  constructor() {
    this.users = new Map();
    this.levels = new Map();
    this.userLevelProgress = new Map();
    this.challenges = new Map();
    this.userChallenges = new Map();
    this.friendships = new Map();
    this.friendChallenges = new Map();
    this.achievements = new Map();
    this.userAchievements = new Map();
    this.currentId = 1;

    this.initializeData();
  }

  private initializeData() {
    // Initialize levels
    const levelData = [
      { level: 1, name: "Beginner", description: "Basic challenges completed", requiredXp: 500, rewardCoins: 100 },
      { level: 2, name: "Explorer", description: "Cardio challenges mastered", requiredXp: 1250, rewardCoins: 200 },
      { level: 3, name: "Warrior", description: "Strength training focus", requiredXp: 2500, rewardCoins: 300 },
      { level: 4, name: "Champion", description: "Advanced endurance training", requiredXp: 4000, rewardCoins: 400 },
      { level: 5, name: "Legend", description: "Elite fitness mastery", requiredXp: 6000, rewardCoins: 500 },
      { level: 6, name: "Master", description: "Ultimate fitness achievement", requiredXp: 10000, rewardCoins: 1000 },
    ];

    levelData.forEach((level) => {
      const id = this.currentId++;
      this.levels.set(id, { ...level, id });
    });

    // Initialize challenges
    const challengeData = [
      { name: "Push-Up Power", description: "Complete 50 push-ups", type: "daily", targetValue: 50, rewardXp: 200, rewardCoins: 50, levelId: 1 },
      { name: "Cardio Crusher", description: "Run for 30 minutes", type: "daily", targetValue: 30, rewardXp: 300, rewardCoins: 75, levelId: 2 },
      { name: "Strength Builder", description: "Complete 100 squats", type: "daily", targetValue: 100, rewardXp: 250, rewardCoins: 60, levelId: 3 },
      { name: "Endurance Test", description: "Exercise for 60 minutes", type: "weekly", targetValue: 60, rewardXp: 500, rewardCoins: 125, levelId: 4 },
      { name: "Elite Challenge", description: "Complete 200 burpees", type: "weekly", targetValue: 200, rewardXp: 750, rewardCoins: 200, levelId: 5 },
      { name: "Master's Trial", description: "Complete ultimate workout", type: "weekly", targetValue: 1, rewardXp: 1000, rewardCoins: 300, levelId: 6 },
    ];

    challengeData.forEach((challenge) => {
      const id = this.currentId++;
      this.challenges.set(id, { ...challenge, id });
    });

    // Initialize achievements
    const achievementData = [
      { name: "First Week", description: "Complete 7 days", icon: "medal", type: "streak", requirement: 7, rewardXp: 100, rewardCoins: 25 },
      { name: "Cardio King", description: "50 cardio sessions", icon: "heart", type: "challenges", requirement: 50, rewardXp: 250, rewardCoins: 50 },
      { name: "Hot Streak", description: "7 day streak", icon: "fire", type: "streak", requirement: 7, rewardXp: 150, rewardCoins: 30 },
      { name: "Social Fit", description: "Add 5 friends", icon: "users", type: "friends", requirement: 5, rewardXp: 200, rewardCoins: 40 },
      { name: "XP Master", description: "Earn 5000 XP", icon: "star", type: "xp", requirement: 5000, rewardXp: 500, rewardCoins: 100 },
    ];

    achievementData.forEach((achievement) => {
      const id = this.currentId++;
      this.achievements.set(id, { ...achievement, id });
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = {
      ...insertUser,
      id,
      currentLevel: 1,
      totalXp: 0,
      coins: 0,
      streak: 0,
      lastActivityDate: null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllLevels(): Promise<Level[]> {
    return Array.from(this.levels.values()).sort((a, b) => a.level - b.level);
  }

  async getLevel(id: number): Promise<Level | undefined> {
    return this.levels.get(id);
  }

  async createLevel(level: InsertLevel): Promise<Level> {
    const id = this.currentId++;
    const newLevel: Level = { ...level, id };
    this.levels.set(id, newLevel);
    return newLevel;
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values());
  }

  async getChallengesByLevel(levelId: number): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(challenge => challenge.levelId === levelId);
  }

  async getChallenge(id: number): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }

  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const id = this.currentId++;
    const newChallenge: Challenge = { ...challenge, id };
    this.challenges.set(id, newChallenge);
    return newChallenge;
  }

  async getUserChallenges(userId: number): Promise<(UserChallenge & { challenge: Challenge })[]> {
    const userChallenges = Array.from(this.userChallenges.values()).filter(uc => uc.userId === userId);
    return userChallenges.map(uc => {
      const challenge = this.challenges.get(uc.challengeId)!;
      return { ...uc, challenge };
    });
  }

  async getUserActiveChallenge(userId: number): Promise<(UserChallenge & { challenge: Challenge }) | undefined> {
    const userChallenges = await this.getUserChallenges(userId);
    return userChallenges.find(uc => !uc.completed);
  }

  async createUserChallenge(userChallenge: InsertUserChallenge): Promise<UserChallenge> {
    const id = this.currentId++;
    const newUserChallenge: UserChallenge = {
      ...userChallenge,
      id,
      currentProgress: 0,
      completed: false,
      completedAt: null,
    };
    this.userChallenges.set(id, newUserChallenge);
    return newUserChallenge;
  }

  async updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined> {
    const userChallenge = this.userChallenges.get(id);
    if (!userChallenge) return undefined;
    
    const updated = { ...userChallenge, ...updates };
    this.userChallenges.set(id, updated);
    return updated;
  }

  async getFriends(userId: number): Promise<(Friendship & { friend: User })[]> {
    const friendships = Array.from(this.friendships.values()).filter(
      f => (f.requesterId === userId || f.addresseeId === userId) && f.status === "accepted"
    );
    
    return friendships.map(friendship => {
      const friendId = friendship.requesterId === userId ? friendship.addresseeId : friendship.requesterId;
      const friend = this.users.get(friendId)!;
      return { ...friendship, friend };
    });
  }

  async getPendingFriendRequests(userId: number): Promise<(Friendship & { requester: User })[]> {
    const requests = Array.from(this.friendships.values()).filter(
      f => f.addresseeId === userId && f.status === "pending"
    );
    
    return requests.map(request => {
      const requester = this.users.get(request.requesterId)!;
      return { ...request, requester };
    });
  }

  async createFriendship(friendship: InsertFriendship): Promise<Friendship> {
    const id = this.currentId++;
    const newFriendship: Friendship = {
      ...friendship,
      id,
      status: "pending",
      createdAt: new Date(),
    };
    this.friendships.set(id, newFriendship);
    return newFriendship;
  }

  async updateFriendship(id: number, status: string): Promise<Friendship | undefined> {
    const friendship = this.friendships.get(id);
    if (!friendship) return undefined;
    
    const updated = { ...friendship, status };
    this.friendships.set(id, updated);
    return updated;
  }

  async getFriendChallenges(userId: number): Promise<(FriendChallenge & { challenger: User; challenged: User; challenge: Challenge })[]> {
    const friendChallenges = Array.from(this.friendChallenges.values()).filter(
      fc => fc.challengerId === userId || fc.challengedId === userId
    );
    
    return friendChallenges.map(fc => {
      const challenger = this.users.get(fc.challengerId)!;
      const challenged = this.users.get(fc.challengedId)!;
      const challenge = this.challenges.get(fc.challengeId)!;
      return { ...fc, challenger, challenged, challenge };
    });
  }

  async createFriendChallenge(friendChallenge: InsertFriendChallenge): Promise<FriendChallenge> {
    const id = this.currentId++;
    const newFriendChallenge: FriendChallenge = {
      ...friendChallenge,
      id,
      challengerProgress: 0,
      challengedProgress: 0,
      winnerId: null,
      status: "active",
      createdAt: new Date(),
    };
    this.friendChallenges.set(id, newFriendChallenge);
    return newFriendChallenge;
  }

  async updateFriendChallenge(id: number, updates: Partial<FriendChallenge>): Promise<FriendChallenge | undefined> {
    const friendChallenge = this.friendChallenges.get(id);
    if (!friendChallenge) return undefined;
    
    const updated = { ...friendChallenge, ...updates };
    this.friendChallenges.set(id, updated);
    return updated;
  }

  async getAllAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values());
  }

  async getUserAchievements(userId: number): Promise<(UserAchievement & { achievement: Achievement })[]> {
    const userAchievements = Array.from(this.userAchievements.values()).filter(ua => ua.userId === userId);
    return userAchievements.map(ua => {
      const achievement = this.achievements.get(ua.achievementId)!;
      return { ...ua, achievement };
    });
  }

  async createUserAchievement(userAchievement: InsertUserAchievement): Promise<UserAchievement> {
    const id = this.currentId++;
    const newUserAchievement: UserAchievement = {
      ...userAchievement,
      id,
      unlockedAt: new Date(),
    };
    this.userAchievements.set(id, newUserAchievement);
    return newUserAchievement;
  }

  async getLeaderboard(): Promise<User[]> {
    return Array.from(this.users.values())
      .sort((a, b) => b.totalXp - a.totalXp)
      .slice(0, 10);
  }
}

export const storage = new DatabaseStorage();
