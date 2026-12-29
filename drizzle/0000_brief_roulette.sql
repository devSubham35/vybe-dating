CREATE TABLE "blocks" (
	"sender" uuid NOT NULL,
	"target" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blocks_sender_target_pk" PRIMARY KEY("sender","target")
);
--> statement-breakpoint
CREATE TABLE "contact" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "interests" (
	"name" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "likes" (
	"sender" uuid NOT NULL,
	"target" uuid NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "likes_sender_target_pk" PRIMARY KEY("sender","target")
);
--> statement-breakpoint
CREATE TABLE "limits" (
	"key" text PRIMARY KEY NOT NULL,
	"hits" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"a" uuid NOT NULL,
	"b" uuid NOT NULL,
	"ended" timestamp with time zone,
	"typingA" timestamp with time zone,
	"typingB" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"key" text PRIMARY KEY NOT NULL,
	"userId" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"matchId" uuid NOT NULL,
	"sender" uuid NOT NULL,
	"body" text NOT NULL,
	"image" text,
	"readAt" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"body" text NOT NULL,
	"href" text NOT NULL,
	"seen" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" uuid NOT NULL,
	"amount" integer NOT NULL,
	"receipt" text,
	"paidAt" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payments_receipt_unique" UNIQUE("receipt")
);
--> statement-breakpoint
CREATE TABLE "preferences" (
	"userId" uuid PRIMARY KEY NOT NULL,
	"genders" text[] NOT NULL,
	"minAge" integer NOT NULL,
	"maxAge" integer NOT NULL,
	"km" integer NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"userId" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"dob" date NOT NULL,
	"gender" text NOT NULL,
	"city" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"bio" text NOT NULL,
	"profession" text NOT NULL,
	"photos" text[] NOT NULL,
	"verification" text DEFAULT 'none' NOT NULL,
	"proof" text,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"sender" uuid NOT NULL,
	"target" uuid NOT NULL,
	"reason" text NOT NULL,
	"closed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reports_sender_target_pk" PRIMARY KEY("sender","target")
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"userId" uuid PRIMARY KEY NOT NULL,
	"expires" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_interests" (
	"userId" uuid NOT NULL,
	"interest" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_interests_userId_interest_pk" PRIMARY KEY("userId","interest")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"banned" boolean DEFAULT false NOT NULL,
	"activeAt" timestamp with time zone DEFAULT now() NOT NULL,
	"alerts" boolean DEFAULT true NOT NULL,
	"revision" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_sender_users_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_target_users_id_fk" FOREIGN KEY ("target") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_sender_users_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_target_users_id_fk" FOREIGN KEY ("target") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_a_users_id_fk" FOREIGN KEY ("a") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_b_users_id_fk" FOREIGN KEY ("b") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_matchId_matches_id_fk" FOREIGN KEY ("matchId") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_users_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "preferences" ADD CONSTRAINT "preferences_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_sender_users_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_target_users_id_fk" FOREIGN KEY ("target") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_interests" ADD CONSTRAINT "user_interests_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_interests" ADD CONSTRAINT "user_interests_interest_interests_name_fk" FOREIGN KEY ("interest") REFERENCES "public"."interests"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "blocks_target_created_at_index" ON "blocks" USING btree ("target","created_at");--> statement-breakpoint
CREATE INDEX "likes_target_created_at_index" ON "likes" USING btree ("target","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "matches_a_b_index" ON "matches" USING btree ("a","b");--> statement-breakpoint
CREATE INDEX "matches_b_index" ON "matches" USING btree ("b");--> statement-breakpoint
CREATE INDEX "media_userId_index" ON "media" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "messages_matchId_created_at_index" ON "messages" USING btree ("matchId","created_at");--> statement-breakpoint
CREATE INDEX "notifications_userId_created_at_index" ON "notifications" USING btree ("userId","created_at");--> statement-breakpoint
CREATE INDEX "payments_userId_created_at_index" ON "payments" USING btree ("userId","created_at");--> statement-breakpoint
CREATE INDEX "profiles_gender_dob_index" ON "profiles" USING btree ("gender","dob");--> statement-breakpoint
CREATE INDEX "profiles_city_index" ON "profiles" USING btree ("city");--> statement-breakpoint
CREATE INDEX "reports_target_created_at_index" ON "reports" USING btree ("target","created_at");--> statement-breakpoint
CREATE INDEX "user_interests_interest_index" ON "user_interests" USING btree ("interest");
--> statement-breakpoint
ALTER TABLE users ADD CONSTRAINT neon_identity FOREIGN KEY (id) REFERENCES neon_auth."user"(id) ON DELETE CASCADE;
--> statement-breakpoint
ALTER TABLE matches ADD CONSTRAINT ordered_pair CHECK (a < b);
--> statement-breakpoint
ALTER TABLE preferences ADD CONSTRAINT age_range CHECK ("minAge" >= 18 AND "maxAge" >= "minAge");
