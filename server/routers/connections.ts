import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { eq, and } from "drizzle-orm";
import { userConnections, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { getGeneralCompatibilityScore } from "../db-exclusivity";
import { TRPCError } from "@trpc/server";

export const connectionsRouter = router({
  /**
   * Listar amigos do usuário
   */
  getFriends: protectedProcedure
    .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const result = await db
        .select()
        .from(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.connectionType, "friend" as any)
          )
        )
        .limit(input?.limit || 20)
        .offset(input?.offset || 0);

      // Buscar dados dos amigos
      const friendIds = result.map((r) => r.userId2);
      if (friendIds.length === 0) return [];

      // Obter compatibilidade para cada amigo
      const friendsWithCompatibility = await Promise.all(
        result.map(async (connection) => {
          const compatibility = await getGeneralCompatibilityScore(ctx.user.id, connection.userId2);

          return {
            id: connection.userId2,
            compatibility,
            connectedAt: connection.createdAt,
          };
        })
      );

      return friendsWithCompatibility;
    }),

  /**
   * Listar crushes do usuário
   */
  getCrushes: protectedProcedure
    .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const result = await db
        .select()
        .from(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.connectionType, "crush" as any)
          )
        )
        .limit(input?.limit || 20)
        .offset(input?.offset || 0);

      // Obter compatibilidade para cada crush
      const crushesWithCompatibility = await Promise.all(
        result.map(async (connection) => {
          const compatibility = await getGeneralCompatibilityScore(ctx.user.id, connection.userId2);

          return {
            id: connection.userId2,
            compatibility,
            connectedAt: connection.createdAt,
          };
        })
      );

      return crushesWithCompatibility;
    }),

  /**
   * Adicionar amigo
   */
  addFriend: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      if (input.userId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Não pode adicionar a si mesmo" });
      }

      // Verificar se já existe conexão
      const existing = await db
        .select()
        .from(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.userId2, input.userId),
            eq(userConnections.connectionType, "friend" as any)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Já é amigo deste usuário" });
      }

      await db.insert(userConnections).values({
        userId1: ctx.user.id,
        userId2: input.userId,
        connectionType: "friend" as any,
        status: "active" as any,
      });

      return { success: true };
    }),

  /**
   * Adicionar crush
   */
  addCrush: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      if (input.userId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Não pode adicionar a si mesmo" });
      }

      // Verificar se já existe conexão
      const existing = await db
        .select()
        .from(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.userId2, input.userId),
            eq(userConnections.connectionType, "crush" as any)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Já é crush deste usuário" });
      }

      await db.insert(userConnections).values({
        userId1: ctx.user.id,
        userId2: input.userId,
        connectionType: "crush" as any,
        status: "active" as any,
      });

      return { success: true };
    }),

  /**
   * Remover amigo
   */
  removeFriend: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db
        .delete(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.userId2, input.userId),
            eq(userConnections.connectionType, "friend" as any)
          )
        );

      return { success: true };
    }),

  /**
   * Remover crush
   */
  removeCrush: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db
        .delete(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.userId2, input.userId),
            eq(userConnections.connectionType, "crush" as any)
          )
        );

      return { success: true };
    }),

  /**
   * Verificar se é amigo
   */
  isFriend: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return false;

      const result = await db
        .select()
        .from(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.userId2, input.userId),
            eq(userConnections.connectionType, "friend" as any)
          )
        )
        .limit(1);

      return result.length > 0;
    }),

  /**
   * Verificar se é crush
   */
  isCrush: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return false;

      const result = await db
        .select()
        .from(userConnections)
        .where(
          and(
            eq(userConnections.userId1, ctx.user.id),
            eq(userConnections.userId2, input.userId),
            eq(userConnections.connectionType, "crush" as any)
          )
        )
        .limit(1);

      return result.length > 0;
    }),
});
