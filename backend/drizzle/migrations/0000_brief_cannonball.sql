CREATE TABLE `bank_statements` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text,
	`bank_name` text NOT NULL,
	`account_number` text,
	`period_from` text,
	`period_to` text,
	`total_credits` real DEFAULT 0,
	`total_debits` real DEFAULT 0,
	`closing_balance` real DEFAULT 0,
	`file_key` text,
	`status` text DEFAULT 'PARSED',
	`created_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` text PRIMARY KEY NOT NULL,
	`gstin` text NOT NULL,
	`legal_name` text NOT NULL,
	`trade_name` text,
	`state_code` text NOT NULL,
	`email` text,
	`phone` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `clients_gstin_unique` ON `clients` (`gstin`);--> statement-breakpoint
CREATE TABLE `gst_returns` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text,
	`statement_id` text,
	`return_type` text NOT NULL,
	`return_period` text NOT NULL,
	`fy` text NOT NULL,
	`gross_turnover` real DEFAULT 0,
	`taxable_turnover` real DEFAULT 0,
	`total_output_tax` real DEFAULT 0,
	`total_itc_claimed` real DEFAULT 0,
	`net_tax_payable` real DEFAULT 0,
	`is_nil` integer DEFAULT 0,
	`status` text DEFAULT 'DRAFT',
	`portal_json_payload` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`statement_id` text,
	`date` text NOT NULL,
	`value_date` text,
	`particulars` text NOT NULL,
	`chq_no` text,
	`type` text NOT NULL,
	`amount` real NOT NULL,
	`balance` real,
	`category` text DEFAULT 'OTHER' NOT NULL,
	`tax_rate` real DEFAULT 18,
	`itc_eligible` integer DEFAULT 0,
	`taxable_value` real DEFAULT 0,
	`igst` real DEFAULT 0,
	`cgst` real DEFAULT 0,
	`sgst` real DEFAULT 0,
	`notes` text,
	FOREIGN KEY (`statement_id`) REFERENCES `bank_statements`(`id`) ON UPDATE no action ON DELETE no action
);
