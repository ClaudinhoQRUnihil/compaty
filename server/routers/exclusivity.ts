import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getAccessPermissions, getNextExclusivityMilestone, EXCLUSIVITY_LEVELS } from "@shared/exclusivity";
import { getGeneralCompatibilityScore, getCategoryCompatibilityScore } from "../db-exclusivity";

export const exclusivityRouter = router({
  /**
   * Obter permissões de acesso com outro usuário
   */
  getAccessPermissions: protectedProcedure
    .input(z.object({ targetUserId: z.number() }))
    .query(async ({ ctx, input }) => {
      const compatibility = await getGeneralCompatibilityScore(ctx.user.id, input.targetUserId);
      const permissions = getAccessPermissions(compatibility);

      return {
        ...permissions,
        targetUserId: input.targetUserId,
      };
    }),

  /**
   * Obter informações de exclusividades desbloqueadas
   */
  getUnlockedFeatures: protectedProcedure.query(async ({ ctx }) => {
    const features = {
      basic: EXCLUSIVITY_LEVELS.BASIC.features,
      chat: [],
      audio: [],
      call: [],
      privateMoments: [],
      convergence: [],
    };

    // Aqui você poderia buscar as compatibilidades do usuário com outros usuários
    // e determinar quais recursos estão desbloqueados
    // Por enquanto, retornamos um exemplo

    return {
      unlockedLevels: ["BASIC"],
      features,
      totalConnections: 0,
    };
  }),

  /**
   * Obter próximo marco de exclusividade
   */
  getNextMilestone: protectedProcedure
    .input(z.object({ targetUserId: z.number() }))
    .query(async ({ ctx, input }) => {
      const compatibility = await getGeneralCompatibilityScore(ctx.user.id, input.targetUserId);
      const milestone = getNextExclusivityMilestone(compatibility);

      return {
        ...milestone,
        currentCompatibility: compatibility,
      };
    }),

  /**
   * Verificar se usuário pode acessar um recurso específico
   */
  canAccessFeature: protectedProcedure
    .input(
      z.object({
        targetUserId: z.number(),
        feature: z.enum(["chat", "audio", "call", "privateMoments", "convergence"]),
      })
    )
    .query(async ({ ctx, input }) => {
      const compatibility = await getGeneralCompatibilityScore(ctx.user.id, input.targetUserId);
      const permissions = getAccessPermissions(compatibility);

      const featureAccess = {
        chat: permissions.canChat,
        audio: permissions.canAudio,
        call: permissions.canCall,
        privateMoments: permissions.canPrivateMoments,
        convergence: permissions.canConvergence,
      };

      const hasAccess = featureAccess[input.feature];

      const requiredMap = {
        chat: 50,
        audio: 70,
        call: 85,
        privateMoments: 90,
        convergence: 95,
      };

      return {
        hasAccess,
        compatibility,
        requiredCompatibility: requiredMap[input.feature],
        compatibilityNeeded: Math.max(0, requiredMap[input.feature] - compatibility),
      };
    }),

  /**
   * Obter compatibilidade por categoria
   */
  getCompatibilityByCategory: protectedProcedure
    .input(z.object({ targetUserId: z.number(), category: z.string() }))
    .query(async ({ ctx, input }) => {
      const compatibility = await getCategoryCompatibilityScore(
        ctx.user.id,
        input.targetUserId,
        input.category
      );

      return {
        category: input.category,
        compatibility,
      };
    }),

  /**
   * Obter todos os níveis de exclusividade com descrições
   */
  getAllLevels: protectedProcedure.query(async () => {
    return Object.entries(EXCLUSIVITY_LEVELS).map(([key, value]) => ({
      id: key,
      ...value,
    }));
  }),
});
