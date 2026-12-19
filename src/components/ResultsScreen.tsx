import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Gift,
  History,
  Medal,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import mysteryGiftImg from '../assets/images/mystery_gift_box_1797648901665.jpg';
import { GameConfig, Question, TeamStanding } from '../types/game';
import { formatSeconds } from '../utils/scoring';
import { soundFX } from '../utils/sound';
import { AnimalMascot } from './AnimalMascot';
import { ConfettiBurst } from './ConfettiBurst';

interface ResultsScreenProps {
  standings: TeamStanding[];
  config: GameConfig;
  questions: Question[];
  totalAnswers: number;
  onUpdateSecretReward: (reward: string) => void;
  onOpenHistory: () => void;
  onReplay: () => void;
  onBackToSetup: () => void;
}

export function ResultsScreen({
  standings,
  config,
  questions,
  totalAnswers,
  onUpdateSecretReward,
  onOpenHistory,
  onReplay,
  onBackToSetup,
}: ResultsScreenProps) {
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftImgFailed, setGiftImgFailed] = useState(false);
  const [editingReward, setEditingReward] = useState(false);

  const first = standings[0];
  const second = standings[1];
  const third = standings[2];
  const coChampions = standings.filter((s) => s.rank === 1);

  const handleOpenGift = () => {
    setGiftOpened(true);
    soundFX.openGift(config.soundEnabled);
  };

  return (
    <div className="min-h-screen sky-canvas relative overflow-x-hidden pb-14">
      <ConfettiBurst active={true} count={48} className="fixed inset-0" />
      {giftOpened && <ConfettiBurst active={true} count={40} className="fixed inset-0" />}

      {/* Top Controls */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3 relative z-10">
        <div className="font-display text-xl font-extrabold text-sky-700">
          Đại Hội Thú Cưng
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-700 font-bold text-sm border-2 border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="w-4 h-4" />
            Lịch sử trả lời ({totalAnswers})
          </button>
          <button
            type="button"
            onClick={onBackToSetup}
            className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-100 text-sky-800 font-bold text-sm border-b-2 border-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại thiết lập
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="btn-3d inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-b from-green-400 to-green-600 text-white font-display font-extrabold text-sm border-b-4 border-green-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            CHƠI LẠI
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-3 space-y-6 relative z-10">
        {/* Title Banner */}
        <section className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 text-amber-600 font-display font-extrabold text-lg">
            <Trophy className="w-6 h-6" />
            {coChampions.length > 1
              ? `CHÚC MỪNG ${coChampions.length} NHÀ ĐỒNG VÔ ĐỊCH!`
              : 'CHÚC MỪNG NHÀ VÔ ĐỊCH!'}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-sky-800 tracking-tight text-balance">
            VINH DANH NHỮNG NHÀ VÔ ĐỊCH!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            Hoàn thành {questions.length} câu hỏi · Tổng hợp tự động từ {totalAnswers} lượt trả lời thực tế
          </p>
        </section>

        {/* Champions Podium (2nd - 1st - 3rd) */}
        <section className="grid grid-cols-1 md:grid-cols-3 items-end gap-4 pt-4">
          {/* 2nd Place (Silver) */}
          {second && (
            <div className="order-2 md:order-1 card-cartoon p-5 text-center bg-gradient-to-b from-slate-50 to-white border-slate-300 md:mb-0">
              <div className="inline-flex items-center gap-1 text-slate-600 font-display font-extrabold text-lg mb-2">
                <Medal className="w-5 h-5 text-slate-500" />
                Hạng {second.rank} · Bạc
              </div>
              <div className="flex justify-center my-2">
                <AnimalMascot team={second.team} size="lg" mood="hop" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 truncate">
                {second.team.name}
              </h2>
              <div className="mt-1 font-display text-3xl font-extrabold text-slate-700 tabular-nums">
                {second.totalScore} điểm
              </div>
              <p className="text-xs font-semibold text-slate-500 tabular-nums mt-1">
                Đúng {second.correctCount} câu · {formatSeconds(second.totalTimeMs)}
              </p>
              <div className="mt-4 h-12 rounded-2xl bg-gradient-to-b from-slate-300 to-slate-400 flex items-center justify-center font-display text-2xl font-extrabold text-white shadow-inner">
                {second.rank}
              </div>
            </div>
          )}

          {/* 1st Place (Gold Champion) */}
          {first && (
            <div className="order-1 md:order-2 card-cartoon p-6 text-center bg-gradient-to-b from-amber-100 via-yellow-50 to-white border-amber-400 shadow-xl ring-4 ring-amber-200/70">
              <div className="inline-flex items-center gap-1.5 text-amber-700 font-display font-extrabold text-xl mb-1">
                <Award className="w-6 h-6 text-amber-500" />
                Huy chương Vàng · Hạng {first.rank}
              </div>
              <div className="flex justify-center my-3">
                <AnimalMascot team={first.team} size="xl" mood="champion" />
              </div>
              <h2 className="font-display text-3xl font-extrabold text-slate-900 truncate">
                {first.team.name}
              </h2>
              {first.isTied && (
                <p className="text-xs font-extrabold text-orange-600 mt-0.5">Đồng hạng nhất</p>
              )}
              <div className="mt-1 font-display text-4xl font-extrabold text-amber-600 tabular-nums">
                {first.totalScore} điểm
              </div>
              <p className="text-sm font-semibold text-slate-600 tabular-nums mt-1">
                Đúng {first.correctCount} câu · {formatSeconds(first.totalTimeMs)}
              </p>
              <div className="mt-4 h-20 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 flex items-center justify-center font-display text-4xl font-extrabold text-white shadow-inner">
                1
              </div>
            </div>
          )}

          {/* 3rd Place (Bronze) */}
          {third && (
            <div className="order-3 card-cartoon p-5 text-center bg-gradient-to-b from-orange-50 to-white border-orange-300">
              <div className="inline-flex items-center gap-1 text-orange-700 font-display font-extrabold text-lg mb-2">
                <Medal className="w-5 h-5 text-orange-500" />
                Hạng {third.rank} · Đồng
              </div>
              <div className="flex justify-center my-2">
                <AnimalMascot team={third.team} size="lg" mood="idle" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 truncate">
                {third.team.name}
              </h2>
              <div className="mt-1 font-display text-3xl font-extrabold text-orange-600 tabular-nums">
                {third.totalScore} điểm
              </div>
              <p className="text-xs font-semibold text-slate-500 tabular-nums mt-1">
                Đúng {third.correctCount} câu · {formatSeconds(third.totalTimeMs)}
              </p>
              <div className="mt-4 h-10 rounded-2xl bg-gradient-to-b from-orange-300 to-amber-600 flex items-center justify-center font-display text-2xl font-extrabold text-white shadow-inner">
                {third.rank}
              </div>
            </div>
          )}
        </section>

        {/* Secret Reward Box */}
        <section className="card-cartoon p-6 sm:p-8 bg-gradient-to-br from-amber-50 via-white to-sky-50 border-amber-300 text-center">
          <div className="inline-flex items-center gap-2 text-orange-600 font-display font-extrabold text-2xl mb-1">
            <Gift className="w-7 h-7" />
            PHẦN THƯỞNG BÍ MẬT DÀNH CHO NHÀ VÔ ĐỊCH
          </div>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Nhấn nút bên dưới để mở hộp quà bí mật và trao thưởng cho{' '}
            <strong>{coChampions.map((c) => c.team.name).join(' & ')}</strong>!
          </p>

          {!giftOpened ? (
            <div className="mt-5 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={handleOpenGift}
                className="group relative w-44 h-44 rounded-3xl overflow-hidden border-4 border-amber-300 shadow-xl anim-gift-wobble cursor-pointer bg-sky-50"
                aria-label="Mở phần thưởng bí mật"
              >
                {!giftImgFailed ? (
                  <img
                    src={mysteryGiftImg}
                    alt="Hộp quà bí mật"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    onError={() => setGiftImgFailed(true)}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-7xl bg-gradient-to-br from-amber-300 to-orange-400">
                    🎁
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenGift}
                className="btn-3d inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-b from-orange-400 to-orange-600 text-white font-display font-extrabold text-xl border-b-4 border-orange-800 shadow-lg cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                MỞ PHẦN THƯỞNG BÍ MẬT
              </button>
            </div>
          ) : (
            <div className="mt-5 max-w-xl mx-auto p-6 rounded-3xl bg-white border-4 border-amber-400 shadow-xl anim-reveal">
              <div className="text-5xl mb-2">🎉</div>
              <p className="text-xs font-bold text-amber-700 mb-1">
                Xin chúc mừng {coChampions.map((c) => c.team.name).join(' & ')} nhận được:
              </p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                {config.secretReward.trim() || 'Một tràng pháo tay thật lớn từ cả lớp!'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingReward((v) => !v)}
                  className="text-xs font-bold text-sky-700 underline underline-offset-4 hover:text-sky-900 cursor-pointer"
                >
                  {editingReward ? 'Ẩn chỉnh sửa' : 'Chỉnh sửa nội dung phần thưởng'}
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() => setGiftOpened(false)}
                  className="text-xs font-bold text-slate-500 underline underline-offset-4 hover:text-slate-700 cursor-pointer"
                >
                  Đóng hộp quà lại
                </button>
              </div>
              {editingReward && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={config.secretReward}
                    onChange={(e) => onUpdateSecretReward(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border-2 border-amber-300 focus:border-orange-500 focus:outline-none text-sm font-semibold text-center"
                    placeholder="Nhập phần thưởng mới..."
                  />
                </div>
              )}
            </div>
          )}
        </section>

        {/* Full 8-Team Leaderboard Table */}
        <section className="card-cartoon overflow-hidden">
          <div className="px-6 py-4 bg-sky-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Bảng xếp hạng chung cuộc (8 nhóm)
            </h2>
            <p className="text-xs text-slate-600">
              Xét theo: Tổng điểm cao hơn → Số câu đúng nhiều hơn → Tổng thời gian thấp hơn
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-500 border-b border-slate-200">
                  <th className="py-3 px-4 w-24">Hạng</th>
                  <th className="py-3 px-4">Nhóm & Con vật đại diện</th>
                  <th className="py-3 px-4 text-right">Tổng điểm</th>
                  <th className="py-3 px-4 text-right">Số câu đúng</th>
                  <th className="py-3 px-4 text-right">Số lượt TL</th>
                  <th className="py-3 px-4 text-right">Tổng thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {standings.map((item) => (
                  <tr
                    key={item.team.id}
                    className={
                      item.rank === 1
                        ? 'bg-amber-50/70'
                        : item.rank === 2
                        ? 'bg-slate-50/60'
                        : item.rank === 3
                        ? 'bg-orange-50/40'
                        : 'bg-white'
                    }
                  >
                    <td className="py-3 px-4 font-display font-extrabold text-lg tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        {item.rank === 1 && '🥇'}
                        {item.rank === 2 && '🥈'}
                        {item.rank === 3 && '🥉'}
                        <span>{item.rank}</span>
                        {item.isTied && (
                          <span className="text-[11px] font-sans font-bold text-orange-600">
                            (đồng hạng)
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <AnimalMascot team={item.team} size="xs" />
                        <span className="font-bold text-slate-900">{item.team.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-display font-extrabold text-xl text-sky-700 tabular-nums">
                      {item.totalScore}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700 tabular-nums">
                      {item.correctCount}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-600 tabular-nums">
                      {item.answeredCount}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-600 tabular-nums">
                      {item.answeredCount > 0 ? formatSeconds(item.totalTimeMs) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
