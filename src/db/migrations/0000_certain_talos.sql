CREATE TYPE "public"."citation_status" AS ENUM('draft', 'info_complete', 'appeal_generated', 'submitted_tbd', 'submitted_arraignment', 'pending_court_response', 'hearing_scheduled', 'trial_de_novo_requested', 'dismissed', 'reduced', 'traffic_school_granted', 'guilty_upheld', 'appealed_to_appellate', 'closed');--> statement-breakpoint
CREATE TYPE "public"."document_kind" AS ENUM('citation_photo', 'evidence', 'court_letter', 'appeal_draft', 'submitted_appeal', 'other');--> statement-breakpoint
CREATE TABLE "citation_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"citation_id" uuid NOT NULL,
	"kind" "document_kind" NOT NULL,
	"file_path" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"file_size" integer NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "citations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "citation_status" DEFAULT 'draft' NOT NULL,
	"citation_number" text,
	"violation_code" text,
	"violation_description" text,
	"violation_date" date,
	"violation_time" text,
	"violation_location" text,
	"officer_name" text,
	"officer_badge" text,
	"agency" text,
	"court_name" text,
	"court_address" text,
	"fine_amount_cents" integer,
	"due_date" date,
	"license_plate" text,
	"vehicle_make" text,
	"vehicle_model" text,
	"driver_license_number" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"citation_id" uuid NOT NULL,
	"from_status" "citation_status",
	"to_status" "citation_status" NOT NULL,
	"note" text,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"full_name" text NOT NULL,
	"preferred_language" text DEFAULT 'zh-CN' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "citation_documents" ADD CONSTRAINT "citation_documents_citation_id_citations_id_fk" FOREIGN KEY ("citation_id") REFERENCES "public"."citations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "citations" ADD CONSTRAINT "citations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "status_history" ADD CONSTRAINT "status_history_citation_id_citations_id_fk" FOREIGN KEY ("citation_id") REFERENCES "public"."citations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "citation_documents_citation_id_idx" ON "citation_documents" USING btree ("citation_id");--> statement-breakpoint
CREATE INDEX "citations_user_id_idx" ON "citations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "citations_status_idx" ON "citations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "status_history_citation_id_idx" ON "status_history" USING btree ("citation_id");