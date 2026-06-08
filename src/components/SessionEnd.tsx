import { useNavigate } from 'react-router-dom';
import type { SessionView } from '../hooks/useSession';

// セッション終了画面。10分経過・コース完了・手動終了で表示。
// 要件「セッション終了後、延長可能」に対応して延長ボタンを用意。

export function SessionEnd({ session }: { session: SessionView }) {
  const navigate = useNavigate();
  const finished = session.progress.finished;

  return (
    <div className="panel session-end">
      <div className="big">{finished ? '🎉' : '🛰️'}</div>
      <h2>{finished ? 'コース完了！' : 'セッション終了'}</h2>
      <p>
        {finished
          ? 'すべての単元をクリアしました。よくがんばりました！'
          : `今回は ${session.answeredCount} 問に挑戦しました。おつかれさま！`}
      </p>

      <div className="stack">
        {!finished && (
          <button className="btn btn-primary btn-block" onClick={session.extendSession}>
            ＋ もう10分、延長する
          </button>
        )}
        <div className="row">
          <button className="btn" onClick={() => navigate('/mypage')}>
            学習記録を見る
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/home')}>
            ホームへ戻る
          </button>
        </div>
      </div>
    </div>
  );
}
