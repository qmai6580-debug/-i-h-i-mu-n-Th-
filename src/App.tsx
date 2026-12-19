import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArenaScreen } from './components/ArenaScreen';
import { ConfirmModal } from './components/ConfirmModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ResultsScreen } from './components/ResultsScreen';
import { SetupScreen } from './components/SetupScreen';
import { SAMPLE_QUESTIONS } from './data/sampleQuestions';
import {
  AnswerRecord,
  GameConfig,
  OptionKey,
  Question,
  RoundPhase,
  ScreenType,
  Team,
} from './types/game';
import {
  computePenaltyStateForQuestion,
  computeStandings,
  createAnswerRecord,
  scoreQuestionRecords,
} from './utils/scoring';
import { soundFX } from './utils/sound';
import { loadPersistedData, savePersistedData } from './utils/storage';

export default function App() {
  const initialData = useMemo(() => loadPersistedData(), []);

  const [teams, setTeams] = useState<Team[]>(initialData.teams);
  const [questions, setQuestions] = useState<Question[]>(initialData.questions);
  const [config, setConfig] = useState<GameConfig>(initialData.config);

  const [screen, setScreen] = useState<ScreenType>('SETUP');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>('ACTIVE');
  const [remainingMs, setRemainingMs] = useState(initialData.config.timePerQuestion * 1000);
  const [autoAdvanceRemainingSec, setAutoAdvanceRemainingSec] = useState<number | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Immutable committed answer history across completed rounds (single source of truth for scores!)
  const [committedHistory, setCommittedHistory] = useState<AnswerRecord[]>([]);
  // Active question's live un-scored submissions (locked in order)
  const [currentRoundRecords, setCurrentRoundRecords] = useState<AnswerRecord[]>([]);
  // Scored records for the currently revealed question
  const [revealedRecords, setRevealedRecords] = useState<AnswerRecord[]>([]);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    danger: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Xác nhận',
    danger: false,
    onConfirm: () => {},
  });

  // --- Synchronous Refs for Monotonic Timing & Strict Concurrency Guards ---
  const phaseRef = useRef<RoundPhase>('ACTIVE');
  const screenRef = useRef<ScreenType>('SETUP');
  const questionIndexRef = useRef<number>(0);
  const roundRecordsRef = useRef<AnswerRecord[]>([]);
  const committedQuestionIdsRef = useRef<Set<string>>(new Set());

  const questionStartMonoRef = useRef<number>(0);
  const pauseStartedMonoRef = useRef<number | null>(null);
  const pausedAccumulatedMsRef = useRef<number>(0);
  const lastTickSecondRef = useRef<number>(-1);
  const revealEndMonoRef = useRef<number | null>(null);

  // Keep refs synced with latest state values needed inside timers/handlers
  phaseRef.current = phase;
  screenRef.current = screen;
  questionIndexRef.current = questionIndex;

  // Persist teams, questions, and config to localStorage automatically
  useEffect(() => {
    savePersistedData({ teams, questions, config });
  }, [teams, questions, config]);

  const currentQuestion = questions[questionIndex] ?? questions[0];

  // Standings are ALWAYS derived purely from committedHistory (never drifting counters)
  const standings = useMemo(
    () => computeStandings(teams, committedHistory),
    [teams, committedHistory]
  );

  // Per-team consecutive wrong streak & 1-question skip penalty derived purely from committedHistory
  const penaltyState = useMemo(
    () => computePenaltyStateForQuestion(teams, questions, committedHistory, questionIndex),
    [teams, questions, committedHistory, questionIndex]
  );
  const penaltyStateRef = useRef(penaltyState);
  penaltyStateRef.current = penaltyState;

  // Helper: compute monotonic elapsed milliseconds inside the current question (excluding paused time)
  const getElapsedMonotonicMs = useCallback((): number => {
    const now = performance.now();
    const ongoingPause = pauseStartedMonoRef.current !== null ? now - pauseStartedMonoRef.current : 0;
    return Math.max(0, now - questionStartMonoRef.current - pausedAccumulatedMsRef.current - ongoingPause);
  }, []);

  // Commit & reveal a round EXACTLY ONCE
  const finalizeCurrentRound = useCallback(() => {
    if (phaseRef.current === 'REVEAL') return;
    const q = questions[questionIndexRef.current];
    if (!q) return;

    // Guard against double-commit of the same question
    if (committedQuestionIdsRef.current.has(q.id)) {
      phaseRef.current = 'REVEAL';
      setPhase('REVEAL');
      return;
    }

    phaseRef.current = 'REVEAL';
    setPhase('REVEAL');

    const scored = scoreQuestionRecords(roundRecordsRef.current, q, config);
    committedQuestionIdsRef.current.add(q.id);

    setRevealedRecords(scored);
    setCommittedHistory((prev) => [...prev, ...scored]);

    // Audio & celebratory feedback
    const anyCorrect = scored.some((r) => r.isCorrect);
    if (anyCorrect) {
      soundFX.correct(config.soundEnabled);
      setConfettiTrigger(false);
      window.setTimeout(() => setConfettiTrigger(true), 20);
    } else if (scored.length > 0) {
      soundFX.wrong(config.soundEnabled);
    } else {
      soundFX.roundComplete(config.soundEnabled);
    }

    // Schedule pause-safe auto-advance
    const delayMs = Math.max(1200, config.autoAdvanceSeconds * 1000);
    revealEndMonoRef.current = performance.now() + delayMs;
    setAutoAdvanceRemainingSec(delayMs / 1000);
  }, [questions, config]);

  // Begin a specific question cleanly
  const startQuestionAt = useCallback(
    (index: number) => {
      const q = questions[index];
      if (!q) {
        setScreen('RESULTS');
        screenRef.current = 'RESULTS';
        soundFX.victory(config.soundEnabled);
        return;
      }

      questionIndexRef.current = index;
      setQuestionIndex(index);
      roundRecordsRef.current = [];
      setCurrentRoundRecords([]);
      setRevealedRecords([]);
      setConfettiTrigger(false);
      setAutoAdvanceRemainingSec(null);
      revealEndMonoRef.current = null;

      questionStartMonoRef.current = performance.now();
      pausedAccumulatedMsRef.current = 0;
      pauseStartedMonoRef.current = null;
      lastTickSecondRef.current = config.timePerQuestion;

      setRemainingMs(config.timePerQuestion * 1000);
      phaseRef.current = 'ACTIVE';
      setPhase('ACTIVE');
    },
    [questions, config.timePerQuestion, config.soundEnabled]
  );

  // Move to next question or Results screen
  const handleNextQuestion = useCallback(() => {
    // If teacher manually skips during ACTIVE or PAUSED, commit any answers collected so far cleanly
    if (phaseRef.current !== 'REVEAL') {
      const q = questions[questionIndexRef.current];
      if (q && !committedQuestionIdsRef.current.has(q.id)) {
        const scored = scoreQuestionRecords(roundRecordsRef.current, q, config);
        committedQuestionIdsRef.current.add(q.id);
        setCommittedHistory((prev) => [...prev, ...scored]);
      }
    }

    const nextIdx = questionIndexRef.current + 1;
    if (nextIdx >= questions.length) {
      revealEndMonoRef.current = null;
      setAutoAdvanceRemainingSec(null);
      setScreen('RESULTS');
      screenRef.current = 'RESULTS';
      soundFX.victory(config.soundEnabled);
    } else {
      startQuestionAt(nextIdx);
    }
  }, [questions, config, startQuestionAt]);

  // Start fresh game session (keeps teams, animals, questions, rules, secret reward)
  const handleStartFreshGame = useCallback(() => {
    if (questions.length === 0) return;
    committedQuestionIdsRef.current = new Set();
    setCommittedHistory([]);
    roundRecordsRef.current = [];
    setCurrentRoundRecords([]);
    setRevealedRecords([]);
    setHistoryOpen(false);
    setScreen('PLAYING');
    screenRef.current = 'PLAYING';
    soundFX.startGame(config.soundEnabled);
    startQuestionAt(0);
  }, [questions.length, config.soundEnabled, startQuestionAt]);

  // Synchronous answer submission handler with strict anti-race protections
  const handleSelectAnswer = useCallback(
    (teamId: string, option: OptionKey) => {
      // 1. Must be actively playing this question
      if (screenRef.current !== 'PLAYING' || phaseRef.current !== 'ACTIVE') return;

      const q = questions[questionIndexRef.current];
      if (!q) return;

      // 2. Enforce 1-question skip penalty if team answered 2 consecutive questions wrong
      if (penaltyStateRef.current.suspendedTeamIds.has(teamId)) return;

      // 3. Enforce strict question quota BEFORE recording (3 fastest in SPEED mode, eligible teams in TEAM mode)
      const eligibleCount = teams.filter(
        (t) => !penaltyStateRef.current.suspendedTeamIds.has(t.id)
      ).length;
      const maxAllowed =
        config.mode === 'SPEED' ? Math.min(3, Math.max(0, eligibleCount)) : eligibleCount;
      if (roundRecordsRef.current.length >= maxAllowed) return;

      // 4. Enforce single answer per team & block double-taps synchronously
      if (roundRecordsRef.current.some((r) => r.teamId === teamId)) return;

      // 5. Measure monotonic elapsed time immediately
      const elapsedMs = getElapsedMonotonicMs();
      const totalAllowedMs = config.timePerQuestion * 1000;
      if (elapsedMs > totalAllowedMs) {
        finalizeCurrentRound();
        return;
      }

      const orderInQuestion = roundRecordsRef.current.length + 1;
      const newRecord = createAnswerRecord({
        question: q,
        questionIndex: questionIndexRef.current,
        teamId,
        selectedOption: option,
        responseTimeMs: elapsedMs,
        orderInQuestion,
      });

      // Push synchronously so simultaneous clicks in the same JS event queue stay strictly serialized
      roundRecordsRef.current = [...roundRecordsRef.current, newRecord];
      setCurrentRoundRecords(roundRecordsRef.current);
      soundFX.lockIn(config.soundEnabled);

      // 6. If quota reached (3/3 in Speed Mode, all eligible teams in Team Mode), immediately lock & reveal!
      if (roundRecordsRef.current.length >= maxAllowed) {
        finalizeCurrentRound();
      }
    },
    [questions, teams.length, config.mode, config.timePerQuestion, config.soundEnabled, getElapsedMonotonicMs, finalizeCurrentRound]
  );

  // Toggle Pause / Resume cleanly (freezing monotonic clock & locking answers)
  const handleTogglePause = useCallback(() => {
    if (screenRef.current !== 'PLAYING') return;
    if (phaseRef.current === 'ACTIVE') {
      pauseStartedMonoRef.current = performance.now();
      phaseRef.current = 'PAUSED';
      setPhase('PAUSED');
    } else if (phaseRef.current === 'PAUSED') {
      if (pauseStartedMonoRef.current !== null) {
        pausedAccumulatedMsRef.current += performance.now() - pauseStartedMonoRef.current;
        pauseStartedMonoRef.current = null;
      }
      phaseRef.current = 'ACTIVE';
      setPhase('ACTIVE');
    }
  }, []);

  // Main monotonic timer loop (requestAnimationFrame-friendly 60ms interval)
  useEffect(() => {
    if (screen !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      if (phaseRef.current === 'ACTIVE') {
        const elapsed = getElapsedMonotonicMs();
        const rem = Math.max(0, config.timePerQuestion * 1000 - elapsed);
        setRemainingMs(rem);

        const sec = Math.ceil(rem / 1000);
        if (sec !== lastTickSecondRef.current) {
          lastTickSecondRef.current = sec;
          if (sec > 0 && sec <= 5) {
            soundFX.tick(config.soundEnabled);
          }
        }

        if (rem <= 0) {
          finalizeCurrentRound();
        }
      } else if (phaseRef.current === 'REVEAL' && revealEndMonoRef.current !== null) {
        const remAdvance = revealEndMonoRef.current - performance.now();
        if (remAdvance <= 0) {
          revealEndMonoRef.current = null;
          setAutoAdvanceRemainingSec(null);
          handleNextQuestion();
        } else {
          setAutoAdvanceRemainingSec(remAdvance / 1000);
        }
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, [screen, config.timePerQuestion, config.soundEnabled, getElapsedMonotonicMs, finalizeCurrentRound, handleNextQuestion]);

  // Confirmation dialogs for destructive actions
  const requestReplay = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Chơi lại từ câu 1?',
      message:
        'Điểm số, thời gian và lịch sử trả lời của lượt chơi hiện tại sẽ được đặt lại. Danh sách nhóm, con vật đại diện, bộ câu hỏi và phần thưởng sẽ được giữ nguyên.',
      confirmLabel: 'Chơi lại',
      danger: false,
      onConfirm: () => {
        setConfirmState((s) => ({ ...s, open: false }));
        handleStartFreshGame();
      },
    });
  }, [handleStartFreshGame]);

  const requestBackToSetup = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Quay lại màn hình thiết lập?',
      message:
        'Tiến trình của lượt chơi hiện tại sẽ dừng lại để bạn chỉnh sửa nhóm, câu hỏi hoặc luật chơi.',
      confirmLabel: 'Quay lại',
      danger: true,
      onConfirm: () => {
        setConfirmState((s) => ({ ...s, open: false }));
        revealEndMonoRef.current = null;
        setAutoAdvanceRemainingSec(null);
        setScreen('SETUP');
        screenRef.current = 'SETUP';
      },
    });
  }, []);

  return (
    <>
      {screen === 'SETUP' && (
        <SetupScreen
          teams={teams}
          questions={questions}
          config={config}
          onUpdateTeams={setTeams}
          onUpdateQuestions={setQuestions}
          onUpdateConfig={setConfig}
          onResetSampleQuestions={() => setQuestions(SAMPLE_QUESTIONS)}
          onStartGame={handleStartFreshGame}
        />
      )}

      {screen === 'PLAYING' && currentQuestion && (
        <ArenaScreen
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={questions.length}
          teams={teams}
          config={config}
          phase={phase}
          remainingMs={remainingMs}
          currentRoundRecords={currentRoundRecords}
          revealedRecords={revealedRecords}
          standings={standings}
          suspendedTeamIds={penaltyState.suspendedTeamIds}
          wrongStreakByTeam={penaltyState.wrongStreakByTeam}
          autoAdvanceRemainingSec={autoAdvanceRemainingSec}
          confettiTrigger={confettiTrigger}
          onSelectAnswer={handleSelectAnswer}
          onTogglePause={handleTogglePause}
          onNextQuestion={handleNextQuestion}
          onOpenHistory={() => setHistoryOpen(true)}
          onToggleSound={() => setConfig((c) => ({ ...c, soundEnabled: !c.soundEnabled }))}
          onRequestReplay={requestReplay}
          onRequestBackToSetup={requestBackToSetup}
        />
      )}

      {screen === 'RESULTS' && (
        <ResultsScreen
          standings={standings}
          config={config}
          questions={questions}
          totalAnswers={committedHistory.length}
          onUpdateSecretReward={(reward) => setConfig((c) => ({ ...c, secretReward: reward }))}
          onOpenHistory={() => setHistoryOpen(true)}
          onReplay={requestReplay}
          onBackToSetup={() => {
            setScreen('SETUP');
            screenRef.current = 'SETUP';
          }}
        />
      )}

      <HistoryDrawer
        open={historyOpen}
        questions={questions}
        teams={teams}
        records={committedHistory}
        onClose={() => setHistoryOpen(false)}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        cancelLabel="Hủy"
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </>
  );
}
