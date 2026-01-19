import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { saveUserResponse } from "../db";
import {
  getQuestionnaireByIdWithQuestions,
  updateUserTrustLevel,
} from "../db-questionnaire-submit";
import { TRPCError } from "@trpc/server";

export const questionnairesSubmitRouter = router({
  /**
   * Submeter todas as respostas de um questionário de uma vez
   */
  submitQuestionnaireResponses: protectedProcedure
    .input(
      z.object({
        questionnaireId: z.number(),
        responses: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      try {
        // Obter questionário com perguntas
        const questionnaire = await getQuestionnaireByIdWithQuestions(
          input.questionnaireId
        );

        if (!questionnaire) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Questionário não encontrado",
          });
        }

        // Processar cada resposta
        for (const question of questionnaire.questions || []) {
          const response = input.responses[String(question.id)];

          if (!response) {
            continue; // Pular se não houver resposta
          }

          // Encontrar a resposta correspondente
          const answerText = Array.isArray(response)
            ? response.join(", ")
            : response;

          const answer = question.answers?.find(
            (a: any) =>
              a.text === answerText ||
              (Array.isArray(response) && response.includes(a.text))
          );

          if (answer) {
            await saveUserResponse(
              ctx.user.id,
              question.id,
              answer.id,
              answerText
            );
          }
        }

        // Verificar se o questionário foi completado
        const totalQuestions = questionnaire.questions?.length || 0;
        const submittedResponses = Object.keys(input.responses).length;

        const isCompleted = submittedResponses === totalQuestions;

        if (isCompleted) {
          // Atualizar nível de confiabilidade do usuário
          const newLevel = questionnaire.level;
          const newSubLevel = questionnaire.subLevel;

          await updateUserTrustLevel(ctx.user.id, newLevel, newSubLevel);

          return {
            success: true,
            completed: true,
            levelUp: {
              level: newLevel,
              subLevel: newSubLevel,
              message: `Parabéns! Você desbloqueou o Nível ${newLevel}.${newSubLevel}!`,
            },
          };
        }

        return {
          success: true,
          completed: false,
        };
      } catch (error) {
        console.error("Erro ao submeter respostas:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao submeter respostas",
        });
      }
    }),
});
