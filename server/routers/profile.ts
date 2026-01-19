import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getUserById, getUserBadges, getUserGroups } from "../db";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const profileRouter = router({
  /**
   * Obter perfil de um usuário (público)
   */
  getPublicProfile: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const user = await getUserById(input.userId);

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado",
        });
      }

      // Retornar apenas informações públicas
      return {
        id: user.id,
        name: user.name,
        photoUrl: user.photoUrl,
        bio: user.bio,
        trustLevel: user.trustLevel,
        trustSubLevel: user.trustSubLevel,
        totalXP: user.totalXP,
        createdAt: user.createdAt,
      };
    }),

  /**
   * Obter perfil completo do usuário autenticado
   */
  getMyProfile: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Usuário não autenticado",
      });
    }

    const user = await getUserById(ctx.user.id);
    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Usuário não encontrado",
      });
    }

    // Obter badges do usuário
    const badges = await getUserBadges(ctx.user.id);

    // Obter grupos do usuário
    const groups = await getUserGroups(ctx.user.id);

    return {
      ...user,
      badges: badges.map((b) => b.badges),
      groups: groups.map((g) => g.groups),
    };
  }),

  /**
   * Atualizar perfil do usuário
   */
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().optional(),
        bio: z.string().optional(),
        photoUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao conectar ao banco de dados",
        });
      }

      const updateData: Record<string, any> = {};
      if (input.name) updateData.name = input.name;
      if (input.bio) updateData.bio = input.bio;
      if (input.photoUrl) updateData.photoUrl = input.photoUrl;

      await db.update(users).set(updateData).where(eq(users.id, ctx.user.id));

      const updatedUser = await getUserById(ctx.user.id);
      return updatedUser;
    }),

  /**
   * Obter badges do usuário
   */
  getBadges: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Usuário não autenticado",
      });
    }

    const badges = await getUserBadges(ctx.user.id);
    return badges.map((b) => b.badges);
  }),

  /**
   * Obter grupos do usuário
   */
  getGroups: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Usuário não autenticado",
      });
    }

    const groups = await getUserGroups(ctx.user.id);
    return groups.map((g) => g.groups);
  }),

  /**
   * Obter progresso de confiabilidade do usuário
   */
  getTrustProgress: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Usuário não autenticado",
      });
    }

    const user = await getUserById(ctx.user.id);
    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Usuário não encontrado",
      });
    }

    return {
      currentLevel: user.trustLevel,
      currentSubLevel: user.trustSubLevel,
      nextLevel: user.trustLevel === 5 ? 5 : user.trustLevel + 1,
      nextSubLevel: user.trustSubLevel === 10 ? 10 : user.trustSubLevel + 1,
      totalXP: user.totalXP,
      totalPoints: user.totalPoints,
    };
  }),
});
