CREATE TABLE `resumes` (
	`id` text PRIMARY KEY,
	`label` text NOT NULL,
	`file_name` text NOT NULL,
	`storage_key` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
ALTER TABLE `applications` ADD `resume_id` text REFERENCES resumes(id) ON DELETE SET NULL;