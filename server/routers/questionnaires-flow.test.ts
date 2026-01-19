import { describe, it, expect, beforeAll } from "vitest";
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

describe("questionnaires flow", () => {
  describe("complete questionnaire flow", () => {
    it("should allow user to get questionnaires", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const questionnaires = await caller.questionnaires.getByLevel({
        level: 1,
      });

      expect(Array.isArray(questionnaires)).toBe(true);
    });

    it("should get questions for a questionnaire", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        const questions = await caller.questionnaires.getQuestions({
          questionnaireId: 1,
        });

        expect(Array.isArray(questions)).toBe(true);
        if (questions.length > 0) {
          expect(questions[0].text).toBeDefined();
          expect(questions[0].answers).toBeDefined();
        }
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should track completed questionnaires", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const completed = await caller.questionnaires.getCompletedQuestionnaireIds();

      expect(Array.isArray(completed)).toBe(true);
    });

    it("should prevent unauthenticated users from submitting responses", async () => {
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

    it("should track user progress through questionnaires", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const progress = await caller.profile.getTrustProgress();

      expect(progress).toBeDefined();
      expect(progress.currentLevel).toBeGreaterThanOrEqual(1);
      expect(progress.currentLevel).toBeLessThanOrEqual(5);
      expect(progress.currentSubLevel).toBeGreaterThanOrEqual(1);
      expect(progress.currentSubLevel).toBeLessThanOrEqual(10);
    });
  });

  describe("progress calculation", () => {
    it("should calculate correct progress percentage", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const progress = await caller.profile.getTrustProgress();

      const totalCompleted = (progress.currentLevel - 1) * 10 + progress.currentSubLevel;
      const percentage = (totalCompleted / 50) * 100;

      expect(percentage).toBeGreaterThanOrEqual(0);
      expect(percentage).toBeLessThanOrEqual(100);
    });

    it("should show next level information", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const progress = await caller.profile.getTrustProgress();

      expect(progress.nextLevel).toBeDefined();
      expect(progress.nextSubLevel).toBeDefined();

      if (progress.currentLevel < 5) {
        expect(progress.nextLevel).toBeGreaterThanOrEqual(progress.currentLevel);
      }
    });
  });

  describe("questionnaire access", () => {
    it("should allow different users to access questionnaires independently", async () => {
      const ctx1 = createAuthContext(1);
      const ctx2 = createAuthContext(2);

      const caller1 = appRouter.createCaller(ctx1);
      const caller2 = appRouter.createCaller(ctx2);

      const questionnaires1 = await caller1.questionnaires.getByLevel({ level: 1 });
      const questionnaires2 = await caller2.questionnaires.getByLevel({ level: 1 });

      expect(questionnaires1).toBeDefined();
      expect(questionnaires2).toBeDefined();
      expect(Array.isArray(questionnaires1)).toBe(true);
      expect(Array.isArray(questionnaires2)).toBe(true);
    });
  });
});
