CREATE TABLE "treatment_rate" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheme" text NOT NULL,
	"code" text NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"speciality" text NOT NULL,
	"tier" smallint NOT NULL,
	"non_nabh_paise" bigint NOT NULL,
	"nabh_paise" bigint NOT NULL,
	"super_speciality_paise" bigint NOT NULL,
	"effective_from" date NOT NULL,
	"source_record_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "treatment_rate_tier" CHECK ("treatment_rate"."tier" between 1 and 3),
	CONSTRAINT "treatment_rate_nonnegative" CHECK ("treatment_rate"."non_nabh_paise" >= 0 and "treatment_rate"."nabh_paise" >= 0 and "treatment_rate"."super_speciality_paise" >= 0),
	CONSTRAINT "treatment_rate_slug_format" CHECK ("treatment_rate"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
ALTER TABLE "treatment_rate" ADD CONSTRAINT "treatment_rate_source_record_id_source_record_id_fk" FOREIGN KEY ("source_record_id") REFERENCES "public"."source_record"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "treatment_rate_uq" ON "treatment_rate" USING btree ("scheme","code","tier");--> statement-breakpoint
CREATE INDEX "treatment_rate_slug_idx" ON "treatment_rate" USING btree ("scheme","slug");--> statement-breakpoint
CREATE INDEX "treatment_rate_speciality_idx" ON "treatment_rate" USING btree ("scheme","speciality");