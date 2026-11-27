CREATE TABLE `activities` (
	`id` text PRIMARY KEY,
	`application_id` text,
	`company_id` text,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`occurred_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT `fk_activities_application_id_applications_id_fk` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_activities_company_id_companies_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `follow_ups` (
	`id` text PRIMARY KEY,
	`application_id` text NOT NULL,
	`due_at` text NOT NULL,
	`completed_at` text,
	`notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	CONSTRAINT `fk_follow_ups_application_id_applications_id_fk` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE `contacts` ADD `created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL;