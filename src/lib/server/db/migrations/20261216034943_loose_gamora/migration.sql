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
INSERT INTO `__new_tasks`(`id`, `organization_id`, `title`, `description`, `status`, `priority`, `sort_order`, `created_by`, `due_date`, `completed_at`, `created_at`, `updated_at`, `version`) SELECT `id`, `organization_id`, `title`, `description`, `status`, `priority`, `sort_order`, `created_by`, `due_date`, `completed_at`, `created_at`, `updated_at`, `version` FROM `tasks`;--> statement-breakpoint
DROP TABLE `tasks`;--> statement-breakpoint
ALTER TABLE `__new_tasks` RENAME TO `tasks`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX IF EXISTS `tasks_org_sort_idx`;--> statement-breakpoint
CREATE INDEX `tasks_org_status_idx` ON `tasks` (`organization_id`,`status`);--> statement-breakpoint
CREATE INDEX `tasks_org_priority_idx` ON `tasks` (`organization_id`,`priority`);--> statement-breakpoint
CREATE INDEX `tasks_org_due_date_idx` ON `tasks` (`organization_id`,`due_date`);--> statement-breakpoint
CREATE INDEX `tasks_createdBy_idx` ON `tasks` (`organization_id`,`created_by`);--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_id_org_unique` ON `tasks` (`id`,`organization_id`);
