import type { Layer, Option, Question } from '../types';
import { getMicroUnit } from './units';

// =====================================================================
// サンプル問題データ（小学5年生 算数）
//
// 要件のサンプル形式に準拠:
//   id / question / options[{ value, warp_to, answer }] / hint / grade /
//   unit_id / micro_unit_id / layer
// 解答・解説画面用に explanation を追加している。
//
// 各 (micro_unit, layer) に最低2問を用意し、「2連続○」判定が
// 同一問題の連続にならないようにしている。
// =====================================================================

/** 選択肢ビルダー: [表示値, 正解か, ワープ先[layer, micro_unit_id]] */
type OptSpec = [value: string, answer: boolean, warp: [Layer, string]];

function opt([value, answer, [layer, micro_unit_id]]: OptSpec): Option {
  return { value, answer, warp_to: { layer, micro_unit_id } };
}

let seq = 0;

interface QSpec {
  micro_unit_id: string;
  layer: Layer;
  question: string;
  hint: string;
  explanation: string;
  options: OptSpec[];
}

function make(spec: QSpec): Question {
  const mu = getMicroUnit(spec.micro_unit_id);
  if (!mu) throw new Error(`unknown micro_unit_id: ${spec.micro_unit_id}`);
  return {
    id: ++seq,
    question: spec.question,
    options: spec.options.map(opt),
    hint: spec.hint,
    explanation: spec.explanation,
    grade: '小学5年生',
    unit_id: mu.unit_id,
    micro_unit_id: spec.micro_unit_id,
    layer: spec.layer,
  };
}

// ショートハンド: ワープ先
const YAKUBUN1: [Layer, string] = [1, 'mu_yakubun'];
const TSUUBUN1: [Layer, string] = [1, 'mu_tsuubun'];
const BUNSU_ADD1: [Layer, string] = [1, 'mu_bunsu_add'];
const BUNSU_ADD2: [Layer, string] = [2, 'mu_bunsu_add'];
const SHIKUMI1: [Layer, string] = [1, 'mu_shosu_shikumi'];
const SHOSU_MUL1: [Layer, string] = [1, 'mu_shosu_mul'];

export const questions: Question[] = [
  // ===== 約分 (mu_yakubun) =====
  make({
    micro_unit_id: 'mu_yakubun', layer: 1,
    question: '6/8 を約分すると？',
    hint: '分母と分子を同じ数（2）でわってみよう。',
    explanation: '6 と 8 はどちらも 2 でわれるので、6÷2=3、8÷2=4。よって 6/8 = 3/4 です。',
    options: [
      ['3/4', true, YAKUBUN1],
      ['2/4', false, YAKUBUN1],
      ['6/8', false, YAKUBUN1],
      ['1/2', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_yakubun', layer: 1,
    question: '4/6 を約分すると？',
    hint: '分母と分子を 2 でわってみよう。',
    explanation: '4÷2=2、6÷2=3 なので 4/6 = 2/3 です。',
    options: [
      ['2/3', true, YAKUBUN1],
      ['1/3', false, YAKUBUN1],
      ['4/6', false, YAKUBUN1],
      ['2/6', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_yakubun', layer: 2,
    question: '12/18 を約分（これ以上約分できない形に）すると？',
    hint: '12 と 18 の最大公約数は 6 です。',
    explanation: '12÷6=2、18÷6=3 なので 12/18 = 2/3。6/9 はまだ約分できます。',
    options: [
      ['2/3', true, YAKUBUN1],
      ['6/9', false, YAKUBUN1],
      ['4/6', false, YAKUBUN1],
      ['3/4', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_yakubun', layer: 2,
    question: '15/20 を約分すると？',
    hint: '15 と 20 の最大公約数は 5 です。',
    explanation: '15÷5=3、20÷5=4 なので 15/20 = 3/4 です。',
    options: [
      ['3/4', true, YAKUBUN1],
      ['5/4', false, YAKUBUN1],
      ['3/5', false, YAKUBUN1],
      ['15/20', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_yakubun', layer: 3,
    question: '24/36 を約分すると？',
    hint: '24 と 36 の最大公約数は 12 です。',
    explanation: '24÷12=2、36÷12=3 なので 24/36 = 2/3。12/18 はまだ約分できます。',
    options: [
      ['2/3', true, YAKUBUN1],
      ['12/18', false, YAKUBUN1],
      ['4/6', false, YAKUBUN1],
      ['3/4', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_yakubun', layer: 3,
    question: '18/24 を約分すると？',
    hint: '18 と 24 の最大公約数は 6 です。',
    explanation: '18÷6=3、24÷6=4 なので 18/24 = 3/4 です。',
    options: [
      ['3/4', true, YAKUBUN1],
      ['9/12', false, YAKUBUN1],
      ['6/8', false, YAKUBUN1],
      ['2/3', false, YAKUBUN1],
    ],
  }),

  // ===== 通分 (mu_tsuubun) =====
  make({
    micro_unit_id: 'mu_tsuubun', layer: 1,
    question: '1/2 と 1/3 を通分すると、共通の分母はいくつ？',
    hint: '2 と 3 の最小公倍数を考えよう。',
    explanation: '2 と 3 の最小公倍数は 6。よって 1/2=3/6、1/3=2/6 と通分できます。',
    options: [
      ['6', true, TSUUBUN1],
      ['5', false, YAKUBUN1],
      ['2', false, YAKUBUN1],
      ['3', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_tsuubun', layer: 1,
    question: '1/4 と 1/6 を通分すると、共通の分母はいくつ？',
    hint: '4 と 6 の最小公倍数を考えよう。',
    explanation: '4 と 6 の最小公倍数は 12。1/4=3/12、1/6=2/12 です。',
    options: [
      ['12', true, TSUUBUN1],
      ['24', false, TSUUBUN1],
      ['10', false, YAKUBUN1],
      ['8', false, YAKUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_tsuubun', layer: 2,
    question: '2/3 と 3/4 を通分すると？',
    hint: '分母を 12 にそろえよう。',
    explanation: '分母を 12 にそろえると 2/3=8/12、3/4=9/12 です。',
    options: [
      ['8/12 と 9/12', true, TSUUBUN1],
      ['6/12 と 9/12', false, TSUUBUN1],
      ['2/12 と 3/12', false, TSUUBUN1],
      ['8/12 と 6/12', false, TSUUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_tsuubun', layer: 2,
    question: '1/6 と 3/8 を通分すると、共通の分母はいくつ？',
    hint: '6 と 8 の最小公倍数を考えよう。',
    explanation: '6 と 8 の最小公倍数は 24。1/6=4/24、3/8=9/24 です。',
    options: [
      ['24', true, TSUUBUN1],
      ['48', false, TSUUBUN1],
      ['14', false, YAKUBUN1],
      ['12', false, TSUUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_tsuubun', layer: 3,
    question: '5/6 と 7/9 を通分すると、最も小さい共通の分母は？',
    hint: '6 と 9 の最小公倍数を考えよう（18）。',
    explanation: '6 と 9 の最小公倍数は 18。5/6=15/18、7/9=14/18 です。54 でも通分できますが最小ではありません。',
    options: [
      ['18', true, TSUUBUN1],
      ['54', false, TSUUBUN1],
      ['15', false, YAKUBUN1],
      ['36', false, TSUUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_tsuubun', layer: 3,
    question: '3/4 と 5/6 を通分すると、最も小さい共通の分母は？',
    hint: '4 と 6 の最小公倍数を考えよう。',
    explanation: '4 と 6 の最小公倍数は 12。3/4=9/12、5/6=10/12 です。',
    options: [
      ['12', true, TSUUBUN1],
      ['24', false, TSUUBUN1],
      ['10', false, YAKUBUN1],
      ['18', false, TSUUBUN1],
    ],
  }),

  // ===== 分数のたし算 (mu_bunsu_add) =====
  make({
    micro_unit_id: 'mu_bunsu_add', layer: 1,
    question: '1/5 + 2/5 = ?',
    hint: '分母が同じときは、分子だけをたします。',
    explanation: '分母はそのまま、分子をたして 1+2=3。よって 3/5 です。',
    options: [
      ['3/5', true, BUNSU_ADD1],
      ['3/10', false, BUNSU_ADD1],
      ['2/5', false, BUNSU_ADD1],
      ['3/25', false, BUNSU_ADD1],
    ],
  }),
  make({
    micro_unit_id: 'mu_bunsu_add', layer: 1,
    question: '2/7 + 3/7 = ?',
    hint: '分母はそのまま、分子だけたそう。',
    explanation: '分子をたして 2+3=5。よって 5/7 です。',
    options: [
      ['5/7', true, BUNSU_ADD1],
      ['5/14', false, BUNSU_ADD1],
      ['6/7', false, BUNSU_ADD1],
      ['5/7 を約分', false, BUNSU_ADD1],
    ],
  }),
  make({
    micro_unit_id: 'mu_bunsu_add', layer: 2,
    question: '1/2 + 1/3 = ?',
    hint: 'まず通分（分母を 6 に）してからたそう。',
    explanation: '1/2=3/6、1/3=2/6。3/6+2/6=5/6 です。',
    options: [
      ['5/6', true, BUNSU_ADD1],
      ['2/5', false, TSUUBUN1],
      ['2/6', false, TSUUBUN1],
      ['1/6', false, TSUUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_bunsu_add', layer: 2,
    question: '1/4 + 1/6 = ?',
    hint: '分母を 12 にそろえてからたそう。',
    explanation: '1/4=3/12、1/6=2/12。3/12+2/12=5/12 です。',
    options: [
      ['5/12', true, BUNSU_ADD1],
      ['2/10', false, TSUUBUN1],
      ['2/24', false, TSUUBUN1],
      ['5/24', false, TSUUBUN1],
    ],
  }),
  make({
    micro_unit_id: 'mu_bunsu_add', layer: 3,
    question: '2/3 + 3/4 = ?（仮分数または帯分数で）',
    hint: '分母を 12 にそろえてから、分子をたそう。',
    explanation: '2/3=8/12、3/4=9/12。8/12+9/12=17/12 = 1と5/12 です。',
    options: [
      ['17/12（1と5/12）', true, BUNSU_ADD1],
      ['5/7', false, TSUUBUN1],
      ['5/12', false, BUNSU_ADD2],
      ['6/12', false, BUNSU_ADD2],
    ],
  }),
  make({
    micro_unit_id: 'mu_bunsu_add', layer: 3,
    question: '5/6 + 3/8 = ?（仮分数で）',
    hint: '分母を 24 にそろえてからたそう。',
    explanation: '5/6=20/24、3/8=9/24。20/24+9/24=29/24 です。',
    options: [
      ['29/24', true, BUNSU_ADD1],
      ['8/14', false, TSUUBUN1],
      ['29/48', false, BUNSU_ADD2],
      ['15/24', false, BUNSU_ADD2],
    ],
  }),

  // ===== 小数のしくみ (mu_shosu_shikumi) =====
  make({
    micro_unit_id: 'mu_shosu_shikumi', layer: 1,
    question: '0.1 が 7 こ集まるといくつ？',
    hint: '0.1 が 10 こで 1 になります。',
    explanation: '0.1 が 7 こで 0.7 です。',
    options: [
      ['0.7', true, SHIKUMI1],
      ['7', false, SHIKUMI1],
      ['0.07', false, SHIKUMI1],
      ['1.7', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_shikumi', layer: 1,
    question: '0.01 が 5 こ集まるといくつ？',
    hint: '0.01 が 100 こで 1 になります。',
    explanation: '0.01 が 5 こで 0.05 です。',
    options: [
      ['0.05', true, SHIKUMI1],
      ['0.5', false, SHIKUMI1],
      ['5', false, SHIKUMI1],
      ['0.005', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_shikumi', layer: 2,
    question: '2.5 は 0.1 を何こ集めた数？',
    hint: '1 は 0.1 が 10 こ分です。',
    explanation: '2 は 0.1 が 20 こ、0.5 は 0.1 が 5 こなので、合わせて 25 こです。',
    options: [
      ['25 こ', true, SHIKUMI1],
      ['250 こ', false, SHIKUMI1],
      ['2.5 こ', false, SHIKUMI1],
      ['7 こ', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_shikumi', layer: 2,
    question: '0.1 を 10 倍するといくつ？',
    hint: '10 倍すると位が 1 つ上がります。',
    explanation: '0.1 を 10 倍すると 1 です。',
    options: [
      ['1', true, SHIKUMI1],
      ['0.01', false, SHIKUMI1],
      ['10', false, SHIKUMI1],
      ['0.1', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_shikumi', layer: 3,
    question: '3.46 の小数第2位の数字はどれ？',
    hint: '小数第1位、第2位…と右へ数えよう。',
    explanation: '小数第1位は 4、小数第2位は 6 です。',
    options: [
      ['6', true, SHIKUMI1],
      ['4', false, SHIKUMI1],
      ['3', false, SHIKUMI1],
      ['46', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_shikumi', layer: 3,
    question: '0.1 が 23 こと 0.01 が 4 こを合わせるといくつ？',
    hint: '0.1 が 23 こ = 2.3、それに 0.04 をたそう。',
    explanation: '0.1×23=2.3、0.01×4=0.04。合わせて 2.34 です。',
    options: [
      ['2.34', true, SHIKUMI1],
      ['2.7', false, SHIKUMI1],
      ['23.4', false, SHIKUMI1],
      ['0.234', false, SHIKUMI1],
    ],
  }),

  // ===== 小数 × 整数 (mu_shosu_mul) =====
  make({
    micro_unit_id: 'mu_shosu_mul', layer: 1,
    question: '0.2 × 3 = ?',
    hint: '0.2 を 3 回たすのと同じです。',
    explanation: '0.2+0.2+0.2=0.6 です。',
    options: [
      ['0.6', true, SHOSU_MUL1],
      ['0.6 ではない 6', false, SHIKUMI1],
      ['0.23', false, SHIKUMI1],
      ['2.3', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_mul', layer: 1,
    question: '0.4 × 2 = ?',
    hint: '0.4 を 2 回たそう。',
    explanation: '0.4+0.4=0.8 です。',
    options: [
      ['0.8', true, SHOSU_MUL1],
      ['8', false, SHIKUMI1],
      ['0.42', false, SHIKUMI1],
      ['0.08', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_mul', layer: 2,
    question: '0.25 × 4 = ?',
    hint: '0.25 が 4 こ分。0.25 は 1/4 と同じ大きさです。',
    explanation: '0.25×4=1 です（0.25 は 1/4 だから 4 こで 1）。',
    options: [
      ['1', true, SHOSU_MUL1],
      ['0.1', false, SHOSU_MUL1],
      ['1.0 ではなく 0.29', false, SHIKUMI1],
      ['10', false, SHOSU_MUL1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_mul', layer: 2,
    question: '1.5 × 3 = ?',
    hint: '1.5 を 3 回たそう。',
    explanation: '1.5+1.5+1.5=4.5 です。',
    options: [
      ['4.5', true, SHOSU_MUL1],
      ['3.5', false, SHOSU_MUL1],
      ['45', false, SHIKUMI1],
      ['1.53', false, SHIKUMI1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_mul', layer: 3,
    question: '0.125 × 8 = ?',
    hint: '0.125 は 1/8 と同じ大きさです。',
    explanation: '0.125×8=1 です（0.125 は 1/8 だから 8 こで 1）。',
    options: [
      ['1', true, SHOSU_MUL1],
      ['0.1', false, SHOSU_MUL1],
      ['8.125', false, SHIKUMI1],
      ['0.8', false, SHOSU_MUL1],
    ],
  }),
  make({
    micro_unit_id: 'mu_shosu_mul', layer: 3,
    question: '2.4 × 5 = ?',
    hint: '24 × 5 = 120 をもとに、小数点の位置を考えよう。',
    explanation: '24×5=120。0.1 の位がそろうように 12.0、つまり 12 です。',
    options: [
      ['12', true, SHOSU_MUL1],
      ['10.20', false, SHOSU_MUL1],
      ['1.2', false, SHIKUMI1],
      ['120', false, SHIKUMI1],
    ],
  }),
];

// ---- 参照ヘルパー -----------------------------------------------------

/** (micro_unit_id, layer) に一致する問題一覧 */
export function questionsAt(micro_unit_id: string, layer: Layer): Question[] {
  return questions.filter(
    (q) => q.micro_unit_id === micro_unit_id && q.layer === layer,
  );
}

export function getQuestion(id: number): Question | undefined {
  return questions.find((q) => q.id === id);
}
