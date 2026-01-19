import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getCompatibilityScore,
  saveCompatibilityScore,
  getCompatibleUsers,
  getQuestionsForQuestionnaire,
  getUserResponsesForQuestionnaire,
  getUserById,
} from "../db";
import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "../db";
import { userResponses, questions } from "../../drizzle/schema";

/**
 * Calcula compatibilidade entre dois usuários em uma categoria específica
 * Baseado na porcentagem de respostas iguais
 */
async function calculateCategoryCompatibility(
  userId1: number,
  userId2: number,
  category: string,
  questionnaireIds: number[]
): Promise<{ percentage: number; commonAnswers: number; totalQuestions: number }> {
  const db = await getDb();
  if (!db) {
    return { percentage: 0, commonAnswers: 0, totalQuestions: 0 };
  }

  let totalCommonAnswers = 0;
  let totalQuestions = 0;

  for (const questionnaireId of questionnaireIds) {
    // Obter respostas de ambos os usuários para este questionário
    const user1Responses = await getUserResponsesForQuestionnaire(
      userId1,
      questionnaireId
    );
    const user2Responses = await getUserResponsesForQuestionnaire(
      userId2,
      questionnaireId
    );

    if (user1Responses.length === 0 || user2Responses.length === 0) {
      continue;
    }

    // Criar mapa de respostas para comparação rápida
    const user1Map = new Map(
      user1Responses.map((r) => [r.userResponses.questionId, r.userResponses.answerId])
    );

    // Contar respostas iguais
    for (const response of user2Responses) {
      totalQuestions++;
      const user1AnswerId = user1Map.get(response.userResponses.questionId);
      if (user1AnswerId === response.userResponses.answerId) {
        totalCommonAnswers++;
      }
    }
  }

  const percentage =
    totalQuestions > 0 ? Math.round((totalCommonAnswers / totalQuestions) * 100) : 0;

  return { percentage, commonAnswers: totalCommonAnswers, totalQuestions };
}

export const compatibilityRouter = router({
  /**
   * Calcular compatibilidade entre o usuário autenticado e outro usuário
   */
  calculateWithUser: protectedProcedure
    .input(
      z.object({
        targetUserId: z.number(),
        category: z.enum([
          "amorosa",
          "amizade",
          "profissional",
          "grupos",
          "valores",
        ]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      if (ctx.user.id === input.targetUserId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não é possível calcular compatibilidade consigo mesmo",
        });
      }

      const targetUser = await getUserById(input.targetUserId);
      if (!targetUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado",
        });
      }

      // Obter questionários completados por ambos os usuários
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao conectar ao banco de dados",
        });
      }

      // Buscar questionários completados por ambos os usuários na categoria
      const commonQuestionnaireIds = await db
        .selectDistinct({ questionnaireId: questions.questionnaireId })
        .from(userResponses)
        .innerJoin(questions, eq(userResponses.questionId, questions.id))
        .where(
          and(
            eq(userResponses.userId, ctx.user.id),
            eq(questions.questionnaireId, 
              db
                .selectDistinct({ id: questions.questionnaireId })
                .from(userResponses)
                .innerJoin(questions, eq(userResponses.questionId, questions.id))
                .where(eq(userResponses.userId, input.targetUserId))
            )
          )
        );

      const questionnaireIds = commonQuestionnaireIds.map((q) => q.questionnaireId);

      if (questionnaireIds.length === 0) {
        // Se não há questionários em comum, retornar 0%
        return {
          percentage: 0,
          commonAnswers: 0,
          totalQuestions: 0,
          message: "Nenhum questionário em comum respondido",
        };
      }

      // Calcular compatibilidade
      const compatibility = await calculateCategoryCompatibility(
        ctx.user.id,
        input.targetUserId,
        input.category,
        questionnaireIds
      );

      // Salvar no banco de dados
      await saveCompatibilityScore(
        ctx.user.id,
        input.targetUserId,
        input.category,
        compatibility.percentage,
        compatibility.commonAnswers,
        compatibility.totalQuestions
      );

      return compatibility;
    }),

  /**
   * Obter score de compatibilidade já calculado
   */
  getScore: protectedProcedure
    .input(
      z.object({
        targetUserId: z.number(),
        category: z.enum([
          "amorosa",
          "amizade",
          "profissional",
          "grupos",
          "valores",
        ]),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      const score = await getCompatibilityScore(
        ctx.user.id,
        input.targetUserId,
        input.category
      );

      return score || null;
    }),

  /**
   * Obter usuários mais compatíveis em uma categoria
   */
  getCompatibleUsers: protectedProcedure
    .input(
      z.object({
        category: z.enum([
          "amorosa",
          "amizade",
          "profissional",
          "grupos",
          "valores",
        ]),
        limit: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      const compatibleUsers = await getCompatibleUsers(
        ctx.user.id,
        input.category,
        input.limit
      );

      return compatibleUsers;
    }),
});
