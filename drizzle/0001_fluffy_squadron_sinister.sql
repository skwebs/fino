CREATE TABLE "card_billing_cycles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"card_id" uuid NOT NULL,
	"cycle_start_date" timestamp NOT NULL,
	"cycle_end_date" timestamp NOT NULL,
	"statement_date" timestamp NOT NULL,
	"due_date" timestamp NOT NULL,
	"opening_balance" numeric(12, 2) DEFAULT '0' NOT NULL,
	"closing_balance" numeric(12, 2) DEFAULT '0' NOT NULL,
	"status" text DEFAULT 'unpaid' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bank_accounts" ADD COLUMN "ifsc" text;--> statement-breakpoint
ALTER TABLE "bank_accounts" ADD COLUMN "branch" text;--> statement-breakpoint
ALTER TABLE "credit_cards" ADD COLUMN "grace_period_days" integer DEFAULT 20 NOT NULL;--> statement-breakpoint
ALTER TABLE "card_billing_cycles" ADD CONSTRAINT "card_billing_cycles_card_id_credit_cards_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."credit_cards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "card_billing_cycles_card_id_idx" ON "card_billing_cycles" USING btree ("card_id");