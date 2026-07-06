/**
 * v7.0 앱 빌더 Zod 스키마
 * 종합기획서 v7.0 8.3절 — API 연동 시 서버/클라이언트 공용 검증
 */

import { z } from 'zod';

export const RESERVED_SLUGS = [
  'admin', 'api', 'auth', 'gallery', 'manager', 'landing', 'community',
  'assessment', 'shop', 'games', 'plan', 'player', 'session', 'progress',
  'meditation', 'history', 'together', 'me', 'settings', 'notes', 'u', 'g',
  '365', 'prayers', 'recite', 'app', 'www', 'help', 'support',
];

export const SlugSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-_]{2,29}$/, '3~30자의 영문 소문자·숫자·하이픈만 사용할 수 있어요')
  .refine((s) => !RESERVED_SLUGS.includes(s), '사용할 수 없는 이름이에요');

export const LinkButtonSchema = z.object({
  id: z.string(),
  label: z.string().min(1).max(30),
  url: z.string().url(),
  icon: z.string().optional(),
});

export const AppThemeSchema = z.object({
  bgColor: z.string(),
  cardColor: z.string(),
  textColor: z.string(),
  accentColor: z.string(),
  buttonStyle: z.enum(['rounded', 'square', 'pill']),
  fontFamily: z.string(),
  avatarShape: z.enum(['circle', 'rounded']),
});

export const AppHeaderSchema = z.object({
  layout: z.enum(['classic', 'cover', 'compact']),
  displayName: z.string().min(1).max(30),
  statusMessage: z.string().max(80).optional(),
  avatarUrl: z.string().optional(),
  coverUrl: z.string().optional(),
  verseText: z.string().max(200).optional(),
  verseRef: z.string().max(30).optional(),
  socialConfig: z.object({
    like: z.boolean(),
    cheer: z.boolean(),
    follow: z.boolean(),
    showCount: z.boolean(),
  }),
  linkButtons: z.array(LinkButtonSchema).max(6),
  theme: AppThemeSchema.partial().optional(),
});

export const AppMetaSchema = z.object({
  slug: SlugSchema,
  name: z.string().min(1).max(30),
  iconType: z.enum(['emoji', 'image']),
  iconValue: z.string().min(1),
  theme: AppThemeSchema,
});

const YOUTUBE_URL_RE =
  /^https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i;

export const isYouTubeUrl = (url: string) => YOUTUBE_URL_RE.test(url);

export const SourceAddSchema = z.object({
  url: z.string().url().refine(isYouTubeUrl, '유튜브 채널/재생목록 URL이 아니에요'),
});

export const VideoProgressSchema = z.object({
  videoId: z.string(),
  watchedSec: z.number().int().min(0),
  durationSec: z.number().int().positive(),
  rate: z.number().min(0.25).max(2),
});
