# WARP — 開発ガイド（Claude/AI向けメモ）

適応型学習Webアプリ。React + TypeScript + Vite の SPA。学習データは `localStorage`。

## コマンド
- `npm run dev` — 開発サーバ
- `npm test` — WARPアルゴリズムのユニットテスト（vitest）
- `npm run lint` — 型チェック（`tsc --noEmit`）
- `npm run build` — 型チェック + 本番ビルド

変更後は最低限 `npm run lint && npm test` を通すこと。

## アーキテクチャの要点
- **WARPアルゴリズムは `src/engine/warpEngine.ts` の純粋関数**に集約。
  状態 `ProgressState` を破壊せず新 state を返す。仕様変更時はここと
  `warpEngine.test.ts` を必ずセットで更新する。
- 学習の一時状態（問題フロー・2回試行・ヒント・10分タイマー・延長）は
  `src/hooks/useSession.ts`。通常学習・復習で共通利用（`SessionScreen`）。
- 永続データの読み書きは `src/state/storage.ts` に集約。将来 API/DB へ
  差し替える場合はここを変更する。
- 派生指標（連続日数・正解率・習熟度など）は `src/state/stats.ts`。

## アルゴリズム不変条件（テストで担保）
- 2連続○ → 前進（レイヤー / マイクロ単元）
- △ / ×1回 → とどまる
- 2連続× → 選んだ選択肢の `warp_to` へワープ（スタックに積む）
- ワープ先で2連続○ → pop して復帰
- ワープ元になったマイクロ単元を後で完了 → `masteredAfterWarp` に記録

## スコープ
通常学習 / 復習 / 学習記録 が対象。会員登録・決済・SNS・OCR・保護者機能は
MVP範囲外（README参照）。
