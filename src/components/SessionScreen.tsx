import type { SessionView } from '../hooks/useSession';
import { QuestionView } from './QuestionView';
import { ExplanationView } from './ExplanationView';
import { SessionEnd } from './SessionEnd';
import { TransitionBanner } from './TransitionBanner';

// セッションの現在フェーズに応じて、問題 / 解説 / 終了を描画する。
// 通常学習・復習学習の両ページで共通利用する。

export function SessionScreen({ session }: { session: SessionView }) {
  if (session.phase === 'ended') {
    return <SessionEnd session={session} />;
  }

  return (
    <>
      <TransitionBanner events={session.lastEvents} />
      {session.phase === 'explanation' ? (
        <ExplanationView session={session} />
      ) : (
        <QuestionView session={session} />
      )}
      <div className="spacer" />
      <button
        className="btn btn-ghost btn-block"
        onClick={session.endSession}
        style={{ fontSize: 13 }}
      >
        学習を終える
      </button>
    </>
  );
}
