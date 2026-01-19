import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getQuestionnaireByLevelAndSubLevel,
  getQuestionsForQuestionnaire,
  getAnswersForQuestion,
  saveUserResponse,
  getUserResponsesForQuestionnaire,
  getUserCompletedQuestionnaireIds,
  getQuestionnairesByLevel,
} from "../db";
import { TRPCError } from "@trpc/server";

export const questionnairesRouter = router({
  /**
   * Obter todos os questionários de um nível
   */
  getByLevel: publicProcedure
    .input(z.object({ level: z.number().min(1).max(5) }))
    .query(async ({ input }) => {
      const questionnaires = await getQuestionnairesByLevel(input.level);
      return questionnaires;
    }),

  /**
   * Obter um questionário específico por nível, subnível e categoria
   */
  getByLevelAndSubLevel: publicProcedure
    .input(
      z.object({
        level: z.number().min(1).max(5),
        subLevel: z.number().min(1).max(10),
        category: z.enum([
          "amorosa",
          "amizade",
          "profissional",
          "grupos",
          "valores",
        ]),
      })
    )
    .query(async ({ input }) => {
      const questionnaire = await getQuestionnaireByLevelAndSubLevel(
        input.level,
        input.subLevel,
        input.category
      );

      if (!questionnaire) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Questionário não encontrado",
        });
      }

      return questionnaire;
    }),

  /**
   * Obter perguntas de um questionário com opções de resposta
   */
  getQuestions: publicProcedure
    .input(z.object({ questionnaireId: z.number() }))
    .query(async ({ input }) => {
      const questions = await getQuestionsForQuestionnaire(input.questionnaireId);

      // Para cada pergunta, obter as opções de resposta
      const questionsWithAnswers = await Promise.all(
        questions.map(async (question) => {
          const answers = await getAnswersForQuestion(question.id);
          return {
            ...question,
            answers,
          };
        })
      );

      return questionsWithAnswers;
    }),

  /**
   * Submeter resposta de um usuário a uma pergunta
   */
  submitResponse: protectedProcedure
    .input(
      z.object({
        questionId: z.number(),
        answerId: z.number(),
        responseText: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      await saveUserResponse(
        ctx.user.id,
        input.questionId,
        input.answerId,
        input.responseText
      );

      return { success: true };
    }),

  /**
   * Obter respostas do usuário para um questionário
   */
  getUserResponses: protectedProcedure
    .input(z.object({ questionnaireId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      const responses = await getUserResponsesForQuestionnaire(
        ctx.user.id,
        input.questionnaireId
      );

      return responses;
    }),

  /**
   * Obter questionários completados pelo usuário
   */
  getCompletedQuestionnaireIds: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Usuário não autenticado",
      });
    }

    const completedIds = await getUserCompletedQuestionnaireIds(ctx.user.id);
    return completedIds;
  }),
});
