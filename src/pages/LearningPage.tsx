import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { SessionScreen } from '../components/SessionScreen';
import { useSession } from '../hooks/useSession';
import { useStudy } from '../state/StudyContext';

// 通常学習（要件 f-6 / p-8, p-9）。
// data.normalProgress を起点に学習し、結果を都度永続化する。

export function LearningPage() {
  const navigate = useNavigate();
  const { data, setNormalProgress } = useStudy();

  const finished = data.normalProgress.finished;

  const session = useSession({
    mode: 'normal',
    initialProgress: data.normalProgress,
    onCommitProgress: setNormalProgress,
  });

  if (finished) {
    return (
      <Layout>
        <div className="panel session-end">
          <div className="big">🎉</div>
          <h2>全単元クリア済み！</h2>
          <p>通常学習はすべて完了しています。復習で力をキープしましょう。</p>
          <button className="btn btn-primary btn-block" onClick={() => navigate('/review')}>
            復習へ
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SessionScreen session={session} />
    </Layout>
  );
}
