PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_task_assignments` (
	`id` text PRIMARY KEY,
	`task_id` text NOT NULL,
	`member_id` text,
	`team_id` text,
	`organization_role` text,
	`role` text NOT NULL,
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
         CASE WHEN "organization_role" IS NOT NULL THEN 1 ELSE 0 END
         ) = 1
         ),
	CONSTRAINT "task_assignment_role_check" CHECK("role" IN ('task_owner', 'task_manager', 'task_editor', 'task_contributor', 'task_viewer'))
);
--> statement-breakpoint
INSERT INTO `__new_task_assignments`(`id`, `task_id`, `member_id`, `team_id`, `role`, `created_at`) SELECT `id`, `task_id`, `member_id`, `team_id`, `role`, `created_at` FROM `task_assignments`;--> statement-breakpoint
DROP TABLE `task_assignments`;--> statement-breakpoint
ALTER TABLE `__new_task_assignments` RENAME TO `task_assignments`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tasks` (
	`id` text PRIMARY KEY,
	`organization_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'todo' NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`sort_order` text,
	`created_by` text,
	`due_date` integer,
	`completed_at` integer,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT `fk_tasks_organization_id_organization_id_fk` FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_tasks_created_by_user_id_fk` FOREIGN KEY (`created_by`) REFERENCES `user`(`id`) ON DELETE SET NULL,
	CONSTRAINT "tasks_status_check" CHECK("status" IN ('todo', 'in_progress', 'in_review', 'completed', 'cancelled')),
	CONSTRAINT "tasks_priority_check" CHECK("priority" IN ('low', 'medium', 'high', 'urgent'))
);
--> statement-breakpoint
INSERT INTO `__new_tasks`(`id`, `organization_id`, `title`, `description`, `status`, `priority`, `sort_order`, `created_by`, `due_date`, `completed_at`, `created_at`, `updated_at`, `version`) SELECT `id`, `organization_id`, `title`, `description`, `status`, `priority`, `sort_order`, `created_by`, `due_date`, `completed_at`, `created_at`, `updated_at`, `version` FROM `tasks`;--> statement-breakpoint
DROP TABLE `tasks`;--> statement-breakpoint
ALTER TABLE `__new_tasks` RENAME TO `tasks`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX IF EXISTS `task_assignment_role_idx`;--> statement-breakpoint
CREATE UNIQUE INDEX `task_assignment_member_unique` ON `task_assignments` (`task_id`,`member_id`) WHERE "task_assignments"."member_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `task_assignment_team_unique` ON `task_assignments` (`task_id`,`team_id`) WHERE "task_assignments"."team_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `task_assignment_role_unique` ON `task_assignments` (`task_id`,`organization_role`) WHERE "task_assignments"."organization_role" IS NOT NULL;--> statement-breakpoint
CREATE INDEX `task_assignment_task_idx` ON `task_assignments` (`task_id`);--> statement-breakpoint
CREATE INDEX `task_assignment_member_idx` ON `task_assignments` (`member_id`);--> statement-breakpoint
CREATE INDEX `task_assignment_team_idx` ON `task_assignments` (`team_id`);--> statement-breakpoint
CREATE INDEX `task_assignment_organizationRole_idx` ON `task_assignments` (`organization_role`);--> statement-breakpoint
CREATE INDEX `tasks_org_status_idx` ON `tasks` (`organization_id`,`status`);--> statement-breakpoint
CREATE INDEX `tasks_org_priority_idx` ON `tasks` (`organization_id`,`priority`);--> statement-breakpoint
CREATE INDEX `tasks_org_due_date_idx` ON `tasks` (`organization_id`,`due_date`);--> statement-breakpoint
CREATE INDEX `tasks_createdBy_idx` ON `tasks` (`organization_id`,`created_by`);--> statement-breakpoint
CREATE INDEX `tasks_org_createdAt_id_idx` ON `tasks` (`organization_id`,`created_at`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_id_org_unique` ON `tasks` (`id`,`organization_id`);
