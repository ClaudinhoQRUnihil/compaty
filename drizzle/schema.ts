import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
  uniqueIndex,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Tabela de usuários estendida com campos de confiabilidade e gamificação
 */
export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    
    // Campos de confiabilidade e progressão
    trustLevel: int("trustLevel").default(1).notNull(), // 1-5
    trustSubLevel: int("trustSubLevel").default(1).notNull(), // 1-10
    
    // Perfil do usuário
    photoUrl: text("photoUrl"),
    bio: text("bio"),
    
    // Gamificação
    totalXP: int("totalXP").default(0).notNull(),
    totalPoints: int("totalPoints").default(0).notNull(),
    
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("email_idx").on(table.email),
    trustLevelIdx: index("trustLevel_idx").on(table.trustLevel),
  })
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Questionários estruturados em 5 níveis × 10 subníveis
 */
export const questionnaires = mysqlTable(
  "questionnaires",
  {
    id: int("id").autoincrement().primaryKey(),
    level: int("level").notNull(), // 1-5
    subLevel: int("subLevel").notNull(), // 1-10
    category: mysqlEnum("category", [
      "pessoal",
      "amorosa",
      "amizade",
      "profissional",
      "grupos",
    ]).notNull(),
    subcategory: varchar("subcategory", { length: 100 }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    questionCount: int("questionCount").default(20).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    levelSubLevelIdx: uniqueIndex("level_subLevel_category_idx").on(
      table.level,
      table.subLevel,
      table.category
    ),
    categoryIdx: index("category_idx").on(table.category),
  })
);

export type Questionnaire = typeof questionnaires.$inferSelect;
export type InsertQuestionnaire = typeof questionnaires.$inferInsert;

/**
 * Perguntas individuais dentro de cada questionário
 */
export const questions = mysqlTable(
  "questions",
  {
    id: int("id").autoincrement().primaryKey(),
    questionnaireId: int("questionnaireId")
      .notNull()
      .references(() => questionnaires.id, { onDelete: "cascade" }),
    questionNumber: int("questionNumber").notNull(), // 1-20
    text: text("text").notNull(),
    questionType: mysqlEnum("questionType", [
      "multiple_choice",
      "scale",
      "yes_no",
      "text",
      "date",
    ]).default("multiple_choice"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    questionnaireIdx: index("questionnaireId_idx").on(table.questionnaireId),
  })
);

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = typeof questions.$inferInsert;

/**
 * Opções de resposta para perguntas
 */
export const answers = mysqlTable(
  "answers",
  {
    id: int("id").autoincrement().primaryKey(),
    questionId: int("questionId")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    text: varchar("text", { length: 500 }).notNull(),
    score: decimal("score", { precision: 3, scale: 2 }).default("0.00"), // 0-1 para compatibilidade
    order: int("order").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    questionIdx: index("questionId_idx").on(table.questionId),
  })
);

export type Answer = typeof answers.$inferSelect;
export type InsertAnswer = typeof answers.$inferInsert;

/**
 * Respostas dos usuários aos questionários
 */
export const userResponses = mysqlTable(
  "userResponses",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: int("questionId")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    answerId: int("answerId")
      .notNull()
      .references(() => answers.id, { onDelete: "cascade" }),
    responseText: text("responseText"), // Para respostas de texto livre
    timestamp: timestamp("timestamp").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("userId_idx").on(table.userId),
    questionIdx: index("questionId_idx").on(table.questionId),
    userQuestionIdx: uniqueIndex("userId_questionId_idx").on(
      table.userId,
      table.questionId
    ),
  })
);

export type UserResponse = typeof userResponses.$inferSelect;
export type InsertUserResponse = typeof userResponses.$inferInsert;

/**
 * Scores de compatibilidade entre usuários
 */
export const compatibilityScores = mysqlTable(
  "compatibilityScores",
  {
    id: int("id").autoincrement().primaryKey(),
    userId1: int("userId1")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    userId2: int("userId2")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    category: mysqlEnum("category", [
      "amorosa",
      "amizade",
      "profissional",
      "grupos",
      "valores",
      "geral",
    ]).notNull(),
    percentage: decimal("percentage", { precision: 5, scale: 2 }).notNull(), // 0-100
    commonAnswers: int("commonAnswers").default(0),
    totalQuestions: int("totalQuestions").default(0),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userPairIdx: uniqueIndex("userId1_userId2_category_idx").on(
      table.userId1,
      table.userId2,
      table.category
    ),
    user1Idx: index("userId1_idx").on(table.userId1),
    user2Idx: index("userId2_idx").on(table.userId2),
  })
);

export type CompatibilityScore = typeof compatibilityScores.$inferSelect;
export type InsertCompatibilityScore = typeof compatibilityScores.$inferInsert;

/**
 * Conexões sociais entre usuários (amigos, crushes, etc)
 */
export const userConnections = mysqlTable(
  "userConnections",
  {
    id: int("id").autoincrement().primaryKey(),
    userId1: int("userId1")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    userId2: int("userId2")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    connectionType: mysqlEnum("connectionType", [
      "friend",
      "crush",
      "blocked",
      "pending",
    ]).notNull(),
    status: mysqlEnum("status", ["active", "inactive", "rejected"]).default(
      "active"
    ),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userPairIdx: uniqueIndex("userId1_userId2_idx").on(
      table.userId1,
      table.userId2
    ),
    user1Idx: index("userId1_idx").on(table.userId1),
    user2Idx: index("userId2_idx").on(table.userId2),
  })
);

export type UserConnection = typeof userConnections.$inferSelect;
export type InsertUserConnection = typeof userConnections.$inferInsert;

/**
 * Badges e conquistas
 */
export const badges = mysqlTable(
  "badges",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    icon: text("icon"), // URL ou emoji
    unlockedAtLevel: int("unlockedAtLevel"), // Nível em que é desbloqueado
    unlockedAtSubLevel: int("unlockedAtSubLevel"), // Subnível em que é desbloqueado
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export type Badge = typeof badges.$inferSelect;
export type InsertBadge = typeof badges.$inferInsert;

/**
 * Badges conquistadas por usuários
 */
export const userBadges = mysqlTable(
  "userBadges",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeId: int("badgeId")
      .notNull()
      .references(() => badges.id, { onDelete: "cascade" }),
    unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
  },
  (table) => ({
    userBadgeIdx: uniqueIndex("userId_badgeId_idx").on(
      table.userId,
      table.badgeId
    ),
    userIdx: index("userId_idx").on(table.userId),
  })
);

export type UserBadge = typeof userBadges.$inferSelect;
export type InsertUserBadge = typeof userBadges.$inferInsert;

/**
 * Grupos e comunidades
 */
export const groups = mysqlTable(
  "groups",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }),
    creatorId: int("creatorId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    memberCount: int("memberCount").default(1),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    creatorIdx: index("creatorId_idx").on(table.creatorId),
  })
);

export type Group = typeof groups.$inferSelect;
export type InsertGroup = typeof groups.$inferInsert;

/**
 * Membros de grupos
 */
export const groupMembers = mysqlTable(
  "groupMembers",
  {
    id: int("id").autoincrement().primaryKey(),
    groupId: int("groupId")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: int("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: mysqlEnum("role", ["admin", "moderator", "member"]).default("member"),
    joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  },
  (table) => ({
    groupUserIdx: uniqueIndex("groupId_userId_idx").on(
      table.groupId,
      table.userId
    ),
    groupIdx: index("groupId_idx").on(table.groupId),
    userIdx: index("userId_idx").on(table.userId),
  })
);

export type GroupMember = typeof groupMembers.$inferSelect;
export type InsertGroupMember = typeof groupMembers.$inferInsert;

/**
 * Mensagens de chat entre usuários
 */
export const chatMessages = mysqlTable(
  "chatMessages",
  {
    id: int("id").autoincrement().primaryKey(),
    senderId: int("senderId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recipientId: int("recipientId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    isRead: boolean("isRead").default(false),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    senderIdx: index("senderId_idx").on(table.senderId),
    recipientIdx: index("recipientId_idx").on(table.recipientId),
    conversationIdx: index("senderId_recipientId_idx").on(
      table.senderId,
      table.recipientId
    ),
  })
);

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;
