CREATE TABLE `task_assignments` (
	`id` text PRIMARY KEY,
	`task_id` text NOT NULL,
	`member_id` text,
	`team_id` text,
	`role` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT `fk_task_assignments_task_id_tasks_id_fk` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_task_assignments_member_id_member_id_fk` FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_task_assignments_team_id_team_id_fk` FOREIGN KEY (`team_id`) REFERENCES `team`(`id`) ON DELETE CASCADE,
	CONSTRAINT "task_assignment_target_check" CHECK(
         (
         CASE WHEN "member_id" IS NOT NULL THEN 1 ELSE 0 END
         +
         CASE WHEN "team_id" IS NOT NULL THEN 1 ELSE 0 END
         +
         CASE WHEN "role" IS NOT NULL THEN 1 ELSE 0 END
         ) = 1
         )
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY,
	`organization_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'todo' NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`sort_order` text NOT NULL,
	`created_by` text,
	`due_date` integer,
	`completed_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT `fk_tasks_organization_id_organization_id_fk` FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_tasks_created_by_user_id_fk` FOREIGN KEY (`created_by`) REFERENCES `user`(`id`) ON DELETE SET NULL,
	CONSTRAINT "tasks_status_check" CHECK("status" IN (
         'todo',
         'in_progress',
         'in_review',
         'completed',
         'cancelled'
         )),
	CONSTRAINT "tasks_priority_check" CHECK("priority" IN (
         'low',
         'medium',
         'high',
         'urgent'
         ))
);
--> statement-breakpoint
CREATE TABLE `team` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`member_count` integer DEFAULT 0 NOT NULL,
	`organization_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer,
	CONSTRAINT `fk_team_organization_id_organization_id_fk` FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `team_member` (
	`id` text PRIMARY KEY,
	`team_id` text NOT NULL,
	`user_id` text NOT NULL,
	`membership_key` text UNIQUE,
	`created_at` integer,
	CONSTRAINT `fk_team_member_team_id_team_id_fk` FOREIGN KEY (`team_id`) REFERENCES `team`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_team_member_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE `invitation` ADD `team_id` text;--> statement-breakpoint
ALTER TABLE `session` ADD `active_team_id` text;--> statement-breakpoint
CREATE UNIQUE INDEX `task_assignment_member_unique` ON `task_assignments` (`task_id`,`member_id`) WHERE "task_assignments"."member_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `task_assignment_team_unique` ON `task_assignments` (`task_id`,`team_id`) WHERE "task_assignments"."team_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `task_assignment_role_unique` ON `task_assignments` (`task_id`,`role`) WHERE "task_assignments"."role" IS NOT NULL;--> statement-breakpoint
CREATE INDEX `task_assignment_task_idx` ON `task_assignments` (`task_id`);--> statement-breakpoint
CREATE INDEX `task_assignment_member_idx` ON `task_assignments` (`member_id`);--> statement-breakpoint
CREATE INDEX `task_assignment_team_idx` ON `task_assignments` (`team_id`);--> statement-breakpoint
CREATE INDEX `task_assignment_role_idx` ON `task_assignments` (`role`);--> statement-breakpoint
CREATE INDEX `tasks_org_sort_idx` ON `tasks` (`organization_id`,`sort_order`,`id`);--> statement-breakpoint
CREATE INDEX `tasks_org_status_idx` ON `tasks` (`organization_id`,`status`);--> statement-breakpoint
CREATE INDEX `tasks_org_priority_idx` ON `tasks` (`organization_id`,`priority`);--> statement-breakpoint
CREATE INDEX `tasks_org_due_date_idx` ON `tasks` (`organization_id`,`due_date`);--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_id_org_unique` ON `tasks` (`id`,`organization_id`);--> statement-breakpoint
CREATE INDEX `team_organizationId_idx` ON `team` (`organization_id`);--> statement-breakpoint
CREATE INDEX `teamMember_teamId_idx` ON `team_member` (`team_id`);--> statement-breakpoint
CREATE INDEX `teamMember_userId_idx` ON `team_member` (`user_id`);