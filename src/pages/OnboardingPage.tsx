import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useStudy } from '../state/StudyContext';
import { units } from '../data/units';

// アンケート画面（要件 f-1 / p-2）。
// 会員登録・決済はMVP範囲外のため、学習に必要な最小限（学年・学習中の単元）を尋ねる。

const GRADES = [
  '小学4年生', '小学5年生', '小学6年生',
  '中学1年生', '中学2年生', '中学3年生',
  '高校1年生', '高校2年生', '高校3年生',
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { setSurvey, setOnboarded } = useStudy();
  const [grade, setGrade] = useState('小学5年生');
  const [unitId, setUnitId] = useState(units[0]?.id ?? '');

  const submit = () => {
    setSurvey({ grade, currentUnitId: unitId });
    setOnboarded(true);
    navigate('/home');
  };

  return (
    <Layout showNav={false}>
      <div className="cockpit-greeting">
        <h1>ようこそ、WARP へ。</h1>
        <p>学習を、ワープしよう。まずはあなたのことを教えてね。</p>
      </div>

      <div className="panel">
        <div className="field">
          <label htmlFor="grade">学年</label>
          <select id="grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="unit">いま学習している単元</label>
          <select id="unit" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.grade} / {u.name}</option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary btn-block" onClick={submit}>
          学習をはじめる 🚀
        </button>
      </div>

      <p className="muted center" style={{ marginTop: 16, fontSize: 12 }}>
        ※ 本MVPでは会員登録・決済・SNS連携・OCR・保護者機能は対象外です。
      </p>
    </Layout>
  );
}
