CREATE TABLE `applications` (
	`id` text PRIMARY KEY,
	`company_id` text NOT NULL,
	`role` text NOT NULL,
	`job_url` text,
	`job_type` text NOT NULL,
	`work_mode` text NOT NULL,
	`salary` integer,
	`currency` text DEFAULT 'INR' NOT NULL,
	`status` text NOT NULL,
	`source` text NOT NULL,
	`applied_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`follow_up_at` text NOT NULL,
	`notes` text,
	CONSTRAINT `fk_applications_company_id_companies_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`website` text,
	`industry` text,
	`location` text
);
--> statement-breakpoint
CREATE TABLE `contacts` (
	`id` text PRIMARY KEY,
	`company_id` text NOT NULL,
	`name` text NOT NULL,
	`designation` text NOT NULL,
	`email` text NOT NULL,
	`linkedin_url` text,
	`notes` text,
	CONSTRAINT `fk_contacts_company_id_companies_id_fk` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
);
