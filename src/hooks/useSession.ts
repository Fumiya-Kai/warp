import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Option,
  ProgressState,
  Question,
  ResultMark,
  StudyMode,
} from '../types';
import {
  applyResult,
  currentPosition,
  isWarped,
  pickQuestion,
} from '../engine/warpEngine';
import type { TransitionEvent } from '../engine/warpEngine';
import { getMicroUnit, getUnit } from '../data/units';
import { useStudy } from '../state/StudyContext';

// =====================================================================
// 学習セッションの一時状態を管理するフック。
// 問題画面（2回試行・ヒント・シェイク）と、解答結果に応じた WARP 進行、
// 10分／延長のセッション制御をまとめて扱う。
// =====================================================================

export const DEFAULT_SESSION_MS = 10 * 60 * 1000; // 1回10分

export type SessionPhase = 'answering' | 'explanation' | 'ended';

export interface UseSessionOptions {
  mode: StudyMode;
  initialProgress: ProgressState;
  reviewUnitId?: string;
  durationMs?: number;
  /** 通常学習: 確定した進行状態を永続化するコールバック */
  onCommitProgress?: (p: ProgressState) => void;
}

interface AttemptState {
  firstWrong: boolean;
  usedHint: boolean;
  hintVisible: boolean;
  /** シェイク対象の選択肢 index（1回目誤答時） */
  shakeIndex: number | null;
  /** 2回目誤答で選んだ選択肢（解答・解説画面 / ワープ判定に使用） */
  wrongOption: Option | null;
}

const freshAttempt: AttemptState = {
  firstWrong: false,
  usedHint: false,
  hintVisible: false,
  shakeIndex: null,
  wrongOption: null,
};

export interface SessionView {
  phase: SessionPhase;
  question: Question | null;
  attempt: AttemptState;
  progress: ProgressState;
  /** 直近の状態遷移（バナー表示用） */
  lastEvents: TransitionEvent[];
  isWarped: boolean;
  currentUnitName: string;
  currentMicroUnitName: string;
  currentLayer: number;
  remainingMs: number;
  timeUp: boolean;
  answeredCount: number;
  // actions
  selectOption: (index: number) => void;
  showHint: () => void;
  continueFromExplanation: () => void;
  endSession: () => void;
  extendSession: () => void;
}

export function useSession(opts: UseSessionOptions): SessionView {
  const { recordAnswer, recordSession, addStudyTime } = useStudy();
  const durationMs = opts.durationMs ?? DEFAULT_SESSION_MS;

  const [progress, setProgress] = useState<ProgressState>(opts.initialProgress);
  const [phase, setPhase] = useState<SessionPhase>('answering');
  const [attempt, setAttempt] = useState<AttemptState>(freshAttempt);
  const [lastEvents, setLastEvents] = useState<TransitionEvent[]>([]);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const startedAtRef = useRef<number>(Date.now());
  const endLimitRef = useRef<number>(Date.now() + durationMs);
  const lastQuestionIdRef = useRef<number | undefined>(undefined);
  const sessionRecordedRef = useRef(false);

  const [question, setQuestion] = useState<Question | null>(() => {
    const q = pickQuestion(opts.initialProgress);
    lastQuestionIdRef.current = q?.id;
    return q;
  });

  // 1秒ごとに現在時刻を更新（残り時間表示用）
  useEffect(() => {
    if (phase === 'ended') return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const remainingMs = Math.max(0, endLimitRef.current - now);
  const timeUp = remainingMs <= 0;

  const finalizeSession = useCallback(() => {
    if (sessionRecordedRef.current) return;
    sessionRecordedRef.current = true;
    const endedAt = Date.now();
    const elapsed = Math.min(durationMs, endedAt - startedAtRef.current);
    recordSession({
      id: `s_${startedAtRef.current}`,
      mode: opts.mode,
      startedAt: startedAtRef.current,
      endedAt,
      reviewUnitId: opts.reviewUnitId,
      answeredCount,
    });
    addStudyTime(elapsed);
    setPhase('ended');
  }, [durationMs, recordSession, addStudyTime, opts.mode, opts.reviewUnitId, answeredCount]);

  /** 解答結果を確定し、進行を進めて次の問題へ（または終了） */
  const commit = useCallback(
    (result: ResultMark, selectedWarpTo = null as Option['warp_to'] | null) => {
      if (!question) return;
      const { state: next, events } = applyResult(progress, result, selectedWarpTo);

      recordAnswer({
        questionId: question.id,
        micro_unit_id: question.micro_unit_id,
        unit_id: question.unit_id,
        layer: question.layer,
        result,
        mode: opts.mode,
        at: Date.now(),
      });

      opts.onCommitProgress?.(next);
      setProgress(next);
      setLastEvents(events);
      setAnsweredCount((c) => c + 1);

      // 終了判定: コース完了 or 10分経過後の解答
      if (next.finished || timeUp) {
        setQuestion(null);
        finalizeSession();
        return;
      }

      const nextQ = pickQuestion(next, lastQuestionIdRef.current);
      lastQuestionIdRef.current = nextQ?.id;
      setQuestion(nextQ);
      setAttempt(freshAttempt);
      setPhase('answering');
    },
    [question, progress, recordAnswer, opts, timeUp, finalizeSession],
  );

  const selectOption = useCallback(
    (index: number) => {
      if (!question || phase !== 'answering') return;
      const option = question.options[index];
      if (option.answer) {
        // 正解
        const result: ResultMark =
          !attempt.firstWrong && !attempt.usedHint ? 'maru' : 'sankaku';
        commit(result);
      } else if (!attempt.firstWrong) {
        // 1回目の誤答 → シェイク + ヒント表示、とどまる
        setAttempt((a) => ({
          ...a,
          firstWrong: true,
          hintVisible: true,
          shakeIndex: index,
        }));
        // シェイクアニメーションは一定時間で解除
        window.setTimeout(() => {
          setAttempt((a) => (a.shakeIndex === index ? { ...a, shakeIndex: null } : a));
        }, 600);
      } else {
        // 2回目の誤答 → 解答・解説画面へ（× は continue 時に確定）
        setAttempt((a) => ({ ...a, wrongOption: option }));
        setPhase('explanation');
      }
    },
    [question, phase, attempt.firstWrong, attempt.usedHint, commit],
  );

  const showHint = useCallback(() => {
    setAttempt((a) => ({ ...a, usedHint: true, hintVisible: true }));
  }, []);

  const continueFromExplanation = useCallback(() => {
    const warpTo = attempt.wrongOption?.warp_to ?? null;
    commit('batsu', warpTo);
  }, [attempt.wrongOption, commit]);

  const endSession = useCallback(() => {
    finalizeSession();
  }, [finalizeSession]);

  const extendSession = useCallback(() => {
    // セッションを延長（新しい10分 + 新セッションとして再カウント）
    sessionRecordedRef.current = false;
    startedAtRef.current = Date.now();
    endLimitRef.current = Date.now() + durationMs;
    setAnsweredCount(0);
    setNow(Date.now());
    const q = pickQuestion(progress, lastQuestionIdRef.current);
    lastQuestionIdRef.current = q?.id;
    setQuestion(q);
    setAttempt(freshAttempt);
    setPhase('answering');
  }, [durationMs, progress]);

  const pos = currentPosition(progress);
  const micro = getMicroUnit(pos.micro_unit_id);
  const unit = micro ? getUnit(micro.unit_id) : undefined;

  return useMemo<SessionView>(
    () => ({
      phase,
      question,
      attempt,
      progress,
      lastEvents,
      isWarped: isWarped(progress),
      currentUnitName: unit?.name ?? '',
      currentMicroUnitName: micro?.name ?? '',
      currentLayer: pos.layer,
      remainingMs,
      timeUp,
      answeredCount,
      selectOption,
      showHint,
      continueFromExplanation,
      endSession,
      extendSession,
    }),
    [
      phase,
      question,
      attempt,
      progress,
      lastEvents,
      unit?.name,
      micro?.name,
      pos.layer,
      remainingMs,
      timeUp,
      answeredCount,
      selectOption,
      showHint,
      continueFromExplanation,
      endSession,
      extendSession,
    ],
  );
}
