import { describe, it, expect } from 'vitest';
import { parseVideoTitle, extractYouTubeId } from './titleParser';

describe('parseVideoTitle', () => {
  it('한글 전체 이름 + 장 파싱: "창세기 1장"', () => {
    expect(parseVideoTitle('창세기 1장')).toEqual({
      bookId: 'gen', bookName: '창세기', chapterStart: 1, chapterEnd: 1,
    });
  });

  it('접두어 + 축약 이름 + 범위: "[1일차] 창 1-3"', () => {
    expect(parseVideoTitle('[1일차] 창 1-3')).toEqual({
      bookId: 'gen', bookName: '창세기', chapterStart: 1, chapterEnd: 3,
    });
  });

  it('영어 이름: "Genesis 1"', () => {
    expect(parseVideoTitle('Genesis 1')).toMatchObject({ bookId: 'gen', chapterStart: 1 });
  });

  it('시편 N편 형식', () => {
    expect(parseVideoTitle('시편 119편 낭독')).toMatchObject({
      bookId: 'psa', chapterStart: 119, chapterEnd: 119,
    });
  });

  it('긴 이름 우선: 예레미야애가 ≠ 예레미야', () => {
    expect(parseVideoTitle('예레미야애가 3장')).toMatchObject({ bookId: 'lam' });
    expect(parseVideoTitle('예레미야 3장')).toMatchObject({ bookId: 'jer' });
  });

  it('요한복음 vs 요한계시록 구분', () => {
    expect(parseVideoTitle('요한계시록 22장')).toMatchObject({ bookId: 'rev' });
    expect(parseVideoTitle('요한복음 3장')).toMatchObject({ bookId: 'jhn' });
  });

  it('물결 범위: "출애굽기 1~2장"', () => {
    expect(parseVideoTitle('출애굽기 1~2장')).toMatchObject({
      bookId: 'exo', chapterStart: 1, chapterEnd: 2,
    });
  });

  it('장 수 초과는 실패 처리 (창세기 51장 없음)', () => {
    expect(parseVideoTitle('창세기 51장')).toBeNull();
  });

  it('책 이름이 없으면 null', () => {
    expect(parseVideoTitle('오늘의 은혜로운 찬양 모음')).toBeNull();
  });

  it('빈 문자열은 null', () => {
    expect(parseVideoTitle('')).toBeNull();
  });
});

describe('extractYouTubeId', () => {
  it('재생목록 URL', () => {
    expect(
      extractYouTubeId('https://www.youtube.com/playlist?list=PLxyz123')
    ).toEqual({ kind: 'playlist', id: 'PLxyz123' });
  });

  it('watch URL의 list 파라미터 우선', () => {
    expect(
      extractYouTubeId('https://www.youtube.com/watch?v=abc&list=PLdef')
    ).toEqual({ kind: 'playlist', id: 'PLdef' });
  });

  it('단일 영상 URL', () => {
    expect(extractYouTubeId('https://youtu.be/abc123')).toEqual({ kind: 'video', id: 'abc123' });
  });

  it('채널 핸들 URL', () => {
    expect(extractYouTubeId('https://www.youtube.com/@somechannel')).toEqual({
      kind: 'channel', id: '@somechannel',
    });
  });

  it('유튜브가 아닌 URL은 null', () => {
    expect(extractYouTubeId('https://vimeo.com/123')).toBeNull();
  });
});
