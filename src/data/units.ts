import type { Unit, MicroUnit } from '../types';

// =====================================================================
// 単元 / マイクロ単元のサンプルデータ（小学5年生 算数）
// 教科書準拠の順序を order で表現する。
// =====================================================================

export const microUnits: MicroUnit[] = [
  // 単元1: 分数のたし算とひき算
  { id: 'mu_yakubun', name: '約分', unit_id: 'u_bunsu', order: 1 },
  { id: 'mu_tsuubun', name: '通分', unit_id: 'u_bunsu', order: 2 },
  { id: 'mu_bunsu_add', name: '分数のたし算', unit_id: 'u_bunsu', order: 3 },

  // 単元2: 小数のかけ算
  { id: 'mu_shosu_shikumi', name: '小数のしくみ', unit_id: 'u_shosu', order: 1 },
  { id: 'mu_shosu_mul', name: '小数 × 整数', unit_id: 'u_shosu', order: 2 },
];

export const units: Unit[] = [
  {
    id: 'u_bunsu',
    name: '分数のたし算とひき算',
    grade: '小学5年生',
    order: 1,
    microUnitIds: ['mu_yakubun', 'mu_tsuubun', 'mu_bunsu_add'],
  },
  {
    id: 'u_shosu',
    name: '小数のかけ算',
    grade: '小学5年生',
    order: 2,
    microUnitIds: ['mu_shosu_shikumi', 'mu_shosu_mul'],
  },
];

// ---- 参照ヘルパー -----------------------------------------------------

const unitById = new Map(units.map((u) => [u.id, u]));
const microUnitById = new Map(microUnits.map((m) => [m.id, m]));

export function getUnit(id: string): Unit | undefined {
  return unitById.get(id);
}

export function getMicroUnit(id: string): MicroUnit | undefined {
  return microUnitById.get(id);
}

/** 教科書準拠の順に並べた全マイクロ単元 */
export const orderedMicroUnits: MicroUnit[] = units
  .slice()
  .sort((a, b) => a.order - b.order)
  .flatMap((u) => u.microUnitIds.map((id) => microUnitById.get(id)!));

/** あるマイクロ単元の「次」のマイクロ単元（コース全体での次）。なければ null */
export function nextMicroUnit(microUnitId: string): MicroUnit | null {
  const idx = orderedMicroUnits.findIndex((m) => m.id === microUnitId);
  if (idx < 0 || idx + 1 >= orderedMicroUnits.length) return null;
  return orderedMicroUnits[idx + 1];
}

/** その単元に属するマイクロ単元（order 昇順） */
export function microUnitsOfUnit(unitId: string): MicroUnit[] {
  const unit = unitById.get(unitId);
  if (!unit) return [];
  return unit.microUnitIds.map((id) => microUnitById.get(id)!);
}
