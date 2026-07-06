-- ============================================================
-- v7.0 "나만의 성경앱 출시" 데이터 계층 (기획서 7.1 + 7.2절)
-- S1 스프린트: user_apps / app_headers / content_blocks /
--             app_publications / app_templates / app_installs
--             + 유튜브 소스 4개 테이블
-- 전제: users 테이블 존재 (Supabase auth.users 연동)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS citext;

-- 사용자당 1개의 앱
CREATE TABLE IF NOT EXISTS user_apps (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  slug            citext NOT NULL UNIQUE,          -- lazybible.com/@{slug}
  name            text NOT NULL DEFAULT '나의 성경앱',
  icon_type       text NOT NULL DEFAULT 'emoji',   -- emoji | image
  icon_value      text NOT NULL DEFAULT '📖',
  theme           jsonb NOT NULL DEFAULT '{}',     -- AppTheme
  status          text NOT NULL DEFAULT 'draft',   -- draft | published
  current_version int  NOT NULL DEFAULT 0,
  published_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 링크인바이오 헤더 (앱당 1개)
CREATE TABLE IF NOT EXISTS app_headers (
  app_id         uuid PRIMARY KEY REFERENCES user_apps(id) ON DELETE CASCADE,
  layout         text NOT NULL DEFAULT 'classic',  -- classic | cover | compact
  display_name   text NOT NULL,
  status_message text,
  avatar_url     text,
  cover_url      text,
  verse_text     text,
  verse_ref      text,
  social_config  jsonb NOT NULL DEFAULT '{"like":true,"cheer":true,"follow":true,"showCount":true}',
  link_buttons   jsonb NOT NULL DEFAULT '[]',      -- LinkButton[] 최대 6
  theme          jsonb NOT NULL DEFAULT '{}'
);

-- 콘텐츠 컨테이너 (v6.0 content_blocks 확장, 초안 상태)
CREATE TABLE IF NOT EXISTS content_blocks (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id           uuid NOT NULL REFERENCES user_apps(id) ON DELETE CASCADE,
  type             text NOT NULL,                  -- 레지스트리 타입 키
  title            text NOT NULL,
  config           jsonb NOT NULL DEFAULT '{}',
  sort_order       int  NOT NULL,
  is_expanded      boolean NOT NULL DEFAULT true,
  visibility       text NOT NULL DEFAULT 'public', -- public | private
  is_active        boolean NOT NULL DEFAULT true,
  requires_reading boolean NOT NULL DEFAULT false, -- 읽기 선행 잠금
  block_theme      jsonb,
  UNIQUE (app_id, sort_order) DEFERRABLE INITIALLY DEFERRED
);

-- 발행 스냅샷 (불변 — 공개 앱은 항상 최신 스냅샷을 렌더)
CREATE TABLE IF NOT EXISTS app_publications (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id       uuid NOT NULL REFERENCES user_apps(id) ON DELETE CASCADE,
  version      int  NOT NULL,
  snapshot     jsonb NOT NULL,   -- { meta, header, blocks[] }
  published_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (app_id, version)
);

-- 템플릿 & 리믹스
CREATE TABLE IF NOT EXISTS app_templates (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  category      text NOT NULL,                    -- basic | meditation | leader | ...
  source_app_id uuid REFERENCES user_apps(id),
  snapshot      jsonb NOT NULL,                   -- 콘텐츠 데이터 제거된 구조 스냅샷
  remix_count   int NOT NULL DEFAULT 0,
  is_official   boolean NOT NULL DEFAULT false
);

-- PWA 설치 추적
CREATE TABLE IF NOT EXISTS app_installs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id       uuid NOT NULL REFERENCES user_apps(id) ON DELETE CASCADE,
  installed_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- 유튜브 소스 (7.2절)
-- ============================================================

CREATE TABLE IF NOT EXISTS bible_sources (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind          text NOT NULL,                    -- channel | playlist
  youtube_id    text NOT NULL UNIQUE,
  title         text NOT NULL,
  thumbnail_url text,
  language      text NOT NULL DEFAULT 'ko',
  bible_version text,
  is_curated    boolean NOT NULL DEFAULT false,
  embeddable    boolean NOT NULL DEFAULT true,
  status        text NOT NULL DEFAULT 'active',   -- active | broken
  created_by    uuid REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS source_videos (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id    uuid NOT NULL REFERENCES bible_sources(id) ON DELETE CASCADE,
  video_id     text NOT NULL,
  title        text NOT NULL,
  duration_sec int,
  book         text,     -- 제목 파서 결과 (예: 창세기)
  chapter      int,
  embeddable   boolean NOT NULL DEFAULT true,
  UNIQUE (source_id, video_id)
);
CREATE INDEX IF NOT EXISTS idx_sv_lookup ON source_videos (source_id, book, chapter);

CREATE TABLE IF NOT EXISTS user_source_selections (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id    uuid NOT NULL REFERENCES user_apps(id) ON DELETE CASCADE,
  block_id  uuid REFERENCES content_blocks(id) ON DELETE CASCADE, -- NULL = 앱 전역 기본
  source_id uuid NOT NULL REFERENCES bible_sources(id),
  max_rate  numeric NOT NULL DEFAULT 2.0,
  UNIQUE (app_id, block_id)
);

-- 영상 시청 진도 (daily_progress 판정 근거)
CREATE TABLE IF NOT EXISTS video_progress (
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id    text NOT NULL,
  watch_date  date NOT NULL DEFAULT current_date,
  watched_sec int  NOT NULL DEFAULT 0,
  completed   boolean NOT NULL DEFAULT false,     -- 시청률 90% 이상
  PRIMARY KEY (user_id, video_id, watch_date)
);

-- ============================================================
-- RLS (7.3절 요약)
-- ============================================================

ALTER TABLE user_apps              ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_headers            ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_blocks         ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_publications       ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_templates          ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_installs           ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_sources          ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_videos          ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_source_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_progress         ENABLE ROW LEVEL SECURITY;

-- 본인 초안 전체 접근
CREATE POLICY user_apps_owner ON user_apps
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY app_headers_owner ON app_headers
  FOR ALL USING (EXISTS (SELECT 1 FROM user_apps a WHERE a.id = app_id AND a.user_id = auth.uid()));
CREATE POLICY content_blocks_owner ON content_blocks
  FOR ALL USING (EXISTS (SELECT 1 FROM user_apps a WHERE a.id = app_id AND a.user_id = auth.uid()));

-- 발행 스냅샷은 전체 공개 읽기, 쓰기는 service role(발행 API)만
CREATE POLICY app_publications_read ON app_publications FOR SELECT USING (true);

-- 템플릿·큐레이션 소스 전체 공개 읽기
CREATE POLICY app_templates_read ON app_templates FOR SELECT USING (true);
CREATE POLICY bible_sources_read ON bible_sources FOR SELECT USING (true);
CREATE POLICY source_videos_read ON source_videos FOR SELECT USING (true);

-- 직접 추가 소스는 등록자만 수정
CREATE POLICY bible_sources_insert ON bible_sources
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- 소스 선택·시청 진도는 본인만
CREATE POLICY selections_owner ON user_source_selections
  FOR ALL USING (EXISTS (SELECT 1 FROM user_apps a WHERE a.id = app_id AND a.user_id = auth.uid()));
CREATE POLICY video_progress_owner ON video_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
