import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import { TEAM_ACCENT_STYLES } from '../data/animals';
import {
  AnswerRecord,
  GameConfig,
  OptionKey,
  Question,
  RoundPhase,
  Team,
  TeamStanding,
} from '../types/game';
import { formatSecondsShort } from '../utils/scoring';
import { AnimalMascot, MascotMood } from './AnimalMascot';
import { ConfettiBurst } from './ConfettiBurst';
import { GeometryDiagram } from './GeometryDiagram';

interface ArenaScreenProps {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  teams: Team[];
  config: GameConfig;
  phase: RoundPhase;
  remainingMs: number;
  currentRoundRecords: AnswerRecord[];
  revealedRecords: AnswerRecord[];
  standings: TeamStanding[];
  suspendedTeamIds: Set<string>;
  wrongStreakByTeam: Map<string, number>;
  autoAdvanceRemainingSec: number | null;
  confettiTrigger: boolean;
  onSelectAnswer: (teamId: string, option: OptionKey) => void;
  onTogglePause: () => void;
  onNextQuestion: () => void;
  onOpenHistory: () => void;
  onToggleSound: () => void;
  onRequestReplay: () => void;
  onRequestBackToSetup: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

const OPTION_BADGE_STYLES: Record<OptionKey, { bg: string; border: string; text: string; btn: string }> = {
  A: {
    bg: 'bg-sky-50 border-sky-300',
    border: 'border-sky-600',
    text: 'text-sky-900',
    btn: 'bg-sky-500 border-sky-700 hover:bg-sky-600 text-white',
  },
  B: {
    bg: 'bg-amber-50 border-amber-300',
    border: 'border-amber-600',
    text: 'text-amber-950',
    btn: 'bg-amber-400 border-amber-600 hover:bg-amber-500 text-slate-900',
  },
  C: {
    bg: 'bg-emerald-50 border-emerald-300',
    border: 'border-emerald-600',
    text: 'text-emerald-950',
    btn: 'bg-emerald-500 border-emerald-700 hover:bg-emerald-600 text-white',
  },
  D: {
    bg: 'bg-orange-50 border-orange-300',
    border: 'border-orange-600',
    text: 'text-orange-950',
    btn: 'bg-orange-500 border-orange-700 hover:bg-orange-600 text-white',
  },
};

export function ArenaScreen({
  question,
  questionIndex,
  totalQuestions,
  teams,
  config,
  phase,
  remainingMs,
  currentRoundRecords,
  revealedRecords,
  standings,
  suspendedTeamIds,
  wrongStreakByTeam,
  autoAdvanceRemainingSec,
  confettiTrigger,
  onSelectAnswer,
  onTogglePause,
  onNextQuestion,
  onOpenHistory,
  onToggleSound,
  onRequestReplay,
  onRequestBackToSetup,
}: ArenaScreenProps) {
  const totalTimeMs = config.timePerQuestion * 1000;
  const pct = Math.max(0, Math.min(100, (remainingMs / totalTimeMs) * 100));
  const secondsDisplay = Math.ceil(Math.max(0, remainingMs) / 1000);
  const isUrgent = phase === 'ACTIVE' && secondsDisplay <= 5;
  const eligibleCount = teams.filter((t) => !suspendedTeamIds.has(t.id)).length;
  const maxResponses =
    config.mode === 'SPEED' ? Math.min(3, Math.max(0, eligibleCount)) : eligibleCount;
  const activeRecords = phase === 'REVEAL' ? revealedRecords : currentRoundRecords;
  const recordByTeam = new Map(activeRecords.map((r) => [r.teamId, r]));
  const standingByTeam = new Map(standings.map((s) => [s.team.id, s]));
  const roundFull = currentRoundRecords.length >= maxResponses && maxResponses > 0;
  const isLastQuestion = questionIndex >= totalQuestions - 1;

  return (
    <div className="min-h-screen sky-canvas flex flex-col">
      {/* Compact Top Control Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b-2 border-sky-200 shadow-xs">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-lg sm:text-xl font-extrabold text-sky-700 whitespace-nowrap shrink-0">
              Đại Hội Thú Cưng
            </span>
            <span className="text-slate-300 hidden sm:inline">·</span>
            <span className="text-sm font-bold text-slate-700 tabular-nums whitespace-nowrap shrink-0">
              Câu {questionIndex + 1}/{totalQuestions}
            </span>
            <span className="text-slate-300 hidden md:inline">·</span>
            <span className="text-xs font-bold text-orange-600 hidden md:inline-flex items-center gap-1 whitespace-nowrap shrink-0">
              {config.mode === 'SPEED' ? (
                <>
                  <Zap className="w-3.5 h-3.5" />
                  Tốc độ ({currentRoundRecords.length}/{maxResponses})
                </>
              ) : (
                <>
                  Đồng đội ({currentRoundRecords.length}/{maxResponses})
                </>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onTogglePause}
              disabled={phase === 'REVEAL'}
              className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm border-b-2 whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer ${
                phase === 'PAUSED'
                  ? 'bg-emerald-500 text-white border-emerald-700'
                  : 'bg-amber-400 text-slate-900 border-amber-600'
              }`}
            >
              {phase === 'PAUSED' ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  TIẾP TỤC
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  TẠM DỪNG
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNextQuestion}
              className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 text-white font-bold text-xs sm:text-sm border-b-2 border-sky-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isLastQuestion ? 'XEM KẾT QUẢ' : 'CÂU TIẾP THEO'}
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm border-b-2 border-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
              title="Xem lịch sử trả lời"
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lịch sử</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="btn-3d p-1.5 rounded-xl bg-slate-100 text-slate-700 border-b-2 border-slate-300 cursor-pointer"
              title={config.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              aria-label={config.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {config.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={onRequestReplay}
              className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white text-slate-700 font-bold text-xs sm:text-sm border-2 border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              title="Chơi lại từ đầu"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">CHƠI LẠI</span>
            </button>

            <button
              type="button"
              onClick={onRequestBackToSetup}
              className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white text-slate-700 font-bold text-xs sm:text-sm border-2 border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              title="Quay lại thiết lập"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">QUAY LẠI</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Arena Grid */}
      <main className="relative flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 py-3 grid grid-cols-1 xl:grid-cols-12 gap-3.5">
        <ConfettiBurst active={confettiTrigger} count={36} />

        {/* Left/Center: Question Stage + 8 Team Cards */}
        <div className="xl:col-span-9 flex flex-col gap-3">
          {/* Question Stage */}
          <section className="card-cartoon p-4 sm:p-5 relative overflow-hidden">
            {/* Timer Bar */}
            <div className="flex items-center gap-3 mb-2.5">
              <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    phase === 'REVEAL'
                      ? 'bg-emerald-500'
                      : phase === 'PAUSED'
                      ? 'bg-amber-400'
                      : isUrgent
                      ? 'bg-red-500'
                      : 'bg-sky-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-display font-extrabold text-xl tabular-nums shrink-0 border-2 ${
                  phase === 'PAUSED'
                    ? 'bg-amber-100 border-amber-400 text-amber-800'
                    : isUrgent
                    ? 'bg-red-100 border-red-400 text-red-700'
                    : 'bg-sky-50 border-sky-300 text-sky-800'
                }`}
              >
                <Clock className="w-5 h-5" />
                {secondsDisplay}s
              </div>
            </div>

            {/* Question Prompt + Centered Projector Image Frame */}
            <div className="space-y-2.5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                  <span className="text-sky-700 font-display text-base">
                    CÂU HỎI {questionIndex + 1} / {totalQuestions}
                  </span>
                  <span>·</span>
                  <span>
                    {config.mode === 'SPEED'
                      ? `${maxResponses} nhóm nhanh nhất (${currentRoundRecords.length}/${maxResponses} lượt)`
                      : `Các nhóm đủ lượt (${currentRoundRecords.length}/${maxResponses} lượt)`}
                  </span>
                  {config.speedBonus > 0 && (
                    <>
                      <span>·</span>
                      <span className="text-amber-700">
                        Thưởng tốc độ: +{config.speedBonus}đ (khi đúng)
                      </span>
                    </>
                  )}
                  {suspendedTeamIds.size > 0 && (
                    <>
                      <span>·</span>
                      <span className="text-red-600">
                        {suspendedTeamIds.size} nhóm mất lượt câu này
                      </span>
                    </>
                  )}
                </div>
                <h1 className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-900 leading-snug">
                  {question.content}
                </h1>
              </div>

              {(question.imageUrl || question.diagramId) && (
                <div className="w-full rounded-2xl bg-gradient-to-b from-sky-50 to-white border-2 border-sky-200 p-3 flex items-center justify-center shadow-inner min-h-[120px] max-h-[260px] overflow-hidden">
                  {question.imageUrl ? (
                    <img
                      src={question.imageUrl}
                      alt="Hình minh họa câu hỏi"
                      referrerPolicy="no-referrer"
                      className="max-h-[232px] w-auto max-w-full mx-auto object-contain rounded-xl"
                    />
                  ) : question.diagramId ? (
                    <div className="w-full max-w-2xl py-1">
                      <GeometryDiagram diagramId={question.diagramId} projector />
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* 4 Options Display */}
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OPTION_KEYS.map((k) => {
                const isCorrect = question.correctAnswer === k;
                const style = OPTION_BADGE_STYLES[k];
                const highlightCorrect = phase === 'REVEAL' && isCorrect;
                const dimWrong = phase === 'REVEAL' && !isCorrect;
                return (
                  <div
                    key={k}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border-2 transition-all duration-200 ${
                      highlightCorrect
                        ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-200 scale-[1.01]'
                        : dimWrong
                        ? 'bg-slate-50 border-slate-200 opacity-60'
                        : style.bg
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-display font-extrabold text-lg flex items-center justify-center shrink-0 ${
                        highlightCorrect
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-800 shadow-xs'
                      }`}
                    >
                      {k}
                    </span>
                    <span
                      className={`text-sm sm:text-base font-bold leading-snug ${
                        highlightCorrect ? 'text-emerald-950' : style.text
                      }`}
                    >
                      {question.options[k]}
                    </span>
                    {highlightCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 ml-auto shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Paused Overlay Banner */}
            {phase === 'PAUSED' && (
              <div className="mt-3 p-3 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-between gap-3">
                <div className="font-bold text-amber-900 text-sm sm:text-base">
                  Trò chơi đang tạm dừng — đồng hồ và các nút trả lời tạm khóa.
                </div>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="btn-3d px-4 py-1.5 rounded-xl bg-emerald-500 text-white font-bold text-sm border-b-2 border-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  TIẾP TỤC
                </button>
              </div>
            )}

            {/* Round Reveal Banner */}
            {phase === 'REVEAL' && (
              <div className="mt-3 p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2 anim-reveal">
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-emerald-800 text-lg leading-tight">
                    Đáp án đúng là: {question.correctAnswer} — {question.options[question.correctAnswer]}
                  </div>
                  {question.explanation && (
                    <p className="text-xs sm:text-sm text-emerald-900/85 mt-0.5 leading-snug">
                      {question.explanation}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {autoAdvanceRemainingSec !== null && (
                    <span className="text-xs font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                      Chuyển sau {Math.max(1, Math.ceil(autoAdvanceRemainingSec))}s
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={onNextQuestion}
                    className="btn-3d px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm border-b-2 border-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isLastQuestion ? 'Vinh danh ngay' : 'Câu tiếp theo'}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 8 Team Competition Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {teams.map((team) => {
              const accent = TEAM_ACCENT_STYLES[team.colorIndex % TEAM_ACCENT_STYLES.length];
              const rec = recordByTeam.get(team.id);
              const standing = standingByTeam.get(team.id);
              const score = standing?.totalScore ?? 0;

              const hasAnswered = Boolean(rec);
              const isSuspended = suspendedTeamIds.has(team.id);
              const wrongStreak = wrongStreakByTeam.get(team.id) ?? 0;
              const lockedByMode = !hasAnswered && (isSuspended || phase !== 'ACTIVE' || roundFull);

              let mood: MascotMood = 'idle';
              if (phase === 'REVEAL' && rec) {
                mood = rec.isCorrect ? 'celebrate' : 'sad';
              } else if (hasAnswered) {
                mood = 'hop';
              } else if (isSuspended) {
                mood = 'sad';
              } else if (lockedByMode) {
                mood = 'locked';
              }

              let statusText =
                wrongStreak === 1 ? 'CHỜ TL · Cảnh báo sai 1 câu' : 'CHỜ TRẢ LỜI';
              let statusColor = wrongStreak === 1 ? 'text-amber-700' : 'text-slate-500';
              let cardBg = '#FFFFFF';
              let borderCol = wrongStreak === 1 ? '#F59E0B' : accent.border;

              if (isSuspended) {
                statusText = 'MẤT LƯỢT (sai 2 câu liên tiếp)';
                statusColor = 'text-red-700';
                cardBg = '#FEF2F2';
                borderCol = '#FCA5A5';
              } else if (phase === 'REVEAL') {
                if (rec) {
                  if (rec.isCorrect) {
                    statusText =
                      rec.bonusPoints > 0
                        ? `CHÍNH XÁC! +${rec.basePoints} (+${rec.bonusPoints}⚡)`
                        : `CHÍNH XÁC! +${rec.totalPoints} ĐIỂM`;
                    statusColor = 'text-emerald-700';
                    cardBg = '#F0FDF4';
                    borderCol = '#22C55E';
                  } else {
                    statusText =
                      wrongStreak === 1
                        ? 'SAI 2 CÂU LIÊN TIẾP! Mất lượt câu sau'
                        : 'CHƯA CHÍNH XÁC!';
                    statusColor = 'text-red-600';
                    cardBg = '#FEF2F2';
                    borderCol = '#EF4444';
                  }
                } else {
                  statusText = roundFull && config.mode === 'SPEED' ? 'HẾT LƯỢT' : 'KHÔNG TRẢ LỜI';
                  statusColor = 'text-slate-400';
                  cardBg = '#F8FAFC';
                  borderCol = '#CBD5E1';
                }
              } else if (hasAnswered && rec) {
                statusText = `ĐÃ TRẢ LỜI · ${rec.selectedOption} · ${formatSecondsShort(rec.responseTimeMs)}`;
                statusColor = 'text-sky-700';
                cardBg = accent.soft;
                borderCol = accent.border;
              } else if (phase === 'PAUSED') {
                statusText = 'TẠM DỪNG';
                statusColor = 'text-amber-700';
              } else if (roundFull && config.mode === 'SPEED') {
                statusText = `ĐÃ ĐỦ ${maxResponses} NHÓM`;
                statusColor = 'text-slate-400';
                cardBg = '#F8FAFC';
                borderCol = '#CBD5E1';
              }

              return (
                <article
                  key={team.id}
                  className="card-team p-3 flex flex-col gap-2.5 relative"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                  }}
                >
                  {/* Answer speech bubble */}
                  {rec && (
                    <div
                      className={`absolute -top-2.5 right-3 z-10 px-2.5 py-0.5 rounded-xl font-display font-extrabold text-sm shadow-md border-2 anim-bubble ${
                        phase === 'REVEAL'
                          ? rec.isCorrect
                            ? 'bg-emerald-500 border-emerald-700 text-white'
                            : 'bg-red-500 border-red-700 text-white'
                          : 'bg-sky-600 border-sky-800 text-white'
                      }`}
                    >
                      {phase === 'REVEAL' ? (
                        <span className="inline-flex items-center gap-1">
                          {rec.isCorrect ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          {rec.selectedOption}
                        </span>
                      ) : (
                        <span>
                          #{rec.orderInQuestion} · {rec.selectedOption}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Team Header */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AnimalMascot team={team} size="sm" mood={mood} />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display font-extrabold text-base text-slate-900 truncate leading-tight">
                        {team.name}
                      </h2>
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className="font-display font-extrabold text-xl tabular-nums leading-none"
                          style={{ color: accent.text }}
                        >
                          {score}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">điểm</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Line */}
                  <div className={`text-[11px] font-extrabold tracking-tight truncate ${statusColor}`}>
                    {lockedByMode && !hasAnswered && phase !== 'REVEAL' && (
                      <Lock className="w-3 h-3 inline mr-1 -mt-0.5" />
                    )}
                    {statusText}
                  </div>

                  {/* 4 Tactile A B C D Buttons */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {OPTION_KEYS.map((opt) => {
                      const isPicked = rec?.selectedOption === opt;
                      const style = OPTION_BADGE_STYLES[opt];
                      const disabled = hasAnswered || lockedByMode;

                      let btnClasses = style.btn;
                      if (isPicked) {
                        if (phase === 'REVEAL') {
                          btnClasses = rec?.isCorrect
                            ? 'bg-emerald-500 border-emerald-700 text-white ring-2 ring-emerald-300'
                            : 'bg-red-500 border-red-700 text-white ring-2 ring-red-300';
                        } else {
                          btnClasses = 'bg-slate-800 border-slate-950 text-white ring-2 ring-sky-300';
                        }
                      } else if (disabled) {
                        btnClasses = 'bg-slate-100 border-slate-200 text-slate-400';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={disabled}
                          onClick={() => onSelectAnswer(team.id, opt)}
                          className={`btn-3d h-11 rounded-xl font-display font-extrabold text-lg border-b-4 transition-all cursor-pointer disabled:cursor-not-allowed ${btnClasses}`}
                          aria-label={`${team.name} chọn đáp án ${opt}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </section>
        </div>

        {/* Right Sidebar: Live Scoreboard */}
        <aside className="xl:col-span-3">
          <div className="card-cartoon p-4 xl:sticky xl:top-16">
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-200">
              <div className="inline-flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  Bảng điểm trực tiếp
                </h2>
              </div>
              <span className="text-xs font-bold text-slate-400 tabular-nums">
                {teams.length} nhóm
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {standings.map((item) => {
                const medalColor =
                  item.rank === 1 && item.totalScore > 0
                    ? 'bg-amber-400 text-amber-950'
                    : item.rank === 2 && item.totalScore > 0
                    ? 'bg-slate-300 text-slate-900'
                    : item.rank === 3 && item.totalScore > 0
                    ? 'bg-orange-300 text-orange-950'
                    : 'bg-slate-100 text-slate-600';

                return (
                  <div
                    key={item.team.id}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center tabular-nums shrink-0 ${medalColor}`}
                      >
                        {item.rank}
                      </span>
                      <AnimalMascot team={item.team} size="xs" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate leading-tight">
                          {item.team.name}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          Đúng {item.correctCount} · TL {item.answeredCount}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-display font-extrabold text-xl text-sky-700 tabular-nums">
                        {item.totalScore}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 ml-0.5">đ</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
              <strong>Cách tính:</strong> Đúng +{config.pointsCorrect}đ · Sai +{config.pointsWrong}đ · Nhanh nhất (đúng) +{config.speedBonus}đ
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
