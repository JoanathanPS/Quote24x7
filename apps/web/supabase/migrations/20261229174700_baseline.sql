-- Baseline: the live Quote24x7 schema on 2026-12-29, before keepalive_ping.
-- Recorded as applied on the live project. Do not run it there.


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

COMMENT ON SCHEMA "public" IS 'standard public schema';

CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";

CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";

SET default_tablespace = '';

SET default_table_access_method = "heap";

CREATE TABLE IF NOT EXISTS "public"."ai_decisions" (
    "id" "text" NOT NULL,
    "thread_id" "text" NOT NULL,
    "profile_id" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "source" "text" NOT NULL,
    "model" "text",
    "action" "text" NOT NULL,
    "original_action" "text",
    "customer_summary" "text",
    "identified_needs" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "recommended_categories" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "referenced_plan_ids" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "assumptions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "follow_up_questions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "reasoning_summary" "text",
    "confidence" numeric,
    "human_review_reasons" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "validation" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "failure_category" "text",
    "failure_detail" "text",
    "latency_ms" integer,
    "catalogue_version" "text",
    "provider" "text",
    "decision_source" "text",
    "fallback_reason" "text",
    "prompt_tokens" integer,
    "completion_tokens" integer
);

ALTER TABLE "public"."ai_decisions" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."app_settings" (
    "key" "text" NOT NULL,
    "value" "jsonb" NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."app_settings" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."benchmark_runs" (
    "id" "text" NOT NULL,
    "dataset_version" "text" NOT NULL,
    "provider" "text" NOT NULL,
    "started_at" timestamp with time zone NOT NULL,
    "cases" integer NOT NULL,
    "repeats" integer DEFAULT 1 NOT NULL,
    "result" "jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "benchmark_runs_dataset_version_check" CHECK (("dataset_version" = ANY (ARRAY['v1'::"text", 'v2'::"text"])))
);

ALTER TABLE "public"."benchmark_runs" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_addon_grants" (
    "addon_id" "text" NOT NULL,
    "unit" "text" NOT NULL,
    "quantity" bigint NOT NULL,
    CONSTRAINT "catalogue_addon_grants_quantity_check" CHECK (("quantity" > 0))
);

ALTER TABLE "public"."catalogue_addon_grants" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_addons" (
    "id" "text" NOT NULL,
    "catalogue_version_id" "text" NOT NULL,
    "name" "text" NOT NULL,
    "billing_period" "text" NOT NULL,
    "display_order" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "catalogue_addons_billing_period_check" CHECK (("billing_period" = ANY (ARRAY['annual'::"text", 'monthly'::"text", 'per_credit'::"text"])))
);

ALTER TABLE "public"."catalogue_addons" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_feature_matrix" (
    "plan_id" "text" NOT NULL,
    "feature_key" "text" NOT NULL,
    "feature_label" "text" NOT NULL,
    "value_raw" "text" NOT NULL,
    "value_kind" "text" NOT NULL,
    "value_number" bigint,
    "source_id" "text" NOT NULL,
    "display_order" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "catalogue_feature_matrix_value_kind_check" CHECK (("value_kind" = ANY (ARRAY['boolean'::"text", 'count'::"text", 'text'::"text"])))
);

ALTER TABLE "public"."catalogue_feature_matrix" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_plan_addon_compat" (
    "plan_id" "text" NOT NULL,
    "addon_id" "text" NOT NULL,
    "allowed" boolean NOT NULL,
    "source_id" "text" NOT NULL
);

ALTER TABLE "public"."catalogue_plan_addon_compat" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_plan_addon_prices" (
    "plan_id" "text" NOT NULL,
    "addon_id" "text" NOT NULL,
    "price" bigint NOT NULL,
    "billing_period" "text" NOT NULL,
    "source_id" "text" NOT NULL,
    CONSTRAINT "catalogue_plan_addon_prices_billing_period_check" CHECK (("billing_period" = ANY (ARRAY['annual'::"text", 'monthly'::"text", 'per_credit'::"text"]))),
    CONSTRAINT "catalogue_plan_addon_prices_price_check" CHECK (("price" >= 0))
);

ALTER TABLE "public"."catalogue_plan_addon_prices" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_plan_entitlements" (
    "plan_id" "text" NOT NULL,
    "unit" "text" NOT NULL,
    "included" bigint,
    "label" "text" NOT NULL,
    "source_id" "text" NOT NULL,
    CONSTRAINT "catalogue_plan_entitlements_included_check" CHECK (("included" >= 0))
);

ALTER TABLE "public"."catalogue_plan_entitlements" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_plan_families" (
    "id" "text" NOT NULL,
    "catalogue_version_id" "text" NOT NULL,
    "name" "text" NOT NULL,
    "tab_label" "text" NOT NULL,
    "display_order" integer DEFAULT 0 NOT NULL
);

ALTER TABLE "public"."catalogue_plan_families" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_plan_family_members" (
    "plan_id" "text" NOT NULL,
    "family_id" "text" NOT NULL,
    "display_order" integer DEFAULT 0 NOT NULL
);

ALTER TABLE "public"."catalogue_plan_family_members" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_plans" (
    "id" "text" NOT NULL,
    "catalogue_version_id" "text" NOT NULL,
    "name" "text" NOT NULL,
    "store_name" "text",
    "summary" "text" NOT NULL,
    "price_monthly_annual_billed" bigint,
    "price_month_to_month" bigint,
    "quote_on_request" boolean DEFAULT false NOT NULL,
    "price_is_floor" boolean DEFAULT false NOT NULL,
    "polling_frequency" "text",
    "monitoring_locations" integer,
    "support_tier" "text",
    "store_price_monthly_annual_billed" bigint,
    "source_id" "text" NOT NULL,
    "display_order" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "catalogue_plans_price_month_to_month_check" CHECK (("price_month_to_month" >= 0)),
    CONSTRAINT "catalogue_plans_price_monthly_annual_billed_check" CHECK (("price_monthly_annual_billed" >= 0)),
    CONSTRAINT "catalogue_plans_priced_or_on_request" CHECK (("quote_on_request" OR ("price_monthly_annual_billed" IS NOT NULL)))
);

ALTER TABLE "public"."catalogue_plans" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_sources" (
    "id" "text" NOT NULL,
    "catalogue_version_id" "text" NOT NULL,
    "title" "text" NOT NULL,
    "locator" "text" NOT NULL,
    "url" "text",
    "surface" "text" NOT NULL,
    "retrieved_at" timestamp with time zone NOT NULL,
    "verification_status" "text" NOT NULL,
    "caveats" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    CONSTRAINT "catalogue_sources_surface_check" CHECK (("surface" = ANY (ARRAY['site24x7_public'::"text", 'zoho_store'::"text"]))),
    CONSTRAINT "catalogue_sources_verification_status_check" CHECK (("verification_status" = ANY (ARRAY['company_authorized'::"text", 'public_verified'::"text", 'screenshot_derived'::"text", 'synthetic_test'::"text"])))
);

ALTER TABLE "public"."catalogue_sources" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_units" (
    "unit" "text" NOT NULL,
    "label" "text" NOT NULL,
    "short_unit" "text" NOT NULL,
    "is_demand_unit" boolean DEFAULT true NOT NULL
);

ALTER TABLE "public"."catalogue_units" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."catalogue_versions" (
    "id" "text" NOT NULL,
    "version" "text" NOT NULL,
    "market" "text" NOT NULL,
    "currency" "text" NOT NULL,
    "status" "text" NOT NULL,
    "quote_basis" "text" NOT NULL,
    "price_authority" "text" NOT NULL,
    "content_hash" "text" NOT NULL,
    "effective_from" timestamp with time zone NOT NULL,
    "effective_to" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "activated_at" timestamp with time zone,
    "notes" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    CONSTRAINT "catalogue_versions_price_authority_check" CHECK (("price_authority" = ANY (ARRAY['site24x7_public'::"text", 'zoho_store'::"text"]))),
    CONSTRAINT "catalogue_versions_quote_basis_check" CHECK (("quote_basis" = ANY (ARRAY['annual_from_monthly_x12'::"text", 'monthly'::"text", 'annual_published'::"text"]))),
    CONSTRAINT "catalogue_versions_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'active'::"text", 'superseded'::"text"])))
);

ALTER TABLE "public"."catalogue_versions" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."deliveries" (
    "id" "text" NOT NULL,
    "thread_id" "text" NOT NULL,
    "quote_id" "text",
    "provider" "text" DEFAULT 'resend'::"text" NOT NULL,
    "provider_message_id" "text",
    "recipient" "text" NOT NULL,
    "subject" "text" NOT NULL,
    "status" "text" NOT NULL,
    "attempt_count" integer DEFAULT 1 NOT NULL,
    "max_attempts" integer DEFAULT 3 NOT NULL,
    "last_error_code" "text",
    "last_error_message" "text",
    "next_retry_at" timestamp with time zone,
    "retry_eligible" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "events" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL
);

ALTER TABLE "public"."deliveries" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."email_messages" (
    "id" "text" NOT NULL,
    "thread_id" "text" NOT NULL,
    "provider_message_id" "text" NOT NULL,
    "direction" "text" NOT NULL,
    "from_address" "text" NOT NULL,
    "from_name" "text",
    "to_addresses" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "subject" "text" NOT NULL,
    "body_text" "text" NOT NULL,
    "occurred_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "delivery_id" "text",
    "security_notes" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "attachments" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "message_id_header" "text",
    "in_reply_to" "text",
    "references" "text",
    "thread_match_method" "text",
    CONSTRAINT "email_messages_thread_match_method_check" CHECK (("thread_match_method" = ANY (ARRAY['new'::"text", 'in_reply_to'::"text", 'alias'::"text", 'subject_fallback'::"text", 'awaiting_reply'::"text"])))
);

ALTER TABLE "public"."email_messages" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."email_threads" (
    "id" "text" NOT NULL,
    "provider" "text" DEFAULT 'resend'::"text" NOT NULL,
    "provider_thread_id" "text",
    "sender_email" "text" NOT NULL,
    "sender_name" "text",
    "organisation" "text",
    "subject" "text" NOT NULL,
    "status" "text" NOT NULL,
    "request_type" "text" DEFAULT 'quote'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_message_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "message_count" integer DEFAULT 0 NOT NULL,
    "quote_id" "text",
    "quote_total" bigint,
    "currency" "text",
    "status_detail" "text",
    "state" "text" DEFAULT 'idle'::"text" NOT NULL,
    "rounds_used" integer DEFAULT 0 NOT NULL,
    "nonproductive_streak" integer DEFAULT 0 NOT NULL,
    "inbound_count" integer DEFAULT 0 NOT NULL,
    "last_inbound_at" timestamp with time zone,
    "subject_canonical" "text"
);

ALTER TABLE "public"."email_threads" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."keepalive" (
    "id" integer NOT NULL
);

ALTER TABLE "public"."keepalive" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."knowledge_chunks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "document_id" "uuid" NOT NULL,
    "chunk_index" integer NOT NULL,
    "content" "text" NOT NULL,
    "page_number" integer,
    "section_title" "text",
    "source_metadata" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "content_tsv" "tsvector" GENERATED ALWAYS AS ("to_tsvector"('"english"'::"regconfig", COALESCE("content", ''::"text"))) STORED,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "knowledge_chunks_chunk_index_check" CHECK (("chunk_index" >= 0))
);

ALTER TABLE "public"."knowledge_chunks" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."knowledge_documents" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "storage_path" "text" NOT NULL,
    "mime_type" "text" NOT NULL,
    "file_extension" "text" NOT NULL,
    "file_size_bytes" bigint NOT NULL,
    "sha256" "text",
    "category" "text" DEFAULT 'other'::"text" NOT NULL,
    "version" integer DEFAULT 1 NOT NULL,
    "status" "text" DEFAULT 'uploaded'::"text" NOT NULL,
    "page_count" integer,
    "chunk_count" integer DEFAULT 0 NOT NULL,
    "uploaded_by" "uuid",
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "processed_at" timestamp with time zone,
    CONSTRAINT "knowledge_documents_category_check" CHECK (("category" = ANY (ARRAY['pricing'::"text", 'plans'::"text", 'addons'::"text", 'entitlements'::"text", 'product_docs'::"text", 'policies'::"text", 'other'::"text"]))),
    CONSTRAINT "knowledge_documents_chunk_count_check" CHECK (("chunk_count" >= 0)),
    CONSTRAINT "knowledge_documents_file_size_bytes_check" CHECK (("file_size_bytes" >= 0)),
    CONSTRAINT "knowledge_documents_status_check" CHECK (("status" = ANY (ARRAY['uploaded'::"text", 'processing'::"text", 'ready'::"text", 'failed'::"text", 'archived'::"text"]))),
    CONSTRAINT "knowledge_documents_version_check" CHECK (("version" > 0))
);

ALTER TABLE "public"."knowledge_documents" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."message_id_aliases" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "alias_message_id" "text" NOT NULL,
    "canonical_message_id" "text" NOT NULL,
    "thread_id" "text" NOT NULL,
    "source" "text" DEFAULT 'auto'::"text" NOT NULL,
    "registered_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_seen_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "seen_count" integer DEFAULT 1 NOT NULL,
    CONSTRAINT "message_id_aliases_source_check" CHECK (("source" = ANY (ARRAY['auto'::"text", 'manual'::"text"])))
);

ALTER TABLE "public"."message_id_aliases" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."processed_messages" (
    "provider_message_id" "text" NOT NULL,
    "processed_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."processed_messages" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."quotes" (
    "id" "text" NOT NULL,
    "thread_id" "text" NOT NULL,
    "requirement_profile_id" "text",
    "catalogue_version_id" "text" NOT NULL,
    "catalogue_version" "text" NOT NULL,
    "calculation_version" "text" NOT NULL,
    "status" "text" NOT NULL,
    "pricing_status" "text" NOT NULL,
    "market" "text" NOT NULL,
    "currency" "text" NOT NULL,
    "billing_period" "text" NOT NULL,
    "options" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "assumptions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "exclusions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "calculation_trace" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "integrity_checks" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "documents" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "option_count_note" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone,
    "version" integer DEFAULT 1 NOT NULL,
    "superseded_by" "text"
);

ALTER TABLE "public"."quotes" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."requirement_profiles" (
    "id" "text" NOT NULL,
    "thread_id" "text" NOT NULL,
    "version" integer DEFAULT 1 NOT NULL,
    "supersedes_profile_id" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "extractor_model" "text" NOT NULL,
    "extractor_run_id" "text",
    "fields" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "summary" "text" NOT NULL,
    "pending_questions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "answered_questions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "clarification_round" integer DEFAULT 0 NOT NULL
);

ALTER TABLE "public"."requirement_profiles" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."webhook_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "provider" "text" DEFAULT 'resend'::"text" NOT NULL,
    "event_id" "text" NOT NULL,
    "event_type" "text" NOT NULL,
    "payload" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "received_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."webhook_events" OWNER TO "postgres";

ALTER TABLE ONLY "public"."ai_decisions"
    ADD CONSTRAINT "ai_decisions_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."app_settings"
    ADD CONSTRAINT "app_settings_pkey" PRIMARY KEY ("key");

ALTER TABLE ONLY "public"."benchmark_runs"
    ADD CONSTRAINT "benchmark_runs_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."catalogue_addon_grants"
    ADD CONSTRAINT "catalogue_addon_grants_pkey" PRIMARY KEY ("addon_id", "unit");

ALTER TABLE ONLY "public"."catalogue_addons"
    ADD CONSTRAINT "catalogue_addons_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."catalogue_feature_matrix"
    ADD CONSTRAINT "catalogue_feature_matrix_pkey" PRIMARY KEY ("plan_id", "feature_key");

ALTER TABLE ONLY "public"."catalogue_plan_addon_compat"
    ADD CONSTRAINT "catalogue_plan_addon_compat_pkey" PRIMARY KEY ("plan_id", "addon_id");

ALTER TABLE ONLY "public"."catalogue_plan_addon_prices"
    ADD CONSTRAINT "catalogue_plan_addon_prices_pkey" PRIMARY KEY ("plan_id", "addon_id");

ALTER TABLE ONLY "public"."catalogue_plan_entitlements"
    ADD CONSTRAINT "catalogue_plan_entitlements_pkey" PRIMARY KEY ("plan_id", "unit");

ALTER TABLE ONLY "public"."catalogue_plan_families"
    ADD CONSTRAINT "catalogue_plan_families_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."catalogue_plan_family_members"
    ADD CONSTRAINT "catalogue_plan_family_members_pkey" PRIMARY KEY ("plan_id", "family_id");

ALTER TABLE ONLY "public"."catalogue_plans"
    ADD CONSTRAINT "catalogue_plans_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."catalogue_sources"
    ADD CONSTRAINT "catalogue_sources_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."catalogue_units"
    ADD CONSTRAINT "catalogue_units_pkey" PRIMARY KEY ("unit");

ALTER TABLE ONLY "public"."catalogue_versions"
    ADD CONSTRAINT "catalogue_versions_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."deliveries"
    ADD CONSTRAINT "deliveries_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."email_messages"
    ADD CONSTRAINT "email_messages_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."email_threads"
    ADD CONSTRAINT "email_threads_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."keepalive"
    ADD CONSTRAINT "keepalive_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."knowledge_chunks"
    ADD CONSTRAINT "knowledge_chunks_document_id_chunk_index_key" UNIQUE ("document_id", "chunk_index");

ALTER TABLE ONLY "public"."knowledge_chunks"
    ADD CONSTRAINT "knowledge_chunks_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."knowledge_documents"
    ADD CONSTRAINT "knowledge_documents_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."knowledge_documents"
    ADD CONSTRAINT "knowledge_documents_storage_path_key" UNIQUE ("storage_path");

ALTER TABLE ONLY "public"."message_id_aliases"
    ADD CONSTRAINT "message_id_aliases_alias_message_id_key" UNIQUE ("alias_message_id");

ALTER TABLE ONLY "public"."message_id_aliases"
    ADD CONSTRAINT "message_id_aliases_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."processed_messages"
    ADD CONSTRAINT "processed_messages_pkey" PRIMARY KEY ("provider_message_id");

ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."requirement_profiles"
    ADD CONSTRAINT "requirement_profiles_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."webhook_events"
    ADD CONSTRAINT "uq_webhook_events_provider_event" UNIQUE ("provider", "event_id");

ALTER TABLE ONLY "public"."webhook_events"
    ADD CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id");

CREATE INDEX "benchmark_runs_dataset_started_idx" ON "public"."benchmark_runs" USING "btree" ("dataset_version", "started_at" DESC);

CREATE INDEX "idx_ai_decisions_thread_id" ON "public"."ai_decisions" USING "btree" ("thread_id");

CREATE INDEX "idx_catalogue_addon_grants_unit" ON "public"."catalogue_addon_grants" USING "btree" ("unit");

CREATE INDEX "idx_catalogue_addons_version" ON "public"."catalogue_addons" USING "btree" ("catalogue_version_id");

CREATE INDEX "idx_catalogue_families_version" ON "public"."catalogue_plan_families" USING "btree" ("catalogue_version_id");

CREATE INDEX "idx_catalogue_plan_addon_prices_addon" ON "public"."catalogue_plan_addon_prices" USING "btree" ("addon_id");

CREATE INDEX "idx_catalogue_plan_entitlements_unit" ON "public"."catalogue_plan_entitlements" USING "btree" ("unit");

CREATE INDEX "idx_catalogue_plan_family_members_family" ON "public"."catalogue_plan_family_members" USING "btree" ("family_id");

CREATE INDEX "idx_catalogue_plans_version" ON "public"."catalogue_plans" USING "btree" ("catalogue_version_id");

CREATE INDEX "idx_catalogue_sources_version" ON "public"."catalogue_sources" USING "btree" ("catalogue_version_id");

CREATE UNIQUE INDEX "idx_catalogue_versions_one_active" ON "public"."catalogue_versions" USING "btree" ("market", "currency") WHERE ("status" = 'active'::"text");

CREATE INDEX "idx_deliveries_provider_message_id" ON "public"."deliveries" USING "btree" ("provider_message_id");

CREATE INDEX "idx_deliveries_thread_id" ON "public"."deliveries" USING "btree" ("thread_id");

CREATE INDEX "idx_email_messages_message_id_header" ON "public"."email_messages" USING "btree" ("message_id_header");

CREATE INDEX "idx_email_messages_provider_id" ON "public"."email_messages" USING "btree" ("provider_message_id");

CREATE INDEX "idx_email_messages_thread_id" ON "public"."email_messages" USING "btree" ("thread_id");

CREATE INDEX "idx_email_messages_thread_match_method" ON "public"."email_messages" USING "btree" ("thread_id", "occurred_at" DESC) WHERE ("thread_match_method" IS NOT NULL);

CREATE INDEX "idx_message_id_aliases_canonical" ON "public"."message_id_aliases" USING "btree" ("canonical_message_id");

CREATE INDEX "idx_message_id_aliases_thread" ON "public"."message_id_aliases" USING "btree" ("thread_id");

CREATE INDEX "idx_quotes_thread_id" ON "public"."quotes" USING "btree" ("thread_id");

CREATE INDEX "idx_requirement_profiles_thread_id" ON "public"."requirement_profiles" USING "btree" ("thread_id");

CREATE INDEX "knowledge_chunks_document_idx" ON "public"."knowledge_chunks" USING "btree" ("document_id");

CREATE INDEX "knowledge_chunks_search_idx" ON "public"."knowledge_chunks" USING "gin" ("content_tsv");

CREATE INDEX "knowledge_documents_category_idx" ON "public"."knowledge_documents" USING "btree" ("category");

CREATE INDEX "knowledge_documents_sha256_idx" ON "public"."knowledge_documents" USING "btree" ("sha256");

CREATE INDEX "knowledge_documents_status_idx" ON "public"."knowledge_documents" USING "btree" ("status");

ALTER TABLE ONLY "public"."ai_decisions"
    ADD CONSTRAINT "ai_decisions_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."email_threads"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_addon_grants"
    ADD CONSTRAINT "catalogue_addon_grants_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "public"."catalogue_addons"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_addon_grants"
    ADD CONSTRAINT "catalogue_addon_grants_unit_fkey" FOREIGN KEY ("unit") REFERENCES "public"."catalogue_units"("unit");

ALTER TABLE ONLY "public"."catalogue_addons"
    ADD CONSTRAINT "catalogue_addons_catalogue_version_id_fkey" FOREIGN KEY ("catalogue_version_id") REFERENCES "public"."catalogue_versions"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_feature_matrix"
    ADD CONSTRAINT "catalogue_feature_matrix_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."catalogue_plans"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_feature_matrix"
    ADD CONSTRAINT "catalogue_feature_matrix_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."catalogue_sources"("id");

ALTER TABLE ONLY "public"."catalogue_plan_addon_compat"
    ADD CONSTRAINT "catalogue_plan_addon_compat_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "public"."catalogue_addons"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_addon_compat"
    ADD CONSTRAINT "catalogue_plan_addon_compat_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."catalogue_plans"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_addon_compat"
    ADD CONSTRAINT "catalogue_plan_addon_compat_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."catalogue_sources"("id");

ALTER TABLE ONLY "public"."catalogue_plan_addon_prices"
    ADD CONSTRAINT "catalogue_plan_addon_prices_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "public"."catalogue_addons"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_addon_prices"
    ADD CONSTRAINT "catalogue_plan_addon_prices_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."catalogue_plans"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_addon_prices"
    ADD CONSTRAINT "catalogue_plan_addon_prices_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."catalogue_sources"("id");

ALTER TABLE ONLY "public"."catalogue_plan_entitlements"
    ADD CONSTRAINT "catalogue_plan_entitlements_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."catalogue_plans"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_entitlements"
    ADD CONSTRAINT "catalogue_plan_entitlements_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."catalogue_sources"("id");

ALTER TABLE ONLY "public"."catalogue_plan_entitlements"
    ADD CONSTRAINT "catalogue_plan_entitlements_unit_fkey" FOREIGN KEY ("unit") REFERENCES "public"."catalogue_units"("unit");

ALTER TABLE ONLY "public"."catalogue_plan_families"
    ADD CONSTRAINT "catalogue_plan_families_catalogue_version_id_fkey" FOREIGN KEY ("catalogue_version_id") REFERENCES "public"."catalogue_versions"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_family_members"
    ADD CONSTRAINT "catalogue_plan_family_members_family_id_fkey" FOREIGN KEY ("family_id") REFERENCES "public"."catalogue_plan_families"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plan_family_members"
    ADD CONSTRAINT "catalogue_plan_family_members_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "public"."catalogue_plans"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plans"
    ADD CONSTRAINT "catalogue_plans_catalogue_version_id_fkey" FOREIGN KEY ("catalogue_version_id") REFERENCES "public"."catalogue_versions"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."catalogue_plans"
    ADD CONSTRAINT "catalogue_plans_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."catalogue_sources"("id");

ALTER TABLE ONLY "public"."catalogue_sources"
    ADD CONSTRAINT "catalogue_sources_catalogue_version_id_fkey" FOREIGN KEY ("catalogue_version_id") REFERENCES "public"."catalogue_versions"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."deliveries"
    ADD CONSTRAINT "deliveries_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."email_threads"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."email_messages"
    ADD CONSTRAINT "email_messages_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."email_threads"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."knowledge_chunks"
    ADD CONSTRAINT "knowledge_chunks_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "public"."knowledge_documents"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."message_id_aliases"
    ADD CONSTRAINT "message_id_aliases_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."email_threads"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_superseded_by_fkey" FOREIGN KEY ("superseded_by") REFERENCES "public"."quotes"("id");

ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."email_threads"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."requirement_profiles"
    ADD CONSTRAINT "requirement_profiles_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."email_threads"("id") ON DELETE CASCADE;

ALTER TABLE "public"."ai_decisions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."app_settings" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."benchmark_runs" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_addon_grants" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_addons" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_feature_matrix" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_plan_addon_compat" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_plan_addon_prices" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_plan_entitlements" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_plan_families" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_plan_family_members" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_plans" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_sources" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_units" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."catalogue_versions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."deliveries" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."email_messages" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."email_threads" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."keepalive" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."knowledge_chunks" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."knowledge_documents" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."message_id_aliases" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."processed_messages" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."quotes" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read keepalive" ON "public"."keepalive" FOR SELECT USING (true);

ALTER TABLE "public"."requirement_profiles" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."webhook_events" ENABLE ROW LEVEL SECURITY;

ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";

GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";

-- Clear Supabase's default grants, so only the live grants below remain
revoke all on all tables in schema public from anon, authenticated, service_role;
revoke all on all sequences in schema public from anon, authenticated, service_role;
do $baseline$
declare f regprocedure;
begin
  -- functions that belong to an extension are left alone
  for f in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace
    and not exists (select 1 from pg_depend d where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke all on routine %s from anon, authenticated, service_role', f);
  end loop;
end $baseline$;

GRANT ALL ON TABLE "public"."ai_decisions" TO "anon";
GRANT ALL ON TABLE "public"."ai_decisions" TO "authenticated";
GRANT ALL ON TABLE "public"."ai_decisions" TO "service_role";

GRANT ALL ON TABLE "public"."app_settings" TO "anon";
GRANT ALL ON TABLE "public"."app_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."app_settings" TO "service_role";

GRANT ALL ON TABLE "public"."benchmark_runs" TO "anon";
GRANT ALL ON TABLE "public"."benchmark_runs" TO "authenticated";
GRANT ALL ON TABLE "public"."benchmark_runs" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_addon_grants" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_addon_grants" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_addon_grants" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_addons" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_addons" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_addons" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_feature_matrix" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_feature_matrix" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_feature_matrix" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_plan_addon_compat" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_plan_addon_compat" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_plan_addon_compat" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_plan_addon_prices" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_plan_addon_prices" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_plan_addon_prices" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_plan_entitlements" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_plan_entitlements" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_plan_entitlements" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_plan_families" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_plan_families" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_plan_families" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_plan_family_members" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_plan_family_members" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_plan_family_members" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_plans" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_plans" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_plans" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_sources" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_sources" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_sources" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_units" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_units" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_units" TO "service_role";

GRANT ALL ON TABLE "public"."catalogue_versions" TO "anon";
GRANT ALL ON TABLE "public"."catalogue_versions" TO "authenticated";
GRANT ALL ON TABLE "public"."catalogue_versions" TO "service_role";

GRANT ALL ON TABLE "public"."deliveries" TO "anon";
GRANT ALL ON TABLE "public"."deliveries" TO "authenticated";
GRANT ALL ON TABLE "public"."deliveries" TO "service_role";

GRANT ALL ON TABLE "public"."email_messages" TO "anon";
GRANT ALL ON TABLE "public"."email_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."email_messages" TO "service_role";

GRANT ALL ON TABLE "public"."email_threads" TO "anon";
GRANT ALL ON TABLE "public"."email_threads" TO "authenticated";
GRANT ALL ON TABLE "public"."email_threads" TO "service_role";

GRANT ALL ON TABLE "public"."keepalive" TO "anon";
GRANT ALL ON TABLE "public"."keepalive" TO "authenticated";
GRANT ALL ON TABLE "public"."keepalive" TO "service_role";

GRANT ALL ON TABLE "public"."knowledge_chunks" TO "anon";
GRANT ALL ON TABLE "public"."knowledge_chunks" TO "authenticated";
GRANT ALL ON TABLE "public"."knowledge_chunks" TO "service_role";

GRANT ALL ON TABLE "public"."knowledge_documents" TO "anon";
GRANT ALL ON TABLE "public"."knowledge_documents" TO "authenticated";
GRANT ALL ON TABLE "public"."knowledge_documents" TO "service_role";

GRANT ALL ON TABLE "public"."message_id_aliases" TO "anon";
GRANT ALL ON TABLE "public"."message_id_aliases" TO "authenticated";
GRANT ALL ON TABLE "public"."message_id_aliases" TO "service_role";

GRANT ALL ON TABLE "public"."processed_messages" TO "anon";
GRANT ALL ON TABLE "public"."processed_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."processed_messages" TO "service_role";

GRANT ALL ON TABLE "public"."quotes" TO "anon";
GRANT ALL ON TABLE "public"."quotes" TO "authenticated";
GRANT ALL ON TABLE "public"."quotes" TO "service_role";

GRANT ALL ON TABLE "public"."requirement_profiles" TO "anon";
GRANT ALL ON TABLE "public"."requirement_profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."requirement_profiles" TO "service_role";

GRANT ALL ON TABLE "public"."webhook_events" TO "anon";
GRANT ALL ON TABLE "public"."webhook_events" TO "authenticated";
GRANT ALL ON TABLE "public"."webhook_events" TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";


reset all;
