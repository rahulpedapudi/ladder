PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_applications` (
	`id` text PRIMARY KEY,
	`company_id` text NOT NULL,
	`role` text NOT NULL,
	`job_url` text,
	`job_type` text NOT NULL,
	`work_mode` text,
	`salary` integer,
	`currency` text DEFAULT 'INR' NOT NULL,
	`status` text NOT NULL,
	`source` text,
	`applied_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`follow_up_at` text,
	`notes` text,
	CONSTRAINT `fk_applications_company_id_companies_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_applications`(`id`, `company_id`, `role`, `job_url`, `job_type`, `work_mode`, `salary`, `currency`, `status`, `source`, `applied_at`, `follow_up_at`, `notes`) SELECT `id`, `company_id`, `role`, `job_url`, `job_type`, `work_mode`, `salary`, `currency`, `status`, `source`, `applied_at`, `follow_up_at`, `notes` FROM `applications`;--> statement-breakpoint
DROP TABLE `applications`;--> statement-breakpoint
ALTER TABLE `__new_applications` RENAME TO `applications`;--> statement-breakpoint
PRAGMA foreign_keys=ON;