CREATE TABLE `chat_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`couple_id` int NOT NULL,
	`sender_id` int NOT NULL,
	`content` text NOT NULL,
	`is_moderated` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `couples` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user1_id` int NOT NULL,
	`user2_id` int,
	`invite_code` varchar(10) NOT NULL,
	`status` enum('pending','active','blocked') NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`connected_at` timestamp,
	CONSTRAINT `couples_id` PRIMARY KEY(`id`),
	CONSTRAINT `couples_invite_code_unique` UNIQUE(`invite_code`)
);
--> statement-breakpoint
CREATE TABLE `sanctions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`couple_id` int NOT NULL,
	`reason` text NOT NULL,
	`severity` enum('warning','temporary','permanent') NOT NULL DEFAULT 'warning',
	`expires_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sanctions_id` PRIMARY KEY(`id`)
);
