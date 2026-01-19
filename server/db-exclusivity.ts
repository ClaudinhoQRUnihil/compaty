import { eq, and } from "drizzle-orm";
import { compatibilityScores } from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Obter compatibilidade geral entre dois usuários (média de todas as categorias)
 */
export async function getGeneralCompatibilityScore(
  userId1: number,
  userId2: number
): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const results = await db
    .select()
    .from(compatibilityScores)
    .where(
      and(
        eq(compatibilityScores.userId1, userId1),
        eq(compatibilityScores.userId2, userId2)
      )
    );

  if (results.length === 0) return 0;

  // Calcular média das compatibilidades
  const total = results.reduce((sum, score) => {
    const percentage = parseFloat(score.percentage);
    return sum + (isNaN(percentage) ? 0 : percentage);
  }, 0);

  return Math.round(total / results.length);
}

/**
 * Obter compatibilidade por categoria específica
 */
export async function getCategoryCompatibilityScore(
  userId1: number,
  userId2: number,
  category: string
): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select()
    .from(compatibilityScores)
    .where(
      and(
        eq(compatibilityScores.userId1, userId1),
        eq(compatibilityScores.userId2, userId2),
        eq(compatibilityScores.category, category as any)
      )
    )
    .limit(1);

  if (result.length === 0) return 0;

  const percentage = parseFloat(result[0].percentage);
  return isNaN(percentage) ? 0 : Math.round(percentage);
}
