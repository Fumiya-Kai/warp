import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { SessionScreen } from '../components/SessionScreen';
import { useSession } from '../hooks/useSession';
import { initialProgress } from '../engine/warpEngine';
import { getUnit, microUnitsOfUnit } from '../data/units';

// 復習学習（要件 f-7）。
// 選択した単元の先頭マイクロ単元から、通常学習と同じアルゴリズムで進む。
// 進行は永続化せず（復習はその場限り）、解答ログのみ記録する。

export function ReviewLearningPage() {
  const { unitId } = useParams();
  const navigate = useNavigate();

  const unit = unitId ? getUnit(unitId) : undefined;
  const firstMicro = unitId ? microUnitsOfUnit(unitId)[0] : undefined;

  const startProgress = useMemo(
    () => initialProgress(firstMicro?.id),
    [firstMicro?.id],
  );

  const session = useSession({
    mode: 'review',
    initialProgress: startProgress,
    reviewUnitId: unitId,
  });

  if (!unit || !firstMicro) {
    return (
      <Layout>
        <div className="panel center">
          <p>単元が見つかりませんでした。</p>
          <button className="btn btn-primary" onClick={() => navigate('/review')}>
            単元一覧へ戻る
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="banner banner-return">🛰️ 復習モード: {unit.name}</div>
      <SessionScreen session={session} />
    </Layout>
  );
}
