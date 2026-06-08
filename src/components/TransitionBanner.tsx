import type { TransitionEvent } from '../engine/warpEngine';
import { getMicroUnit } from '../data/units';

// 直近の状態遷移（ワープ / 復帰 / 前進 / 単元完了）をバナーで知らせる。

function microName(id: string): string {
  return getMicroUnit(id)?.name ?? id;
}

export function TransitionBanner({ events }: { events: TransitionEvent[] }) {
  // 最も注目すべきイベントを1つ選ぶ
  const warp = events.find((e) => e.type === 'warp');
  const ret = events.find((e) => e.type === 'return');
  const completed = events.find((e) => e.type === 'microUnitCompleted');
  const finished = events.find((e) => e.type === 'finished');
  const advance = events.find((e) => e.type === 'advance');

  if (finished) {
    return <div className="banner banner-advance">🎉 全単元クリア！ コース完了です。</div>;
  }
  if (warp && warp.type === 'warp') {
    return (
      <div className="banner banner-warp">
        🌀 WARP! 「{microName(warp.to.micro_unit_id)}（レイヤー{warp.to.layer}）」へワープしました。基礎から立て直そう。
      </div>
    );
  }
  if (ret && ret.type === 'return') {
    return (
      <div className="banner banner-return">
        ✨ 復帰！ 「{microName(ret.to.micro_unit_id)}（レイヤー{ret.to.layer}）」に戻ってきました。
      </div>
    );
  }
  if (completed && completed.type === 'microUnitCompleted') {
    return (
      <div className="banner banner-advance">
        ✅ 「{microName(completed.microUnitId)}」をクリア！
        {completed.masteredAfterWarp ? ' ワープから戻って克服しました。' : ''}
      </div>
    );
  }
  if (advance && advance.type === 'advance') {
    return (
      <div className="banner banner-advance">
        ⏫ 前進！ 「{microName(advance.to.micro_unit_id)}（レイヤー{advance.to.layer}）」へ。
      </div>
    );
  }
  return null;
}
