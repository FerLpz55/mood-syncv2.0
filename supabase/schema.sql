-- =============================================
-- MoodSync – Production Database Schema
-- Version  : 2.0.0
-- Engine   : PostgreSQL 15+ (Supabase)
-- Run this file once in the Supabase SQL Editor.
-- =============================================

-- ─── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Helper: auto-update updated_at ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── 1. Profiles (extends auth.users) ────────────────────────────────────────
CREATE TABLE public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT        NOT NULL
                          CONSTRAINT profiles_email_length CHECK (char_length(email) <= 254),
  full_name   TEXT        NOT NULL DEFAULT ''
                          CONSTRAINT profiles_fullname_length CHECK (char_length(full_name) <= 100),
  avatar_url  TEXT
                          CONSTRAINT profiles_avatar_url_length CHECK (char_length(avatar_url) <= 500),
  role        TEXT        NOT NULL DEFAULT 'patient'
                          CHECK (role IN ('admin', 'patient')),
  theme       TEXT        NOT NULL DEFAULT 'system'
                          CHECK (theme IN ('light', 'dark', 'system')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  public.profiles IS 'User profiles – one per auth.users row.';
COMMENT ON COLUMN public.profiles.role IS 'RBAC role: admin can see all patients; patient sees own data.';

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create a profile when a new auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    'patient'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── 2. Check-ins ────────────────────────────────────────────────────────────
CREATE TABLE public.check_ins (
  id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text           TEXT        NOT NULL
                             CONSTRAINT checkin_text_length CHECK (char_length(text) BETWEEN 1 AND 2000),
  emotion        TEXT        NOT NULL
                             CHECK (emotion IN ('joy','sadness','anger','fear','surprise','disgust','neutral')),
  emotion_score  REAL        NOT NULL DEFAULT 0
                             CONSTRAINT checkin_score_range CHECK (emotion_score >= 0 AND emotion_score <= 1),
  emoji          TEXT        NOT NULL DEFAULT '😐'
                             CONSTRAINT checkin_emoji_length CHECK (char_length(emoji) <= 10),
  source         TEXT        NOT NULL DEFAULT 'text'
                             CHECK (source IN ('text','voice')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.check_ins IS 'Emotional check-in entries with AI-analysed sentiment.';

-- Indexes for common query patterns
CREATE INDEX idx_checkins_user_created  ON public.check_ins (user_id, created_at DESC);
CREATE INDEX idx_checkins_created       ON public.check_ins (created_at DESC);
CREATE INDEX idx_checkins_emotion       ON public.check_ins (emotion);

-- ─── 3. User Activities ──────────────────────────────────────────────────────
CREATE TABLE public.user_activities (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recommendation_id TEXT        NOT NULL
                                CONSTRAINT activity_rec_id_length CHECK (char_length(recommendation_id) <= 100),
  completed         BOOLEAN     NOT NULL DEFAULT FALSE,
  photo_url         TEXT
                                CONSTRAINT activity_photo_url_length CHECK (char_length(photo_url) <= 500),
  photo_verified    BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at      TIMESTAMPTZ,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.user_activities IS 'Recommended activities assigned to users.';
COMMENT ON COLUMN public.user_activities.photo_verified IS 'Set ONLY by the server after sky-verification succeeds.';

CREATE TRIGGER trg_activities_updated_at
  BEFORE UPDATE ON public.user_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_activities_user       ON public.user_activities (user_id);
CREATE INDEX idx_activities_completed  ON public.user_activities (user_id, completed) WHERE completed = TRUE;

-- ─── 4. Shared Pets ─────────────────────────────────────────────────────────
CREATE TABLE public.shared_pets (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              TEXT        NOT NULL
                                CONSTRAINT pet_name_length CHECK (char_length(name) BETWEEN 1 AND 40),
  owner_id          UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id        UUID        REFERENCES public.profiles(id) ON DELETE SET NULL,
  invite_code       TEXT        NOT NULL UNIQUE
                                CONSTRAINT pet_invite_code_format CHECK (invite_code ~ '^[a-zA-Z0-9]{4,20}$'),
  happiness_percent INTEGER     NOT NULL DEFAULT 50
                                CONSTRAINT pet_happiness_range CHECK (happiness_percent BETWEEN 0 AND 100),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.shared_pets IS 'Virtual pet shared between two users to encourage mutual activity.';

CREATE TRIGGER trg_pets_updated_at
  BEFORE UPDATE ON public.shared_pets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_pets_invite   ON public.shared_pets (invite_code);
CREATE INDEX idx_pets_owner    ON public.shared_pets (owner_id);
CREATE INDEX idx_pets_partner  ON public.shared_pets (partner_id) WHERE partner_id IS NOT NULL;

-- ─── 5. Notifications ───────────────────────────────────────────────────────
CREATE TABLE public.notifications (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title       TEXT        NOT NULL
                          CONSTRAINT notif_title_length CHECK (char_length(title) <= 200),
  message     TEXT        NOT NULL
                          CONSTRAINT notif_message_length CHECK (char_length(message) <= 1000),
  read        BOOLEAN     NOT NULL DEFAULT FALSE,
  type        TEXT        NOT NULL DEFAULT 'system'
                          CHECK (type IN ('reminder','crisis','pet','recommendation','system')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.notifications IS 'In-app notifications for reminders, crisis alerts, and system events.';

CREATE INDEX idx_notif_user_unread ON public.notifications (user_id, read) WHERE read = FALSE;
CREATE INDEX idx_notif_created     ON public.notifications (created_at DESC);

-- ─── 6. Audit Log ───────────────────────────────────────────────────────────
CREATE TABLE public.audit_log (
  id          BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     UUID        REFERENCES public.profiles(id) ON DELETE SET NULL,
  action      TEXT        NOT NULL
                          CONSTRAINT audit_action_length CHECK (char_length(action) <= 50),
  entity      TEXT        NOT NULL
                          CONSTRAINT audit_entity_length CHECK (char_length(entity) <= 50),
  entity_id   TEXT
                          CONSTRAINT audit_entity_id_length CHECK (char_length(entity_id) <= 100),
  meta        JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.audit_log IS 'Immutable append-only log for security-sensitive operations.';

CREATE INDEX idx_audit_user    ON public.audit_log (user_id);
CREATE INDEX idx_audit_action  ON public.audit_log (action);
CREATE INDEX idx_audit_created ON public.audit_log (created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_pets     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log       ENABLE ROW LEVEL SECURITY;

-- ─── Profiles ────────────────────────────────────────────────────────────────
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING  (auth.uid() = id)
  WITH CHECK (
    -- Users cannot escalate their own role
    role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

-- ─── Check-ins ───────────────────────────────────────────────────────────────
CREATE POLICY "checkins_insert_own"
  ON public.check_ins FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "checkins_select_own"
  ON public.check_ins FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "checkins_select_admin"
  ON public.check_ins FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ─── User Activities ─────────────────────────────────────────────────────────
CREATE POLICY "activities_insert_own"
  ON public.user_activities FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "activities_select_own"
  ON public.user_activities FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "activities_update_own"
  ON public.user_activities FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "activities_delete_own"
  ON public.user_activities FOR DELETE
  USING (auth.uid() = user_id);

-- ─── Shared Pets ─────────────────────────────────────────────────────────────
CREATE POLICY "pets_select_participant"
  ON public.shared_pets FOR SELECT
  USING (auth.uid() = owner_id OR auth.uid() = partner_id);

-- Allow anyone to look up a pet by invite_code (needed for joining)
CREATE POLICY "pets_select_by_invite"
  ON public.shared_pets FOR SELECT
  USING (TRUE);

CREATE POLICY "pets_insert_owner"
  ON public.shared_pets FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "pets_update_participant"
  ON public.shared_pets FOR UPDATE
  USING (auth.uid() = owner_id OR auth.uid() = partner_id);

-- ─── Notifications ───────────────────────────────────────────────────────────
CREATE POLICY "notif_select_own"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "notif_update_own"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "notif_delete_own"
  ON public.notifications FOR DELETE
  USING (auth.uid() = user_id);

-- System & admin can insert notifications via service-role key (bypasses RLS)

-- ─── Audit Log ───────────────────────────────────────────────────────────────
-- Regular users can only see their own audit entries; admins see all.
CREATE POLICY "audit_select_own"
  ON public.audit_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "audit_select_admin"
  ON public.audit_log FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Insert is allowed for authenticated users (logging their own actions)
CREATE POLICY "audit_insert_own"
  ON public.audit_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Audit log is append-only: no updates or deletes
-- (no UPDATE or DELETE policies created)
