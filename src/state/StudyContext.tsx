import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import type { ReactNode } from 'react';
import type {
  AnswerLog,
  AppData,
  ProgressState,
  SessionRecord,
  Survey,
} from '../types';
import { initialProgress } from '../engine/warpEngine';
import { dateKey } from './stats';
import {
  clearAppData,
  defaultAppData,
  loadAppData,
  saveAppData,
} from './storage';

// =====================================================================
// アプリ全体の永続データを管理する Context。
// 学習セッション中の一時状態は useSession 側で持ち、確定した結果のみ
// ここに反映する。
// =====================================================================

type Action =
  | { type: 'setSurvey'; survey: Survey }
  | { type: 'setOnboarded'; value: boolean }
  | { type: 'setNormalProgress'; progress: ProgressState }
  | { type: 'recordAnswer'; log: AnswerLog }
  | { type: 'recordSession'; session: SessionRecord }
  | { type: 'addStudyTime'; ms: number; date: string }
  | { type: 'reset' };

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'setSurvey':
      return { ...state, survey: action.survey };
    case 'setOnboarded':
      return { ...state, onboarded: action.value };
    case 'setNormalProgress':
      return { ...state, normalProgress: action.progress };
    case 'recordAnswer':
      return {
        ...state,
        record: {
          ...state.record,
          answerLogs: [...state.record.answerLogs, action.log],
        },
      };
    case 'recordSession':
      return {
        ...state,
        record: {
          ...state.record,
          sessions: [...state.record.sessions, action.session],
        },
      };
    case 'addStudyTime': {
      const dates = state.record.studyDates.includes(action.date)
        ? state.record.studyDates
        : [...state.record.studyDates, action.date];
      return {
        ...state,
        record: {
          ...state.record,
          totalStudyMs: state.record.totalStudyMs + action.ms,
          studyDates: dates,
        },
      };
    }
    case 'reset':
      return defaultAppData();
    default:
      return state;
  }
}

interface StudyContextValue {
  data: AppData;
  setSurvey: (survey: Survey) => void;
  setOnboarded: (value: boolean) => void;
  setNormalProgress: (progress: ProgressState) => void;
  recordAnswer: (log: AnswerLog) => void;
  recordSession: (session: SessionRecord) => void;
  addStudyTime: (ms: number) => void;
  /** 当日のセッション数（1日2回制限の判定に使用） */
  sessionsToday: number;
  resetAll: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(
    reducer,
    undefined,
    () => loadAppData(),
  );

  // データ変更のたびに永続化
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const setSurvey = useCallback((survey: Survey) => {
    dispatch({ type: 'setSurvey', survey });
    // アンケートの「今学習している単元」を学習開始位置に反映
    dispatch({
      type: 'setNormalProgress',
      progress: initialProgress(undefined),
    });
  }, []);

  const setOnboarded = useCallback(
    (value: boolean) => dispatch({ type: 'setOnboarded', value }),
    [],
  );
  const setNormalProgress = useCallback(
    (progress: ProgressState) => dispatch({ type: 'setNormalProgress', progress }),
    [],
  );
  const recordAnswer = useCallback(
    (log: AnswerLog) => dispatch({ type: 'recordAnswer', log }),
    [],
  );
  const recordSession = useCallback(
    (session: SessionRecord) => dispatch({ type: 'recordSession', session }),
    [],
  );
  const addStudyTime = useCallback(
    (ms: number) => dispatch({ type: 'addStudyTime', ms, date: dateKey() }),
    [],
  );
  const resetAll = useCallback(() => {
    clearAppData();
    dispatch({ type: 'reset' });
  }, []);

  const sessionsToday = useMemo(() => {
    const today = dateKey();
    return data.record.sessions.filter(
      (s) => dateKey(new Date(s.startedAt)) === today,
    ).length;
  }, [data.record.sessions]);

  const value = useMemo<StudyContextValue>(
    () => ({
      data,
      setSurvey,
      setOnboarded,
      setNormalProgress,
      recordAnswer,
      recordSession,
      addStudyTime,
      sessionsToday,
      resetAll,
    }),
    [
      data,
      setSurvey,
      setOnboarded,
      setNormalProgress,
      recordAnswer,
      recordSession,
      addStudyTime,
      sessionsToday,
      resetAll,
    ],
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
