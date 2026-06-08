// =====================================================================
// WARP ドメイン型定義
// 要件定義書「通常学習機能 / アルゴリズム」の前提に対応する型。
// =====================================================================

/** 難易度レイヤー。1: 簡単 / 2: 中程度 / 3: 難しい */
export type Layer = 1 | 2 | 3;

/** すべてのレイヤーを昇順で並べた配列（進行ロジックで利用） */
export const LAYERS: Layer[] = [1, 2, 3];

/**
 * ワープ先。
 * 不正解の選択肢を選んだ際に、どのマイクロ単元・レイヤーへ飛ぶかを表す。
 */
export interface WarpTo {
  layer: Layer;
  micro_unit_id: string;
}

/** 問題の選択肢 */
export interface Option {
  value: string;
  /** この選択肢を選んだ場合のワープ先（不正解時に使用） */
  warp_to: WarpTo;
  /** true なら正解の選択肢 */
  answer: boolean;
}

/** 問題（要件のサンプル問題データに準拠 + 解説を追加） */
export interface Question {
  id: number;
  question: string;
  options: Option[];
  hint: string;
  /** 解答・解説画面で表示する解説本文 */
  explanation: string;
  grade: string;
  unit_id: string;
  micro_unit_id: string;
  layer: Layer;
}

/** マイクロ単元（単元を細かく分解した単元） */
export interface MicroUnit {
  id: string;
  name: string;
  unit_id: string;
  /** 単元内での出題順（教科書準拠） */
  order: number;
}

/** 単元 */
export interface Unit {
  id: string;
  name: string;
  grade: string;
  /** 学年内での順序（教科書準拠） */
  order: number;
  /** 配下のマイクロ単元 id（order 昇順） */
  microUnitIds: string[];
}

// ---------------------------------------------------------------------
// 学習結果・進行状態
// ---------------------------------------------------------------------

/**
 * 1問あたりの解答結果。
 *  - 'maru'  ○ : ヒントなし正解
 *  - 'sankaku' △ : ヒントあり正解（ヒント表示後、または2回目で正解）
 *  - 'batsu' × : 不正解（2回間違えた）
 */
export type ResultMark = 'maru' | 'sankaku' | 'batsu';

/** 学習上の現在位置（マイクロ単元 + レイヤー） */
export interface Position {
  micro_unit_id: string;
  layer: Layer;
}

/**
 * WARPエンジンの進行状態。
 * セッションをまたいで永続化される、学習者ごとの「いまどこにいるか」。
 */
export interface ProgressState {
  /** 教科書準拠の本流位置（ワープ中でも保持され、復帰先になる） */
  mainPosition: Position;
  /**
   * ワープによる迂回位置のスタック。
   * 末尾が現在地。空なら本流（mainPosition）で学習中。
   * 各要素には「どこから飛んできたか（復帰先）」も保持する。
   */
  warpStack: WarpFrame[];
  /** 現在位置での連続○数（△・×でリセット） */
  consecutiveMaru: number;
  /** 現在位置での連続×数（○・△でリセット） */
  consecutiveBatsu: number;
  /** 直近の×で選んだ選択肢のワープ先（2連続×時の飛び先） */
  lastBatsuWarpTo: WarpTo | null;
  /** 完了したマイクロ単元 id の集合 */
  completedMicroUnitIds: string[];
  /** 一度でもワープ元になった（つまずいた）マイクロ単元 id の集合 */
  struggledMicroUnitIds: string[];
  /** ワープしたが戻ってきて「できるようになった」マイクロ単元 id の集合 */
  masteredAfterWarpMicroUnitIds: string[];
  /** コース（全単元）を完了したか */
  finished: boolean;
}

/** ワープスタックの1フレーム */
export interface WarpFrame {
  /** 現在のワープ先位置 */
  position: Position;
  /** 2連続○達成時に戻る位置 */
  returnTo: Position;
}

// ---------------------------------------------------------------------
// 学習記録（マイページ / 保護者向け）
// ---------------------------------------------------------------------

/** 1問の解答ログ */
export interface AnswerLog {
  questionId: number;
  micro_unit_id: string;
  unit_id: string;
  layer: Layer;
  result: ResultMark;
  /** 学習モード */
  mode: StudyMode;
  /** 解答時刻（epoch ms） */
  at: number;
}

/** 学習モード（通常学習 / 復習） */
export type StudyMode = 'normal' | 'review';

/** 1セッションの記録 */
export interface SessionRecord {
  id: string;
  mode: StudyMode;
  startedAt: number;
  endedAt: number;
  /** この単元を復習した（復習モード時） */
  reviewUnitId?: string;
  answeredCount: number;
}

/**
 * 学習記録（要件「学習記録機能」に対応）。
 * 集計の元データを保持し、表示時に派生指標を計算する。
 */
export interface StudyRecord {
  /** 解答ログ（直近を末尾に追加） */
  answerLogs: AnswerLog[];
  /** セッション記録 */
  sessions: SessionRecord[];
  /** 学習した日付（YYYY-MM-DD）の集合。連続/合計学習日数の算出に使用 */
  studyDates: string[];
  /** 合計学習時間（ms） */
  totalStudyMs: number;
}

/** アンケート結果（要件 f-1） */
export interface Survey {
  grade: string;
  /** いま学習している単元 id */
  currentUnitId: string;
}

/** アプリ全体の永続化データ */
export interface AppData {
  survey: Survey | null;
  /** 通常学習の進行状態 */
  normalProgress: ProgressState;
  record: StudyRecord;
  /** 初回起動フラグ */
  onboarded: boolean;
}
