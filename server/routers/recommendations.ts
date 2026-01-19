import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { eq, ne, and } from "drizzle-orm";
import {
  users,
  compatibilityScores,
  userConnections,
} from "../../drizzle/schema";

/**
 * Algoritmo de recomendação de usuários compatíveis
 * Baseado em compatibilidade calculada e filtros
 */

export const recommendationsRouter = router({
  /**
   * Obter lista de usuários recomendados para o usuário autenticado
   */
  getRecommendations: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(10),
        minCompatibility: z.number().min(0).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        return [];
      }

      try {
        const userId = ctx.user.id;

        // Obter IDs de amigos e crushes para excluir
        const connections = await db
          .select({ userId: userConnections.userId2 })
          .from(userConnections)
          .where(
            and(
              eq(userConnections.userId1, userId),
              ne(userConnections.status, "rejected" as any)
            )
          );

        const connectedUserIds = connections.map((c) => c.userId);

        // Obter scores de compatibilidade
        const allRecommendations = await db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            trustLevel: users.trustLevel,
            trustSubLevel: users.trustSubLevel,
            percentage: compatibilityScores.percentage,
            category: compatibilityScores.category,
          })
          .from(compatibilityScores)
          .innerJoin(users, eq(compatibilityScores.userId2, users.id))
          .where(
            and(
              eq(compatibilityScores.userId1, userId),
              ne(compatibilityScores.userId2, userId)
            )
          );

        // Filtrar por compatibilidade mínima e usuários já conectados
        const filtered = allRecommendations
          .filter(
            (rec: any) =>
              !connectedUserIds.includes(rec.id) &&
              parseFloat(rec.percentage.toString()) >= input.minCompatibility
          )
          .slice(0, input.limit);

        return filtered;
      } catch (error) {
        console.error("[Recommendations] Error getting recommendations:", error);
        return [];
      }
    }),

  /**
   * Obter recomendações por categoria específica
   */
  getByCategory: protectedProcedure
    .input(
      z.object({
        category: z.enum([
          "amorosa",
          "amizade",
          "profissional",
          "grupos",
          "valores",
        ]),
        limit: z.number().min(1).max(50).default(10),
        minCompatibility: z.number().min(0).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        return [];
      }

      try {
        const userId = ctx.user.id;

        const recommendations = await db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            trustLevel: users.trustLevel,
            trustSubLevel: users.trustSubLevel,
            percentage: compatibilityScores.percentage,
          })
          .from(compatibilityScores)
          .innerJoin(users, eq(compatibilityScores.userId2, users.id))
          .where(
            and(
              eq(compatibilityScores.userId1, userId),
              eq(compatibilityScores.category, input.category as any),
              ne(compatibilityScores.userId2, userId)
            )
          );

        // Filtrar por compatibilidade mínima
        return recommendations
          .filter(
            (rec: any) =>
              parseFloat(rec.percentage.toString()) >= input.minCompatibility
          )
          .slice(0, input.limit);
      } catch (error) {
        console.error("[Recommendations] Error getting by category:", error);
        return [];
      }
    }),

  /**
   * Obter estatísticas de compatibilidade do usuário
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      return {
        totalRecommendations: 0,
        averageCompatibility: 0,
        topCategory: null,
        categoryCounts: {},
      };
    }

    try {
      const userId = ctx.user.id;

      // Obter todos os scores de compatibilidade
      const scores = await db
        .select({
          percentage: compatibilityScores.percentage,
          category: compatibilityScores.category,
        })
        .from(compatibilityScores)
        .where(eq(compatibilityScores.userId1, userId));

      if (scores.length === 0) {
        return {
          totalRecommendations: 0,
          averageCompatibility: 0,
          topCategory: null,
          categoryCounts: {},
        };
      }

      // Calcular estatísticas
      const totalCompatibility = scores.reduce(
        (sum, s) => sum + parseFloat(s.percentage.toString()),
        0
      );
      const averageCompatibility = Math.round(
        totalCompatibility / scores.length
      );

      // Contar por categoria
      const categoryCounts: Record<string, number> = {};
      scores.forEach((s: any) => {
        categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
      });

      // Encontrar categoria com mais compatíveis
      const topCategory = Object.entries(categoryCounts).sort(
        ([, a], [, b]) => b - a
      )[0]?.[0];

      return {
        totalRecommendations: scores.length,
        averageCompatibility,
        topCategory,
        categoryCounts,
      };
    } catch (error) {
      console.error("[Recommendations] Error getting stats:", error);
      return {
        totalRecommendations: 0,
        averageCompatibility: 0,
        topCategory: null,
        categoryCounts: {},
      };
    }
  }),

  /**
   * Obter usuários com compatibilidade acima de um threshold
   */
  getHighCompatibility: protectedProcedure
    .input(
      z.object({
        threshold: z.number().min(0).max(100).default(80),
        limit: z.number().min(1).max(50).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        return [];
      }

      try {
        const userId = ctx.user.id;

        const recommendations = await db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            trustLevel: users.trustLevel,
            trustSubLevel: users.trustSubLevel,
            percentage: compatibilityScores.percentage,
            category: compatibilityScores.category,
          })
          .from(compatibilityScores)
          .innerJoin(users, eq(compatibilityScores.userId2, users.id))
          .where(
            and(
              eq(compatibilityScores.userId1, userId),
              ne(compatibilityScores.userId2, userId)
            )
          );

        // Filtrar por threshold de compatibilidade
        return recommendations
          .filter(
            (rec: any) =>
              parseFloat(rec.percentage.toString()) >= input.threshold
          )
          .slice(0, input.limit);
      } catch (error) {
        console.error(
          "[Recommendations] Error getting high compatibility:",
          error
        );
        return [];
      }
    }),
});
