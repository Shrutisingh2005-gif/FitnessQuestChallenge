import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertFriendshipSchema, insertUserChallengeSchema, insertFriendChallengeSchema } from "@shared/schema";
import { z } from "zod";

let currentUserId: number | null = null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      
      // Create initial daily challenge
      const challenges = await storage.getAllChallenges();
      const initialChallenge = challenges.find(c => c.levelId === 1);
      if (initialChallenge) {
        await storage.createUserChallenge({
          userId: user.id,
          challengeId: initialChallenge.id,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });
      }

      currentUserId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      currentUserId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    currentUserId = null;
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(currentUserId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user: { ...user, password: undefined } });
  });

  // User routes
  app.get("/api/users/profile", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(currentUserId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const achievements = await storage.getUserAchievements(currentUserId);
    const friends = await storage.getFriends(currentUserId);

    res.json({
      user: { ...user, password: undefined },
      achievementCount: achievements.length,
      friendCount: friends.length,
    });
  });

  // Level routes
  app.get("/api/levels", async (req, res) => {
    const levels = await storage.getAllLevels();
    res.json(levels);
  });

  // Challenge routes
  app.get("/api/challenges/active", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const activeChallenge = await storage.getUserActiveChallenge(currentUserId);
    res.json(activeChallenge);
  });

  app.get("/api/challenges", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const userChallenges = await storage.getUserChallenges(currentUserId);
    res.json(userChallenges);
  });

  app.post("/api/challenges/:challengeId/progress", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const challengeId = parseInt(req.params.challengeId);
      const { progress } = req.body;

      const userChallenges = await storage.getUserChallenges(currentUserId);
      const userChallenge = userChallenges.find(uc => uc.challengeId === challengeId && !uc.completed);

      if (!userChallenge) {
        return res.status(404).json({ message: "Challenge not found" });
      }

      const newProgress = userChallenge.currentProgress + progress;
      const completed = newProgress >= userChallenge.challenge.targetValue;

      const updated = await storage.updateUserChallenge(userChallenge.id, {
        currentProgress: Math.min(newProgress, userChallenge.challenge.targetValue),
        completed,
        completedAt: completed ? new Date() : null,
      });

      if (completed) {
        // Award XP and coins
        const user = await storage.getUser(currentUserId);
        if (user) {
          await storage.updateUser(currentUserId, {
            totalXp: user.totalXp + userChallenge.challenge.rewardXp,
            coins: user.coins + userChallenge.challenge.rewardCoins,
            streak: user.streak + 1,
            lastActivityDate: new Date().toISOString().split('T')[0],
          });
        }
      }

      res.json(updated);
    } catch (error) {
      res.status(400).json({ message: "Failed to update progress" });
    }
  });

  // Friend routes
  app.get("/api/friends", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const friends = await storage.getFriends(currentUserId);
    res.json(friends);
  });

  app.get("/api/friends/requests", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const requests = await storage.getPendingFriendRequests(currentUserId);
    res.json(requests);
  });

  app.post("/api/friends/request", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { username } = req.body;
      const targetUser = await storage.getUserByUsername(username);

      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }

      if (targetUser.id === currentUserId) {
        return res.status(400).json({ message: "Cannot add yourself as friend" });
      }

      const friendship = await storage.createFriendship({
        requesterId: currentUserId,
        addresseeId: targetUser.id,
      });

      res.json(friendship);
    } catch (error) {
      res.status(400).json({ message: "Failed to send friend request" });
    }
  });

  app.post("/api/friends/requests/:requestId/accept", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const requestId = parseInt(req.params.requestId);
      const updated = await storage.updateFriendship(requestId, "accepted");
      res.json(updated);
    } catch (error) {
      res.status(400).json({ message: "Failed to accept friend request" });
    }
  });

  app.post("/api/friends/requests/:requestId/reject", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const requestId = parseInt(req.params.requestId);
      const updated = await storage.updateFriendship(requestId, "rejected");
      res.json(updated);
    } catch (error) {
      res.status(400).json({ message: "Failed to reject friend request" });
    }
  });

  // Friend challenge routes
  app.get("/api/friend-challenges", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const friendChallenges = await storage.getFriendChallenges(currentUserId);
    res.json(friendChallenges);
  });

  app.post("/api/friend-challenges", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { challengedId, challengeId } = req.body;
      
      const friendChallenge = await storage.createFriendChallenge({
        challengerId: currentUserId,
        challengedId,
        challengeId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      });

      res.json(friendChallenge);
    } catch (error) {
      res.status(400).json({ message: "Failed to create friend challenge" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", async (req, res) => {
    if (!currentUserId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const userAchievements = await storage.getUserAchievements(currentUserId);
    res.json(userAchievements);
  });

  // Leaderboard routes
  app.get("/api/leaderboard", async (req, res) => {
    const leaderboard = await storage.getLeaderboard();
    res.json(leaderboard.map(user => ({ ...user, password: undefined })));
  });

  const httpServer = createServer(app);
  return httpServer;
}
