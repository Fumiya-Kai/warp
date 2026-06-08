import { describe, it, expect } from 'vitest';
import {
  applyResult,
  currentPosition,
  initialProgress,
  isWarped,
  judgeResult,
} from './warpEngine';
import type { ProgressState, WarpTo } from '../types';

function run(state: ProgressState, marks: Array<['maru' | 'sankaku' | 'batsu', WarpTo?]>) {
  let s = state;
  let last;
  for (const [mark, warp] of marks) {
    last = applyResult(s, mark, warp ?? null);
    s = last.state;
  }
  return { state: s, events: last!.events };
}

describe('judgeResult', () => {
  it('ヒントなし正解は ○', () => {
    expect(judgeResult({ firstAttemptCorrect: true, usedHint: false, solvedOnSecond: false })).toBe('maru');
  });
  it('ヒントあり正解は △', () => {
    expect(judgeResult({ firstAttemptCorrect: true, usedHint: true, solvedOnSecond: false })).toBe('sankaku');
  });
  it('2回目で正解は △', () => {
    expect(judgeResult({ firstAttemptCorrect: false, usedHint: false, solvedOnSecond: true })).toBe('sankaku');
  });
  it('2回とも不正解は ×', () => {
    expect(judgeResult({ firstAttemptCorrect: false, usedHint: false, solvedOnSecond: false })).toBe('batsu');
  });
});

describe('WARP algorithm', () => {
  it('2連続○でレイヤーが1つ進む', () => {
    const { state } = run(initialProgress('mu_yakubun'), [['maru'], ['maru']]);
    expect(state.mainPosition).toEqual({ micro_unit_id: 'mu_yakubun', layer: 2 });
  });

  it('○のあと△は連続が途切れ、とどまる', () => {
    const { state } = run(initialProgress('mu_yakubun'), [['maru'], ['sankaku']]);
    expect(state.mainPosition).toEqual({ micro_unit_id: 'mu_yakubun', layer: 1 });
    expect(state.consecutiveMaru).toBe(0);
  });

  it('×1回ではとどまる', () => {
    const warp: WarpTo = { layer: 1, micro_unit_id: 'mu_yakubun' };
    const { state } = run(initialProgress('mu_tsuubun'), [['batsu', warp]]);
    expect(currentPosition(state)).toEqual({ micro_unit_id: 'mu_tsuubun', layer: 1 });
    expect(isWarped(state)).toBe(false);
  });

  it('2連続×で選択肢の warp_to へワープする', () => {
    const warp: WarpTo = { layer: 1, micro_unit_id: 'mu_yakubun' };
    const { state, events } = run(initialProgress('mu_tsuubun'), [
      ['batsu', warp],
      ['batsu', warp],
    ]);
    expect(isWarped(state)).toBe(true);
    expect(currentPosition(state)).toEqual({ micro_unit_id: 'mu_yakubun', layer: 1 });
    expect(state.struggledMicroUnitIds).toContain('mu_tsuubun');
    expect(events.some((e) => e.type === 'warp')).toBe(true);
  });

  it('ワープ先で2連続○すると元の位置へ戻る', () => {
    const warp: WarpTo = { layer: 1, micro_unit_id: 'mu_yakubun' };
    const { state } = run(initialProgress('mu_tsuubun'), [
      ['batsu', warp],
      ['batsu', warp], // → mu_yakubun L1 へワープ
      ['maru'],
      ['maru'], // → 戻る
    ]);
    expect(isWarped(state)).toBe(false);
    expect(currentPosition(state)).toEqual({ micro_unit_id: 'mu_tsuubun', layer: 1 });
  });

  it('レイヤー3完了で次のマイクロ単元へ進み、完了として記録される', () => {
    const { state } = run(initialProgress('mu_yakubun'), [
      ['maru'], ['maru'], // L1 → L2
      ['maru'], ['maru'], // L2 → L3
      ['maru'], ['maru'], // L3 完了 → 次のマイクロ単元
    ]);
    expect(state.completedMicroUnitIds).toContain('mu_yakubun');
    expect(state.mainPosition).toEqual({ micro_unit_id: 'mu_tsuubun', layer: 1 });
  });

  it('ワープして戻ったマイクロ単元を完了すると masteredAfterWarp に入る', () => {
    const warp: WarpTo = { layer: 1, micro_unit_id: 'mu_yakubun' };
    const { state } = run(initialProgress('mu_tsuubun'), [
      ['batsu', warp], ['batsu', warp], // mu_tsuubun L1 でつまずきワープ
      ['maru'], ['maru'], // 戻る (mu_tsuubun L1)
      ['maru'], ['maru'], // L1 → L2
      ['maru'], ['maru'], // L2 → L3
      ['maru'], ['maru'], // L3 完了
    ]);
    expect(state.struggledMicroUnitIds).toContain('mu_tsuubun');
    expect(state.completedMicroUnitIds).toContain('mu_tsuubun');
    expect(state.masteredAfterWarpMicroUnitIds).toContain('mu_tsuubun');
  });

  it('全マイクロ単元を完了すると finished になる', () => {
    let s = initialProgress('mu_yakubun');
    // 5 マイクロ単元 × 3 レイヤー × 2連続○ = 30 回の ○
    for (let i = 0; i < 30; i++) {
      s = applyResult(s, 'maru').state;
    }
    expect(s.finished).toBe(true);
  });
});
