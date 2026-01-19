CREATE TABLE `answers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`questionId` int NOT NULL,
	`text` varchar(500) NOT NULL,
	`score` decimal(3,2) DEFAULT '0.00',
	`order` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `answers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`icon` text,
	`unlockedAtLevel` int,
	`unlockedAtSubLevel` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `badges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` int NOT NULL,
	`recipientId` int NOT NULL,
	`content` text NOT NULL,
	`isRead` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chatMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `compatibilityScores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId1` int NOT NULL,
	`userId2` int NOT NULL,
	`category` enum('amorosa','amizade','profissional','grupos','valores','geral') NOT NULL,
	`percentage` decimal(5,2) NOT NULL,
	`commonAnswers` int DEFAULT 0,
	`totalQuestions` int DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `compatibilityScores_id` PRIMARY KEY(`id`),
	CONSTRAINT `userId1_userId2_category_idx` UNIQUE(`userId1`,`userId2`,`category`)
);
--> statement-breakpoint
CREATE TABLE `groupMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('admin','moderator','member') DEFAULT 'member',
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `groupMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `groupId_userId_idx` UNIQUE(`groupId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`creatorId` int NOT NULL,
	`memberCount` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `questionnaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`level` int NOT NULL,
	`subLevel` int NOT NULL,
	`category` enum('amorosa','amizade','profissional','grupos','valores') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`questionCount` int NOT NULL DEFAULT 20,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `questionnaires_id` PRIMARY KEY(`id`),
	CONSTRAINT `level_subLevel_category_idx` UNIQUE(`level`,`subLevel`,`category`)
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`questionnaireId` int NOT NULL,
	`questionNumber` int NOT NULL,
	`text` text NOT NULL,
	`questionType` enum('multiple_choice','scale','yes_no','text') DEFAULT 'multiple_choice',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userBadges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`badgeId` int NOT NULL,
	`unlockedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userBadges_id` PRIMARY KEY(`id`),
	CONSTRAINT `userId_badgeId_idx` UNIQUE(`userId`,`badgeId`)
);
--> statement-breakpoint
CREATE TABLE `userConnections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId1` int NOT NULL,
	`userId2` int NOT NULL,
	`connectionType` enum('friend','crush','blocked','pending') NOT NULL,
	`status` enum('active','inactive','rejected') DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userConnections_id` PRIMARY KEY(`id`),
	CONSTRAINT `userId1_userId2_idx` UNIQUE(`userId1`,`userId2`)
);
--> statement-breakpoint
CREATE TABLE `userResponses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`questionId` int NOT NULL,
	`answerId` int NOT NULL,
	`responseText` text,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userResponses_id` PRIMARY KEY(`id`),
	CONSTRAINT `userId_questionId_idx` UNIQUE(`userId`,`questionId`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `trustLevel` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `trustSubLevel` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `photoUrl` text;--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `users` ADD `totalXP` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `totalPoints` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `answers` ADD CONSTRAINT `answers_questionId_questions_id_fk` FOREIGN KEY (`questionId`) REFERENCES `questions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `chatMessages` ADD CONSTRAINT `chatMessages_senderId_users_id_fk` FOREIGN KEY (`senderId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `chatMessages` ADD CONSTRAINT `chatMessages_recipientId_users_id_fk` FOREIGN KEY (`recipientId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `compatibilityScores` ADD CONSTRAINT `compatibilityScores_userId1_users_id_fk` FOREIGN KEY (`userId1`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `compatibilityScores` ADD CONSTRAINT `compatibilityScores_userId2_users_id_fk` FOREIGN KEY (`userId2`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupMembers` ADD CONSTRAINT `groupMembers_groupId_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `groups`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groupMembers` ADD CONSTRAINT `groupMembers_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `groups` ADD CONSTRAINT `groups_creatorId_users_id_fk` FOREIGN KEY (`creatorId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_questionnaireId_questionnaires_id_fk` FOREIGN KEY (`questionnaireId`) REFERENCES `questionnaires`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userBadges` ADD CONSTRAINT `userBadges_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userBadges` ADD CONSTRAINT `userBadges_badgeId_badges_id_fk` FOREIGN KEY (`badgeId`) REFERENCES `badges`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userConnections` ADD CONSTRAINT `userConnections_userId1_users_id_fk` FOREIGN KEY (`userId1`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userConnections` ADD CONSTRAINT `userConnections_userId2_users_id_fk` FOREIGN KEY (`userId2`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userResponses` ADD CONSTRAINT `userResponses_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userResponses` ADD CONSTRAINT `userResponses_questionId_questions_id_fk` FOREIGN KEY (`questionId`) REFERENCES `questions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userResponses` ADD CONSTRAINT `userResponses_answerId_answers_id_fk` FOREIGN KEY (`answerId`) REFERENCES `answers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `questionId_idx` ON `answers` (`questionId`);--> statement-breakpoint
CREATE INDEX `senderId_idx` ON `chatMessages` (`senderId`);--> statement-breakpoint
CREATE INDEX `recipientId_idx` ON `chatMessages` (`recipientId`);--> statement-breakpoint
CREATE INDEX `senderId_recipientId_idx` ON `chatMessages` (`senderId`,`recipientId`);--> statement-breakpoint
CREATE INDEX `userId1_idx` ON `compatibilityScores` (`userId1`);--> statement-breakpoint
CREATE INDEX `userId2_idx` ON `compatibilityScores` (`userId2`);--> statement-breakpoint
CREATE INDEX `groupId_idx` ON `groupMembers` (`groupId`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `groupMembers` (`userId`);--> statement-breakpoint
CREATE INDEX `creatorId_idx` ON `groups` (`creatorId`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `questionnaires` (`category`);--> statement-breakpoint
CREATE INDEX `questionnaireId_idx` ON `questions` (`questionnaireId`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `userBadges` (`userId`);--> statement-breakpoint
CREATE INDEX `userId1_idx` ON `userConnections` (`userId1`);--> statement-breakpoint
CREATE INDEX `userId2_idx` ON `userConnections` (`userId2`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `userResponses` (`userId`);--> statement-breakpoint
CREATE INDEX `questionId_idx` ON `userResponses` (`questionId`);--> statement-breakpoint
CREATE INDEX `email_idx` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `trustLevel_idx` ON `users` (`trustLevel`);