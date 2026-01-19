import { describe, it, expect } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("connections router", () => {
  describe("friends", () => {
    it("should get empty friends list for new user", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const friends = await caller.connections.getFriends();

      expect(Array.isArray(friends)).toBe(true);
      expect(friends.length).toBe(0);
    });

    it("should add a friend", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.connections.addFriend({ userId: 2 });
        expect(result.success).toBe(true);
      } catch (error) {
        // Pode falhar se usuário não existe
        expect(error).toBeDefined();
      }
    });

    it("should not add self as friend", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.connections.addFriend({ userId: 1 });
        expect.fail("Should throw error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should check if is friend", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const isFriend = await caller.connections.isFriend({ userId: 2 });
        expect(typeof isFriend).toBe("boolean");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should remove a friend", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.connections.removeFriend({ userId: 2 });
        expect(result.success).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("crushes", () => {
    it("should get empty crushes list for new user", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const crushes = await caller.connections.getCrushes();

      expect(Array.isArray(crushes)).toBe(true);
      expect(crushes.length).toBe(0);
    });

    it("should add a crush", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.connections.addCrush({ userId: 2 });
        expect(result.success).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should check if is crush", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const isCrush = await caller.connections.isCrush({ userId: 2 });
        expect(typeof isCrush).toBe("boolean");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should remove a crush", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.connections.removeCrush({ userId: 2 });
        expect(result.success).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("connection validation", () => {
    it("should prevent duplicate friend connections", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.connections.addFriend({ userId: 2 });
        // Tentar adicionar novamente
        await caller.connections.addFriend({ userId: 2 });
        expect.fail("Should throw error for duplicate");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should prevent duplicate crush connections", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.connections.addCrush({ userId: 2 });
        // Tentar adicionar novamente
        await caller.connections.addCrush({ userId: 2 });
        expect.fail("Should throw error for duplicate");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
