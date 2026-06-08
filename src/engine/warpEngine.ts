import type {
  Layer,
  Position,
  ProgressState,
  Question,
  ResultMark,
  WarpTo,
} from '../types';
import { questionsAt } from '../data/questions';
import { nextMicroUnit, orderedMicroUnits } from '../data/units';

// =====================================================================
// WARP アルゴリズム（要件「通常学習機能 / アルゴリズム」）
//
//  - 教科書準拠のマイクロ単元順に進む
//  - 各マイクロ単元で レイヤー1 → 2 → 3 と進む
//  - 解答結果（○ / △ / ×）で進み方が変わる:
//      2連続○        → 次に進む（レイヤー or マイクロ単元）
//      △             → 同位置にとどまる
//      ×(1回目)       → 同位置にとどまる
//      2連続×         → 選んだ選択肢の warp_to へワープ
//      ワープ先で2連続○ → 元の位置へ戻る
//
// すべて純粋関数。state を破壊せず新しい state を返す。
// =====================================================================

/** UI/履歴向けに、解答1回で起きた状態遷移イベント */
export type TransitionEvent =
  | { type: 'stay' }
  | { type: 'advance'; from: Position; to: Position }
  | { type: 'microUnitCompleted'; microUnitId: string; masteredAfterWarp: boolean }
  | { type: 'warp'; to: Position; returnTo: Position }
  | { type: 'return'; to: Position }
  | { type: 'finished' };

export interface ApplyResult {
  state: ProgressState;
  events: TransitionEvent[];
}

/** 学習開始時の初期進行状態を作る */
export function initialProgress(startMicroUnitId?: string): ProgressState {
  const start =
    (startMicroUnitId &&
      orderedMicroUnits.find((m) => m.id === startMicroUnitId)) ||
    orderedMicroUnits[0];
  return {
    mainPosition: { micro_unit_id: start.id, layer: 1 },
    warpStack: [],
    consecutiveMaru: 0,
    consecutiveBatsu: 0,
    lastBatsuWarpTo: null,
    completedMicroUnitIds: [],
    struggledMicroUnitIds: [],
    masteredAfterWarpMicroUnitIds: [],
    finished: false,
  };
}

/** 現在の出題位置（ワープ中はスタック先頭、なければ本流） */
export function currentPosition(state: ProgressState): Position {
  if (state.warpStack.length > 0) {
    return state.warpStack[state.warpStack.length - 1].position;
  }
  return state.mainPosition;
}

/** ワープ中かどうか */
export function isWarped(state: ProgressState): boolean {
  return state.warpStack.length > 0;
}

/** ディープコピー（純粋更新のため） */
function clone(state: ProgressState): ProgressState {
  return {
    ...state,
    mainPosition: { ...state.mainPosition },
    warpStack: state.warpStack.map((f) => ({
      position: { ...f.position },
      returnTo: { ...f.returnTo },
    })),
    lastBatsuWarpTo: state.lastBatsuWarpTo ? { ...state.lastBatsuWarpTo } : null,
    completedMicroUnitIds: [...state.completedMicroUnitIds],
    struggledMicroUnitIds: [...state.struggledMicroUnitIds],
    masteredAfterWarpMicroUnitIds: [...state.masteredAfterWarpMicroUnitIds],
  };
}

function addUnique(arr: string[], id: string): void {
  if (!arr.includes(id)) arr.push(id);
}

/** 本流の位置を1つ進める（レイヤー or マイクロ単元）。完了/終了も処理 */
function advanceMain(state: ProgressState, events: TransitionEvent[]): void {
  const pos = state.mainPosition;
  if (pos.layer < 3) {
    const to: Position = {
      micro_unit_id: pos.micro_unit_id,
      layer: (pos.layer + 1) as Layer,
    };
    state.mainPosition = to;
    events.push({ type: 'advance', from: { ...pos }, to: { ...to } });
    return;
  }

  // レイヤー3完了 → マイクロ単元完了
  addUnique(state.completedMicroUnitIds, pos.micro_unit_id);
  const mastered = state.struggledMicroUnitIds.includes(pos.micro_unit_id);
  if (mastered) addUnique(state.masteredAfterWarpMicroUnitIds, pos.micro_unit_id);
  events.push({
    type: 'microUnitCompleted',
    microUnitId: pos.micro_unit_id,
    masteredAfterWarp: mastered,
  });

  const next = nextMicroUnit(pos.micro_unit_id);
  if (next) {
    const to: Position = { micro_unit_id: next.id, layer: 1 };
    state.mainPosition = to;
    events.push({ type: 'advance', from: { ...pos }, to: { ...to } });
  } else {
    state.finished = true;
    events.push({ type: 'finished' });
  }
}

/**
 * 解答結果を適用して次の状態を返す。
 * @param result        ○ / △ / ×
 * @param selectedWarpTo × のとき、選んだ選択肢の warp_to（○/△では無視）
 */
export function applyResult(
  prev: ProgressState,
  result: ResultMark,
  selectedWarpTo?: WarpTo | null,
): ApplyResult {
  const state = clone(prev);
  const events: TransitionEvent[] = [];

  if (state.finished) {
    return { state, events: [{ type: 'finished' }] };
  }

  switch (result) {
    case 'maru': {
      state.consecutiveMaru += 1;
      state.consecutiveBatsu = 0;
      state.lastBatsuWarpTo = null;

      if (state.consecutiveMaru >= 2) {
        state.consecutiveMaru = 0;
        if (isWarped(state)) {
          // ワープ先で2連続○ → 1つ前の位置へ戻る
          const frame = state.warpStack.pop()!;
          events.push({ type: 'return', to: { ...frame.returnTo } });
        } else {
          advanceMain(state, events);
        }
      } else {
        events.push({ type: 'stay' });
      }
      break;
    }

    case 'sankaku': {
      // ヒントあり正解 → とどまる（連続カウントはリセット）
      state.consecutiveMaru = 0;
      state.consecutiveBatsu = 0;
      state.lastBatsuWarpTo = null;
      events.push({ type: 'stay' });
      break;
    }

    case 'batsu': {
      state.consecutiveMaru = 0;
      state.consecutiveBatsu += 1;
      state.lastBatsuWarpTo = selectedWarpTo ?? state.lastBatsuWarpTo;

      if (state.consecutiveBatsu >= 2 && state.lastBatsuWarpTo) {
        // 2連続× → ワープ
        const from = currentPosition(state);
        addUnique(state.struggledMicroUnitIds, from.micro_unit_id);
        const to: Position = {
          micro_unit_id: state.lastBatsuWarpTo.micro_unit_id,
          layer: state.lastBatsuWarpTo.layer,
        };
        state.warpStack.push({ position: to, returnTo: { ...from } });
        state.consecutiveBatsu = 0;
        state.lastBatsuWarpTo = null;
        events.push({ type: 'warp', to: { ...to }, returnTo: { ...from } });
      } else {
        events.push({ type: 'stay' });
      }
      break;
    }
  }

  return { state, events };
}

/**
 * 現在位置から出題する1問を選ぶ。
 * 要件「WARP先のレイヤー、マイクロ単元の問題がランダムに出題される」に従い、
 * 一致する問題からランダムに選ぶ（直前と同じ問題は可能なら避ける）。
 */
export function pickQuestion(
  state: ProgressState,
  lastQuestionId?: number,
  rng: () => number = Math.random,
): Question | null {
  const pos = currentPosition(state);
  const pool = questionsAt(pos.micro_unit_id, pos.layer);
  if (pool.length === 0) return null;
  const candidates =
    pool.length > 1 && lastQuestionId != null
      ? pool.filter((q) => q.id !== lastQuestionId)
      : pool;
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(rng() * list.length)];
}

/**
 * 2回までの解答試行から最終的な結果マークを決める。
 *  - 1回目でヒント未使用かつ正解         → ○
 *  - ヒント使用後に正解 or 2回目で正解   → △
 *  - 2回とも不正解                       → ×
 */
export function judgeResult(params: {
  firstAttemptCorrect: boolean;
  usedHint: boolean;
  solvedOnSecond: boolean;
}): ResultMark {
  if (params.firstAttemptCorrect && !params.usedHint) return 'maru';
  if (params.firstAttemptCorrect || params.solvedOnSecond) return 'sankaku';
  return 'batsu';
}
