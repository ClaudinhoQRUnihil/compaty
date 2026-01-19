import { eq, and } from "drizzle-orm";
import { getDb } from "./db";
import { questionnaires, questions, answers, users } from "../drizzle/schema";

/**
 * Obter questionário com suas perguntas e respostas
 */
export async function getQuestionnaireByIdWithQuestions(questionnaireId: number) {
  const db = await getDb();
  if (!db) return null;

  const questionnaire = await db
    .select()
    .from(questionnaires)
    .where(eq(questionnaires.id, questionnaireId))
    .limit(1);

  if (!questionnaire[0]) return null;

  const questionsData = await db
    .select()
    .from(questions)
    .where(eq(questions.questionnaireId, questionnaireId));

  // Para cada pergunta, obter as respostas
  const questionsWithAnswers = await Promise.all(
    questionsData.map(async (q) => {
      const answersData = await db
        .select()
        .from(answers)
        .where(eq(answers.questionId, q.id));
      return {
        ...q,
        answers: answersData,
      };
    })
  );

  return {
    ...questionnaire[0],
    questions: questionsWithAnswers,
  };
}

/**
 * Atualizar nível de confiabilidade do usuário
 */
export async function updateUserTrustLevel(
  userId: number,
  level: number,
  subLevel: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update user trust level: database not available");
    return;
  }

  try {
    await db
      .update(users)
      .set({
        trustLevel: level,
        trustSubLevel: subLevel,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  } catch (error) {
    console.error("[Database] Failed to update user trust level:", error);
    throw error;
  }
}
