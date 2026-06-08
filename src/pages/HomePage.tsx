import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useStudy } from '../state/StudyContext';
import { getMicroUnit, getUnit } from '../data/units';
import { streakDays } from '../state/stats';

// ホーム画面（要件 p-7）。宇宙船のコックピットをイメージし、
// 通常学習 / 復習 / 学習状況確認 へ遷移する。

export function HomePage() {
  const navigate = useNavigate();
  const { data, sessionsToday } = useStudy();

  const micro = getMicroUnit(data.normalProgress.mainPosition.micro_unit_id);
  const unit = micro ? getUnit(micro.unit_id) : undefined;
  const streak = streakDays(data.record.studyDates);

  return (
    <Layout>
      <div className="cockpit-greeting">
        <h1>ミッション・コントロール</h1>
        <p>
          {streak > 0 ? `🔥 ${streak}日連続学習中！ ` : ''}
          今日のセッション: {sessionsToday} / 2
        </p>
      </div>

      <div className="panel" style={{ marginBottom: 14 }}>
        <p className="panel-title">現在地</p>
        {data.normalProgress.finished ? (
          <div style={{ fontWeight: 700 }}>🎉 全単元クリア済み！ 復習で力をキープしよう。</div>
        ) : (
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>
              {unit?.name} / {micro?.name}
            </div>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
              レイヤー{data.normalProgress.mainPosition.layer}
              {data.normalProgress.warpStack.length > 0 ? '（WARP中）' : ''}
            </div>
          </div>
        )}
      </div>

      <div className="cockpit-grid">
        <button className="cockpit-card" onClick={() => navigate('/learn')}>
          <span className="icon">🚀</span>
          <span>
            <span className="label">通常学習</span>
            <span className="desc">アルゴリズムが導く、いまのあなたに最適な問題</span>
          </span>
        </button>

        <button className="cockpit-card" onClick={() => navigate('/review')}>
          <span className="icon">🛰️</span>
          <span>
            <span className="label">復習</span>
            <span className="desc">単元を選んでもう一度ワープ学習</span>
          </span>
        </button>

        <button className="cockpit-card" onClick={() => navigate('/mypage')}>
          <span className="icon">📊</span>
          <span>
            <span className="label">学習状況の確認</span>
            <span className="desc">記録・連続日数・習熟度をチェック</span>
          </span>
        </button>
      </div>

      {sessionsToday >= 2 && (
        <p className="muted center" style={{ marginTop: 16, fontSize: 12 }}>
          本日の目安（2セッション）に到達しています。延長して続けることもできます。
        </p>
      )}
    </Layout>
  );
}
