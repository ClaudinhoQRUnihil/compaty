import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  questionnaires,
  questions,
  answers,
  userResponses,
  compatibilityScores,
  userConnections,
  badges,
  userBadges,
  groups,
  groupMembers,
  chatMessages,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============= QUESTIONÁRIOS =============

export async function getQuestionnairesByLevel(level: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(questionnaires)
    .where(eq(questionnaires.level, level));
}

export async function getQuestionnaireByLevelAndSubLevel(
  level: number,
  subLevel: number,
  category: string
) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(questionnaires)
    .where(
      and(
        eq(questionnaires.level, level),
        eq(questionnaires.subLevel, subLevel),
        eq(questionnaires.category, category as any)
      )
    )
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getQuestionsForQuestionnaire(questionnaireId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(questions)
    .where(eq(questions.questionnaireId, questionnaireId));
}

export async function getAnswersForQuestion(questionId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(answers)
    .where(eq(answers.questionId, questionId));
}

// ============= RESPOSTAS DO USUÁRIO =============

export async function saveUserResponse(
  userId: number,
  questionId: number,
  answerId: number,
  responseText?: string
) {
  const db = await getDb();
  if (!db) return undefined;

  return await db.insert(userResponses).values({
    userId,
    questionId,
    answerId,
    responseText,
  });
}

export async function getUserResponsesForQuestionnaire(
  userId: number,
  questionnaireId: number
) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(userResponses)
    .innerJoin(questions, eq(userResponses.questionId, questions.id))
    .where(
      and(
        eq(userResponses.userId, userId),
        eq(questions.questionnaireId, questionnaireId)
      )
    );
}

export async function getUserCompletedQuestionnaireIds(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({ questionnaireId: questions.questionnaireId })
    .from(userResponses)
    .innerJoin(questions, eq(userResponses.questionId, questions.id))
    .where(eq(userResponses.userId, userId));

  const uniqueIds = new Set(result.map((r) => r.questionnaireId));
  return Array.from(uniqueIds);
}

// ============= COMPATIBILIDADE =============

export async function getCompatibilityScore(
  userId1: number,
  userId2: number,
  category: string
) {
  const db = await getDb();
  if (!db) return undefined;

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

  return result.length > 0 ? result[0] : undefined;
}

export async function saveCompatibilityScore(
  userId1: number,
  userId2: number,
  category: string,
  percentage: number,
  commonAnswers: number,
  totalQuestions: number
) {
  const db = await getDb();
  if (!db) return undefined;

  return await db
    .insert(compatibilityScores)
    .values({
      userId1,
      userId2,
      category: category as any,
      percentage: percentage.toString(),
      commonAnswers,
      totalQuestions,
    })
    .onDuplicateKeyUpdate({
      set: {
        percentage: percentage.toString(),
        commonAnswers,
        totalQuestions,
        updatedAt: new Date(),
      },
    });
}

export async function getCompatibleUsers(
  userId: number,
  category: string,
  limit: number = 20
) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select({
      user: users,
      compatibility: compatibilityScores.percentage,
    })
    .from(compatibilityScores)
    .innerJoin(users, eq(compatibilityScores.userId2, users.id))
    .where(
      and(
        eq(compatibilityScores.userId1, userId),
        eq(compatibilityScores.category, category as any)
      )
    )
    .orderBy(desc(compatibilityScores.percentage))
    .limit(limit);
}

// ============= CONEXÕES SOCIAIS =============

export async function createUserConnection(
  userId1: number,
  userId2: number,
  connectionType: string
) {
  const db = await getDb();
  if (!db) return undefined;

  return await db.insert(userConnections).values({
    userId1,
    userId2,
    connectionType: connectionType as any,
  });
}

export async function getUserConnections(
  userId: number,
  connectionType?: string
) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(userConnections.userId1, userId)];
  if (connectionType) {
    conditions.push(eq(userConnections.connectionType, connectionType as any));
  }

  return await db
    .select()
    .from(userConnections)
    .where(and(...conditions));
}

// ============= BADGES =============

export async function getUserBadges(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(userBadges)
    .innerJoin(badges, eq(userBadges.badgeId, badges.id))
    .where(eq(userBadges.userId, userId));
}

export async function awardBadgeToUser(userId: number, badgeId: number) {
  const db = await getDb();
  if (!db) return undefined;

  return await db
    .insert(userBadges)
    .values({
      userId,
      badgeId,
    })
    .onDuplicateKeyUpdate({
      set: { unlockedAt: new Date() },
    });
}

// ============= GRUPOS =============

export async function createGroup(
  name: string,
  description: string | undefined,
  category: string | undefined,
  creatorId: number
) {
  const db = await getDb();
  if (!db) return undefined;

  return await db.insert(groups).values({
    name,
    description,
    category,
    creatorId,
  });
}

export async function getUserGroups(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(groups)
    .innerJoin(groupMembers, eq(groups.id, groupMembers.groupId))
    .where(eq(groupMembers.userId, userId));
}

export async function addGroupMember(
  groupId: number,
  userId: number,
  role: string = "member"
) {
  const db = await getDb();
  if (!db) return undefined;

  return await db.insert(groupMembers).values({
    groupId,
    userId,
    role: role as any,
  });
}

// ============= CHAT =============

export async function sendChatMessage(
  senderId: number,
  recipientId: number,
  content: string
) {
  const db = await getDb();
  if (!db) return undefined;

  return await db.insert(chatMessages).values({
    senderId,
    recipientId,
    content,
  });
}

export async function getChatHistory(userId1: number, userId2: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(chatMessages)
    .where(
      sql`(${chatMessages.senderId} = ${userId1} AND ${chatMessages.recipientId} = ${userId2}) 
          OR (${chatMessages.senderId} = ${userId2} AND ${chatMessages.recipientId} = ${userId1})`
    )
    .orderBy(chatMessages.createdAt);
}

export async function markMessagesAsRead(userId: number, senderId: number) {
  const db = await getDb();
  if (!db) return undefined;

  return await db
    .update(chatMessages)
    .set({ isRead: true })
    .where(
      and(
        eq(chatMessages.recipientId, userId),
        eq(chatMessages.senderId, senderId)
      )
    );
}
