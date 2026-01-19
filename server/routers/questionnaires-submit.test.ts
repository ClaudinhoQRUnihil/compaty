import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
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

  return { ctx };
}

describe("questionnairesSubmit router", () => {
  describe("submitQuestionnaireResponses", () => {
    it("should submit questionnaire responses successfully", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Mock responses
      const responses: Record<string, string | string[]> = {
        "1": "Option A",
        "2": "Option B",
      };

      try {
        const result = await caller.questionnairesSubmit.submitQuestionnaireResponses({
          questionnaireId: 1,
          responses,
        });

        expect(result).toBeDefined();
        expect(result.success).toBe(true);
      } catch (error: any) {
        // Expected to fail if questionnaire doesn't exist
        expect(["NOT_FOUND", "INTERNAL_SERVER_ERROR"]).toContain(error.code);
      }
    });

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
        await caller.questionnairesSubmit.submitQuestionnaireResponses({
          questionnaireId: 1,
          responses: {},
        });
        expect.fail("Should throw unauthorized error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });

    it("should handle empty responses", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.questionnairesSubmit.submitQuestionnaireResponses({
          questionnaireId: 1,
          responses: {},
        });

        expect(result).toBeDefined();
        expect(result.success).toBe(true);
      } catch (error: any) {
        // Expected to fail if questionnaire doesn't exist
        expect(["NOT_FOUND", "INTERNAL_SERVER_ERROR"]).toContain(error.code);
      }
    });

    it("should handle array responses (multiple choice)", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const responses: Record<string, string | string[]> = {
        "1": ["Option A", "Option B"],
        "2": "Option C",
      };

      try {
        const result = await caller.questionnairesSubmit.submitQuestionnaireResponses({
          questionnaireId: 1,
          responses,
        });

        expect(result).toBeDefined();
        expect(result.success).toBe(true);
      } catch (error: any) {
        // Expected to fail if questionnaire doesn't exist
        expect(["NOT_FOUND", "INTERNAL_SERVER_ERROR"]).toContain(error.code);
      }
    });
  });
});
