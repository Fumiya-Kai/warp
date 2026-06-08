import { Layout } from '../components/Layout';
import { ProgressBar } from '../components/ProgressBar';
import { useStudy } from '../state/StudyContext';
import { buildMyPageSummary } from '../state/stats';

// マイページ（要件 f-学習記録 / p-10）。
// 連続学習日数・合計学習時間/日数・正解率・現在の単元と習熟度・
// 「できるようになった単元」を表示する。

export function MyPage() {
  const { data, resetAll } = useStudy();
  const s = buildMyPageSummary(data);

  return (
    <Layout>
      <div className="cockpit-greeting">
        <h1>学習レポート</h1>
        <p>あなたの航跡をふりかえろう。</p>
      </div>

      <div className="panel">
        <p className="panel-title">サマリー</p>
        <div className="stat-grid">
          <div className="stat">
            <div className="value">{s.streak}<span style={{ fontSize: 14 }}>日</span></div>
            <div className="label">連続学習日数</div>
          </div>
          <div className="stat">
            <div className="value purple">{s.totalStudyDays}<span style={{ fontSize: 14 }}>日</span></div>
            <div className="label">合計学習日数</div>
          </div>
          <div className="stat">
            <div className="value amber">{s.totalStudyText}</div>
            <div className="label">合計学習時間</div>
          </div>
          <div className="stat">
            <div className="value green">{Math.round(s.maruRate * 100)}<span style={{ fontSize: 14 }}>%</span></div>
            <div className="label">正解率（○の割合）</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <p className="panel-title">いま学習中</p>
        {s.finished ? (
          <div style={{ fontWeight: 700 }}>🎉 全単元クリア！</div>
        ) : (
          <>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>
              {s.currentUnitName ?? '—'}
            </div>
            <div className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
              マイクロ単元: {s.currentMicroUnitName ?? '—'}
            </div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              この単元の習熟度
            </div>
            <ProgressBar value={s.currentUnitMastery} />
          </>
        )}
      </div>

      <div className="panel">
        <p className="panel-title">できるようになった単元</p>
        <p className="muted" style={{ fontSize: 12, marginTop: -4, marginBottom: 12 }}>
          WARP（つまずき）したけれど、戻ってきて克服したマイクロ単元
        </p>
        {s.masteredAfterWarp.length === 0 ? (
          <p className="muted">まだありません。学習を続けると、ここに表示されます。</p>
        ) : (
          <ul className="list">
            {s.masteredAfterWarp.map((m) => (
              <li key={m.id} className="list-item">
                <div>
                  <div className="name">{m.name}</div>
                  <div className="sub">{m.unitName}</div>
                </div>
                <span className="badge badge-done">克服 ✨</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel center">
        <p className="muted" style={{ fontSize: 12 }}>
          解答ログ: {data.record.answerLogs.length} 件 / セッション: {data.record.sessions.length} 回
        </p>
        <button
          className="btn btn-ghost"
          style={{ fontSize: 13, marginTop: 8 }}
          onClick={() => {
            if (confirm('学習データをすべて消去します。よろしいですか？')) resetAll();
          }}
        >
          学習データをリセット
        </button>
      </div>
    </Layout>
  );
}
