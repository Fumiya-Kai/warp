import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { units } from '../data/units';
import { useStudy } from '../state/StudyContext';
import { unitMastery } from '../state/stats';
import { ProgressBar } from '../components/ProgressBar';

// 単元一覧画面（要件 f-7 / p-11）。
// 復習したい単元を選ぶと、その単元の先頭マイクロ単元から復習セッションを開始する。

export function ReviewUnitsPage() {
  const navigate = useNavigate();
  const { data } = useStudy();

  return (
    <Layout>
      <div className="cockpit-greeting">
        <h1>復習ナビゲーション</h1>
        <p>復習したい単元を選ぶと、WARP学習が始まります。</p>
      </div>

      <ul className="list">
        {units.map((u) => {
          const mastery = unitMastery(u.id, data.normalProgress);
          return (
            <li key={u.id} className="panel" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <div className="name" style={{ fontWeight: 700 }}>{u.name}</div>
                  <div className="sub muted" style={{ fontSize: 12 }}>{u.grade}・{u.microUnitIds.length}マイクロ単元</div>
                </div>
                <button className="btn btn-primary" onClick={() => navigate(`/review/${u.id}`)}>
                  復習する
                </button>
              </div>
              <ProgressBar value={mastery} />
            </li>
          );
        })}
      </ul>
    </Layout>
  );
}
