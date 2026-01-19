import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createUserConnection,
  getUserConnections,
  sendChatMessage,
  getChatHistory,
  markMessagesAsRead,
  getUserById,
} from "../db";
import { TRPCError } from "@trpc/server";

export const socialRouter = router({
  /**
   * Adicionar um usuário como amigo ou crush
   */
  addConnection: protectedProcedure
    .input(
      z.object({
        targetUserId: z.number(),
        connectionType: z.enum(["friend", "crush", "blocked"]),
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
          message: "Não é possível adicionar a si mesmo",
        });
      }

      const targetUser = await getUserById(input.targetUserId);
      if (!targetUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado",
        });
      }

      await createUserConnection(
        ctx.user.id,
        input.targetUserId,
        input.connectionType
      );

      return { success: true };
    }),

  /**
   * Obter conexões do usuário (amigos, crushes, bloqueados)
   */
  getConnections: protectedProcedure
    .input(
      z.object({
        connectionType: z
          .enum(["friend", "crush", "blocked", "pending"])
          .optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      const connections = await getUserConnections(
        ctx.user.id,
        input.connectionType
      );

      // Enriquecer com dados do usuário conectado
      const enrichedConnections = await Promise.all(
        connections.map(async (conn) => {
          const connectedUser = await getUserById(conn.userId2);
          return {
            ...conn,
            connectedUser,
          };
        })
      );

      return enrichedConnections;
    }),

  /**
   * Enviar mensagem de chat
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        recipientId: z.number(),
        content: z.string().min(1).max(1000),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      if (ctx.user.id === input.recipientId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não é possível enviar mensagem para si mesmo",
        });
      }

      const recipient = await getUserById(input.recipientId);
      if (!recipient) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Destinatário não encontrado",
        });
      }

      await sendChatMessage(
        ctx.user.id,
        input.recipientId,
        input.content
      );

      return { success: true };
    }),

  /**
   * Obter histórico de chat com um usuário
   */
  getChatHistory: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      const history = await getChatHistory(ctx.user.id, input.userId);

      // Marcar mensagens como lidas
      await markMessagesAsRead(ctx.user.id, input.userId);

      return history.slice(-input.limit);
    }),

  /**
   * Marcar mensagens como lidas
   */
  markAsRead: protectedProcedure
    .input(z.object({ senderId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado",
        });
      }

      await markMessagesAsRead(ctx.user.id, input.senderId);

      return { success: true };
    }),
});
