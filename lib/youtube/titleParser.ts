/**
 * 유튜브 영상 제목 → { book, chapter } 파서
 * v7.0 5.3절: "창세기 1장" | "[1일차] 창 1-3" | "Genesis 1" 형식 지원
 * 파싱 실패 항목은 수동 매핑 큐로 보내는 것이 원칙 (null 반환)
 */

import { ALL_BOOKS } from '@/lib/bible/catalog';
import type { ParsedVideoTitle } from '@/types/app';

/** 영어 책 이름 (book id 기준) */
const ENGLISH_NAMES: Record<string, string[]> = {
  gen: ['Genesis'], exo: ['Exodus'], lev: ['Leviticus'], num: ['Numbers'], deu: ['Deuteronomy'],
  jos: ['Joshua'], jdg: ['Judges'], rut: ['Ruth'],
  '1sa': ['1 Samuel', '1Samuel'], '2sa': ['2 Samuel', '2Samuel'],
  '1ki': ['1 Kings', '1Kings'], '2ki': ['2 Kings', '2Kings'],
  '1ch': ['1 Chronicles', '1Chronicles'], '2ch': ['2 Chronicles', '2Chronicles'],
  ezr: ['Ezra'], neh: ['Nehemiah'], est: ['Esther'],
  job: ['Job'], psa: ['Psalms', 'Psalm'], pro: ['Proverbs'], ecc: ['Ecclesiastes'],
  sng: ['Song of Songs', 'Song of Solomon'],
  isa: ['Isaiah'], jer: ['Jeremiah'], lam: ['Lamentations'], ezk: ['Ezekiel'], dan: ['Daniel'],
  hos: ['Hosea'], jol: ['Joel'], amo: ['Amos'], oba: ['Obadiah'], jon: ['Jonah'],
  mic: ['Micah'], nam: ['Nahum'], hab: ['Habakkuk'], zep: ['Zephaniah'],
  hag: ['Haggai'], zec: ['Zechariah'], mal: ['Malachi'],
  mat: ['Matthew'], mrk: ['Mark'], luk: ['Luke'], jhn: ['John'], act: ['Acts'],
  rom: ['Romans'], '1co': ['1 Corinthians', '1Corinthians'], '2co': ['2 Corinthians', '2Corinthians'],
  gal: ['Galatians'], eph: ['Ephesians'], php: ['Philippians'], col: ['Colossians'],
  '1th': ['1 Thessalonians'], '2th': ['2 Thessalonians'],
  '1ti': ['1 Timothy'], '2ti': ['2 Timothy'], tit: ['Titus'], phm: ['Philemon'],
  heb: ['Hebrews'], jas: ['James'], '1pe': ['1 Peter'], '2pe': ['2 Peter'],
  '1jn': ['1 John'], '2jn': ['2 John'], '3jn': ['3 John'], jud: ['Jude'], rev: ['Revelation'],
};

interface NameEntry {
  bookId: string;
  bookName: string;
  pattern: string; // 정규식으로 이스케이프된 이름
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 긴 이름 우선 매칭 (예레미야애가 > 예레미야, 요한계시록 ≠ 요한복음) */
const NAME_ENTRIES: NameEntry[] = ALL_BOOKS.flatMap((b) => {
  const names = [b.name, b.shortName, ...(ENGLISH_NAMES[b.id] ?? [])];
  return names.map((n) => ({ bookId: b.id, bookName: b.name, pattern: escapeRe(n) }));
}).sort((a, b) => b.pattern.length - a.pattern.length);

/** 이름 + 장 번호(단일/범위) 패턴: "창세기 1장", "창 1-3", "Genesis 1", "시편 119편" */
const CHAPTER_PART = String.raw`\s*(\d{1,3})(?:\s*[-~–]\s*(\d{1,3}))?\s*(?:장|편|chapter)?`;

/**
 * 영상 제목에서 책/장 추출.
 * 파싱 실패 시 null — 호출부는 수동 매핑 큐로 처리.
 */
export function parseVideoTitle(title: string): ParsedVideoTitle | null {
  if (!title) return null;
  const normalized = title.replace(/\s+/g, ' ').trim();

  for (const entry of NAME_ENTRIES) {
    const re = new RegExp(entry.pattern + CHAPTER_PART, 'i');
    const m = normalized.match(re);
    if (!m) continue;

    const chapterStart = parseInt(m[1], 10);
    const chapterEnd = m[2] ? parseInt(m[2], 10) : chapterStart;
    if (chapterStart < 1 || chapterEnd < chapterStart) continue;

    const book = ALL_BOOKS.find((b) => b.id === entry.bookId);
    if (!book || chapterEnd > book.chaptersCount) continue;

    return {
      bookId: entry.bookId,
      bookName: entry.bookName,
      chapterStart,
      chapterEnd,
    };
  }
  return null;
}

/** 재생목록/채널 URL에서 유튜브 ID 추출 */
export function extractYouTubeId(
  url: string
): { kind: 'playlist' | 'video' | 'channel'; id: string } | null {
  try {
    const u = new URL(url);
    if (!/(^|\.)((youtube\.com)|(youtu\.be))$/.test(u.hostname.replace(/^(www|m|music)\./, '')))
      return null;

    const list = u.searchParams.get('list');
    if (list) return { kind: 'playlist', id: list };

    if (u.hostname.includes('youtu.be') && u.pathname.length > 1)
      return { kind: 'video', id: u.pathname.slice(1) };

    const v = u.searchParams.get('v');
    if (v) return { kind: 'video', id: v };

    const channelMatch = u.pathname.match(/^\/(channel\/[\w-]+|@[\w.-]+)/);
    if (channelMatch) return { kind: 'channel', id: channelMatch[1] };

    return null;
  } catch {
    return null;
  }
}
