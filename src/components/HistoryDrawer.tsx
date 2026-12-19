import { CheckCircle2, Clock, X, XCircle, Zap } from 'lucide-react';
import { AnswerRecord, Question, Team } from '../types/game';
import { formatSeconds } from '../utils/scoring';
import { AnimalMascot } from './AnimalMascot';

interface HistoryDrawerProps {
  open: boolean;
  questions: Question[];
  teams: Team[];
  records: AnswerRecord[];
  onClose: () => void;
}

export function HistoryDrawer({ open, questions, teams, records, onClose }: HistoryDrawerProps) {
  if (!open) return null;

  const teamMap = new Map(teams.map((t) => [t.id, t]));

  const groupedByQuestion = questions
    .map((q, idx) => {
      const qRecords = records
        .filter((r) => r.questionId === q.id)
        .sort((a, b) => a.orderInQuestion - b.orderInQuestion);
      return { question: q, index: idx, records: qRecords };
    })
    .filter((item) => item.records.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Lịch sử các lượt trả lời"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col anim-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-sky-50">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Lịch sử trả lời</h2>
            <p className="text-xs text-slate-600">
              Tổng cộng <span className="font-bold tabular-nums">{records.length}</span> lượt ghi nhận · Tính theo đồng hồ đơn điệu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="Đóng lịch sử"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {groupedByQuestion.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Clock className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="font-semibold text-slate-700">Chưa có lượt trả lời nào</p>
              <p className="text-sm mt-1">Khi các nhóm chọn đáp án, kết quả sẽ hiển thị chi tiết tại đây.</p>
            </div>
          ) : (
            groupedByQuestion.map(({ question, index, records: qRecords }) => (
              <div key={question.id} className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 overflow-hidden">
                <div className="px-4 py-3 bg-white border-b border-slate-200">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display font-bold text-sky-700 text-base">
                      Câu {index + 1}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      Đáp án đúng: {question.correctAnswer}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 font-medium mt-1 leading-snug">
                    {question.content}
                  </p>
                </div>

                <div className="divide-y divide-slate-200">
                  {qRecords.map((rec) => {
                    const team = teamMap.get(rec.teamId);
                    if (!team) return null;
                    return (
                      <div key={rec.id} className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white/80">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-bold text-slate-400 tabular-nums w-5 text-center shrink-0">
                            #{rec.orderInQuestion}
                          </span>
                          <AnimalMascot team={team} size="xs" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{team.name}</p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              Chọn <strong className="text-slate-800">{rec.selectedOption}</strong> · {formatSeconds(rec.responseTimeMs)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 text-right">
                          {rec.isCorrect ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              +{rec.totalPoints}đ
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600">
                              <XCircle className="w-4 h-4" />
                              +{rec.totalPoints}đ
                            </span>
                          )}
                          {rec.bonusPoints > 0 && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md"
                              title="Thưởng tốc độ"
                            >
                              <Zap className="w-3 h-3" />+{rec.bonusPoints}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
