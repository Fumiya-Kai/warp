import type { AppData, ProgressState, StudyRecord } from '../types';
import { getMicroUnit, getUnit, microUnitsOfUnit } from '../data/units';

// =====================================================================
// 学習記録から表示用の派生指標を計算する（要件「学習記録機能」）。
// =====================================================================

/** YYYY-MM-DD（ローカル日付） */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 連続学習日数（今日または昨日を起点に連続している日数） */
export function streakDays(studyDates: string[], today = new Date()): number {
  if (studyDates.length === 0) return 0;
  const set = new Set(studyDates);
  const todayKey = dateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  // 今日も昨日も学習していなければ連続は途切れている
  let cursor: Date;
  if (set.has(todayKey)) cursor = new Date(today);
  else if (set.has(dateKey(yesterday))) cursor = yesterday;
  else return 0;

  let count = 0;
  while (set.has(dateKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/** 合計学習日数 */
export function totalStudyDays(record: StudyRecord): number {
  return new Set(record.studyDates).size;
}

/** 正解率（○の割合, 0..1）。解答が無ければ 0 */
export function maruRate(record: StudyRecord): number {
  const logs = record.answerLogs;
  if (logs.length === 0) return 0;
  const maru = logs.filter((l) => l.result === 'maru').length;
  return maru / logs.length;
}

/** ms を「◯時間◯分」表記に */
export function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}時間${m}分`;
  return `${m}分`;
}

/** ある単元の習熟度（完了マイクロ単元数 / 単元内マイクロ単元数, 0..1） */
export function unitMastery(unitId: string, progress: ProgressState): number {
  const mus = microUnitsOfUnit(unitId);
  if (mus.length === 0) return 0;
  const done = mus.filter((m) =>
    progress.completedMicroUnitIds.includes(m.id),
  ).length;
  return done / mus.length;
}

export interface MyPageSummary {
  streak: number;
  totalStudyDays: number;
  totalStudyText: string;
  maruRate: number;
  currentUnitName: string | null;
  currentMicroUnitName: string | null;
  currentUnitMastery: number; // 0..1
  masteredAfterWarp: { id: string; name: string; unitName: string }[];
  finished: boolean;
}

/** マイページ表示用サマリをまとめて算出 */
export function buildMyPageSummary(data: AppData): MyPageSummary {
  const { record, normalProgress: p } = data;
  const currentMicro = getMicroUnit(p.mainPosition.micro_unit_id);
  const currentUnit = currentMicro ? getUnit(currentMicro.unit_id) : undefined;

  return {
    streak: streakDays(record.studyDates),
    totalStudyDays: totalStudyDays(record),
    totalStudyText: formatDuration(record.totalStudyMs),
    maruRate: maruRate(record),
    currentUnitName: currentUnit?.name ?? null,
    currentMicroUnitName: currentMicro?.name ?? null,
    currentUnitMastery: currentUnit ? unitMastery(currentUnit.id, p) : 0,
    masteredAfterWarp: p.masteredAfterWarpMicroUnitIds.map((id) => {
      const mu = getMicroUnit(id);
      const u = mu ? getUnit(mu.unit_id) : undefined;
      return {
        id,
        name: mu?.name ?? id,
        unitName: u?.name ?? '',
      };
    }),
    finished: p.finished,
  };
}
