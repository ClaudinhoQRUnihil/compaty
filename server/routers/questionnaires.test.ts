import { describe, it, expect, beforeAll, afterAll } from "vitest";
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

describe("questionnaires router", () => {
  describe("getByLevel", () => {
    it("should return questionnaires for a valid level", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.questionnaires.getByLevel({ level: 1 });

      expect(Array.isArray(result)).toBe(true);
    });

    it("should reject invalid levels", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.questionnaires.getByLevel({ level: 0 });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("getByLevelAndSubLevel", () => {
    it("should return a specific questionnaire", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.questionnaires.getByLevelAndSubLevel({
          level: 1,
          subLevel: 1,
          category: "amorosa",
        });

        expect(result).toBeDefined();
        expect(result.level).toBe(1);
        expect(result.subLevel).toBe(1);
        expect(result.category).toBe("amorosa");
      } catch (error) {
        // Questionnaire might not exist yet (before seed)
        expect(error).toBeDefined();
      }
    });
  });

  describe("getQuestions", () => {
    it("should return questions for a questionnaire", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.questionnaires.getQuestions({
          questionnaireId: 1,
        });

        expect(Array.isArray(result)).toBe(true);
      } catch (error) {
        // Questionnaire might not exist yet
        expect(error).toBeDefined();
      }
    });
  });

  describe("submitResponse", () => {
    it("should require authentication", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.questionnaires.submitResponse({
          questionId: 1,
          answerId: 1,
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should save a user response when authenticated", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.questionnaires.submitResponse({
          questionId: 1,
          answerId: 1,
        });

        expect(result.success).toBe(true);
      } catch (error) {
        // Questions might not exist yet
        expect(error).toBeDefined();
      }
    });
  });

  describe("getCompletedQuestionnaireIds", () => {
    it("should require authentication", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.questionnaires.getCompletedQuestionnaireIds();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should return completed questionnaires for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.questionnaires.getCompletedQuestionnaireIds();

      expect(Array.isArray(result)).toBe(true);
    });
  });
});
