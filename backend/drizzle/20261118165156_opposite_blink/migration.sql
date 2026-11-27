PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_contacts` (
	`id` text PRIMARY KEY,
	`company_id` text NOT NULL,
	`name` text NOT NULL,
	`designation` text,
	`email` text,
	`linkedin_url` text,
	`notes` text,
	CONSTRAINT `fk_contacts_company_id_companies_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_contacts`(`id`, `company_id`, `name`, `designation`, `email`, `linkedin_url`, `notes`) SELECT `id`, `company_id`, `name`, `designation`, `email`, `linkedin_url`, `notes` FROM `contacts`;--> statement-breakpoint
DROP TABLE `contacts`;--> statement-breakpoint
ALTER TABLE `__new_contacts` RENAME TO `contacts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;