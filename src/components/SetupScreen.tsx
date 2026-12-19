import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Download,
  Edit3,
  Eye,
  Gift,
  ImagePlus,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Upload,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import heroStadiumImg from '../assets/images/pet_stadium_hero_1797648902666.jpg';
import { ANIMAL_PRESETS, getAnimalById, TEAM_ACCENT_STYLES } from '../data/animals';
import { DiagramId, GameConfig, OptionKey, Question, Team } from '../types/game';
import { readAndResizeImage } from '../utils/image';
import { exportQuestionsToFile, parseImportedQuestions } from '../utils/storage';
import { AnimalMascot } from './AnimalMascot';
import { ConfirmModal } from './ConfirmModal';
import { GeometryDiagram } from './GeometryDiagram';

type SetupTab = 'teams' | 'questions' | 'rules';

interface SetupScreenProps {
  teams: Team[];
  questions: Question[];
  config: GameConfig;
  onUpdateTeams: (teams: Team[]) => void;
  onUpdateQuestions: (questions: Question[]) => void;
  onUpdateConfig: (config: GameConfig) => void;
  onResetSampleQuestions: () => void;
  onStartGame: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

const DIAGRAM_OPTIONS: { value: '' | DiagramId; label: string }[] = [
  { value: '', label: 'Không dùng hình minh họa có sẵn' },
  { value: 'midpoint_def', label: 'Hình: Định nghĩa trung điểm M của AB' },
  { value: 'midpoint_cond', label: 'Hình: Điều kiện M nằm giữa A, B (4 cm)' },
  { value: 'midpoint_find_ma', label: 'Hình: AB = 12 cm, tìm MA' },
  { value: 'midpoint_find_mb', label: 'Hình: MA = 5 cm, tìm MB' },
  { value: 'midpoint_problem', label: 'Hình: Sợi dây ruy băng 18 cm cắt đôi' },
];

export function SetupScreen({
  teams,
  questions,
  config,
  onUpdateTeams,
  onUpdateQuestions,
  onUpdateConfig,
  onResetSampleQuestions,
  onStartGame,
}: SetupScreenProps) {
  const [activeTab, setActiveTab] = useState<SetupTab>('teams');
  const [pickerTeamId, setPickerTeamId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ open: false, title: '', message: '', onConfirm: () => {} });

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const teamImageInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const questionImageInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 3200);
  };

  // --- Team Management ---
  const handleTeamChange = (teamId: string, patch: Partial<Team>) => {
    onUpdateTeams(teams.map((t) => (t.id === teamId ? { ...t, ...patch } : t)));
  };

  const handleUploadTeamImage = async (teamId: string, file?: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 240);
      handleTeamChange(teamId, { customImageUrl: dataUrl });
      showToast('Đã cập nhật ảnh đại diện cho nhóm!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tải ảnh.', 'err');
    }
  };

  // --- Question Management ---
  const openAddQuestion = () => {
    const newQ: Question = {
      id: `q-${Date.now()}`,
      content: '',
      options: { A: '', B: '', C: '', D: '' },
      correctAnswer: 'A',
      explanation: '',
    };
    setIsAddingQuestion(true);
    setEditingQuestion(newQ);
  };

  const openEditQuestion = (q: Question) => {
    setIsAddingQuestion(false);
    setEditingQuestion({ ...q, options: { ...q.options } });
  };

  const saveQuestion = () => {
    if (!editingQuestion) return;
    if (!editingQuestion.content.trim()) {
      showToast('Vui lòng nhập nội dung câu hỏi.', 'err');
      return;
    }
    const missingOpt = OPTION_KEYS.find((k) => !editingQuestion.options[k].trim());
    if (missingOpt) {
      showToast(`Vui lòng nhập nội dung cho phương án ${missingOpt}.`, 'err');
      return;
    }
    const cleaned: Question = {
      ...editingQuestion,
      content: editingQuestion.content.trim(),
      options: {
        A: editingQuestion.options.A.trim(),
        B: editingQuestion.options.B.trim(),
        C: editingQuestion.options.C.trim(),
        D: editingQuestion.options.D.trim(),
      },
      explanation: editingQuestion.explanation?.trim() || '',
    };
    if (isAddingQuestion) {
      onUpdateQuestions([...questions, cleaned]);
      showToast('Đã thêm câu hỏi mới!');
    } else {
      onUpdateQuestions(questions.map((q) => (q.id === cleaned.id ? cleaned : q)));
      showToast('Đã cập nhật câu hỏi!');
    }
    setEditingQuestion(null);
  };

  const handleDeleteQuestion = (q: Question, idx: number) => {
    if (questions.length <= 1) {
      showToast('Bộ câu hỏi cần có ít nhất 1 câu để bắt đầu trò chơi.', 'err');
      return;
    }
    setConfirmState({
      open: true,
      title: `Xóa câu hỏi ${idx + 1}?`,
      message: `Bạn có chắc muốn xóa câu hỏi "${q.content.slice(0, 80)}${q.content.length > 80 ? '...' : ''}" không?`,
      onConfirm: () => {
        onUpdateQuestions(questions.filter((item) => item.id !== q.id));
        setConfirmState((s) => ({ ...s, open: false }));
        showToast('Đã xóa câu hỏi.');
      },
    });
  };

  const handleMoveQuestion = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onUpdateQuestions(next);
  };

  const handleUploadQuestionImage = async (file?: File | null) => {
    if (!file || !editingQuestion) return;
    try {
      const dataUrl = await readAndResizeImage(file, 560);
      setEditingQuestion({ ...editingQuestion, imageUrl: dataUrl });
      showToast('Đã đính kèm hình ảnh cho câu hỏi!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể tải ảnh.', 'err');
    }
  };

  const handleImportQuestions = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedQuestions(text);
      onUpdateQuestions(imported);
      showToast(`Đã tải thành công ${imported.length} câu hỏi!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể đọc tệp bộ câu hỏi.', 'err');
    } finally {
      e.target.value = '';
    }
  };

  const pickerTeam = teams.find((t) => t.id === pickerTeamId) ?? null;

  return (
    <div className="min-h-screen sky-canvas pb-14">
      {/* Compact single-row top bar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-4">
        <div className="font-display text-2xl font-extrabold text-sky-700 whitespace-nowrap shrink-0">
          Đại Hội Thú Cưng
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
          <button
            type="button"
            onClick={() => setActiveTab('teams')}
            className={`whitespace-nowrap shrink-0 hover:text-sky-600 transition-colors cursor-pointer ${
              activeTab === 'teams' ? 'text-sky-700 underline underline-offset-4 decoration-2' : ''
            }`}
          >
            8 Nhóm chơi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`whitespace-nowrap shrink-0 hover:text-sky-600 transition-colors cursor-pointer ${
              activeTab === 'questions' ? 'text-sky-700 underline underline-offset-4 decoration-2' : ''
            }`}
          >
            Bộ câu hỏi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`whitespace-nowrap shrink-0 hover:text-sky-600 transition-colors cursor-pointer ${
              activeTab === 'rules' ? 'text-sky-700 underline underline-offset-4 decoration-2' : ''
            }`}
          >
            Luật chơi
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="whitespace-nowrap shrink-0 hover:text-sky-600 transition-colors cursor-pointer"
          >
            Xem trước
          </button>
        </nav>

        <button
          type="button"
          onClick={onStartGame}
          disabled={questions.length === 0}
          className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-orange-400 to-orange-500 text-white font-display font-extrabold text-base border-b-4 border-orange-700 shadow-md disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          BẮT ĐẦU
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-3 space-y-6">
        {/* Toast notification */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl font-bold text-sm shadow-xl anim-reveal border-2 ${
              toast.type === 'err'
                ? 'bg-red-500 text-white border-red-700'
                : 'bg-emerald-500 text-white border-emerald-700'
            }`}
            role="status"
          >
            {toast.text}
          </div>
        )}

        {/* Hero Banner */}
        <section className="card-cartoon overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white">
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center gap-4 bg-gradient-to-br from-white via-sky-50/70 to-amber-50/60">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-sky-700 leading-[1.06] tracking-tight text-balance">
              ĐẠI HỘI THÚ CƯNG
            </h1>
            <p className="font-display text-xl sm:text-2xl font-bold text-orange-500 leading-snug">
              AI NHANH HƠN – AI THÔNG MINH HƠN?
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              Trò chơi ôn tập kiến thức sôi động cho 8 nhóm lớp 6. Chọn thú cưng đại diện, cài đặt câu hỏi và cùng thi đua trên màn hình máy chiếu.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartGame}
                disabled={questions.length === 0}
                className="btn-3d inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-b from-green-400 to-green-600 text-white font-display font-extrabold text-xl border-b-4 border-green-800 shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                BẮT ĐẦU NGAY
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="btn-3d inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-sky-100 text-sky-800 font-bold text-sm border-b-4 border-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Xem {questions.length} câu hỏi
              </button>
            </div>

            <div className="text-xs font-semibold text-slate-500 pt-1">
              8 nhóm thi đấu · {questions.length} câu hỏi ·{' '}
              {config.mode === 'SPEED' ? 'Chế độ Đấu trường tốc độ' : 'Chế độ Thử thách đồng đội'} ·{' '}
              {config.timePerQuestion} giây/câu
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[220px] lg:min-h-[300px] bg-sky-200 overflow-hidden">
            {!heroImgFailed ? (
              <img
                src={heroStadiumImg}
                alt="Các bạn thú cưng hoạt hình đang hào hứng tham gia Đại Hội Thú Cưng"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={() => setHeroImgFailed(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-wrap items-center justify-center gap-4 p-8 bg-gradient-to-br from-sky-300 via-sky-200 to-emerald-200">
                {ANIMAL_PRESETS.slice(0, 8).map((a, i) => (
                  <span
                    key={a.id}
                    className="text-5xl sm:text-6xl anim-float"
                    style={{ animationDelay: `${i * 0.25}s` }}
                  >
                    {a.emoji}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Segmented Setup Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/90 border-2 border-sky-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('teams')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'teams'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
              }`}
            >
              <Users className="w-4 h-4" />
              1. Quản lý 8 nhóm
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'questions'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              2. Bộ câu hỏi ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rules')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
              }`}
            >
              <Settings className="w-4 h-4" />
              3. Luật chơi & Phần thưởng
            </button>
          </div>

          <button
            type="button"
            onClick={() => onUpdateConfig({ ...config, soundEnabled: !config.soundEnabled })}
            className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-700 font-bold text-sm border-2 border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {config.soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-600" />
                Âm thanh: Bật
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                Âm thanh: Tắt
              </>
            )}
          </button>
        </div>

        {/* TAB 1: 8 TEAMS */}
        {activeTab === 'teams' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {teams.map((team, idx) => {
              const animal = getAnimalById(team.animalId);
              const accent = TEAM_ACCENT_STYLES[team.colorIndex % TEAM_ACCENT_STYLES.length];
              return (
                <div
                  key={team.id}
                  className="card-team p-4 flex flex-col gap-3"
                  style={{ borderColor: accent.border }}
                >
                  <div className="flex items-center gap-3">
                    <AnimalMascot team={team} size="md" />
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`team-name-${team.id}`} className="text-xs font-bold text-slate-500">
                        Nhóm {idx + 1} · {team.customAnimalName || animal.name}
                      </label>
                      <input
                        id={`team-name-${team.id}`}
                        type="text"
                        value={team.name}
                        maxLength={28}
                        onChange={(e) => handleTeamChange(team.id, { name: e.target.value })}
                        placeholder={`Nhóm ${idx + 1}`}
                        className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:bg-white focus:outline-none font-bold text-slate-900 text-base"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPickerTeamId(team.id)}
                      className="btn-3d flex-1 px-3 py-2 rounded-xl text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: accent.soft,
                        color: accent.text,
                        borderColor: accent.border,
                      }}
                    >
                      Đổi con vật
                    </button>

                    <input
                      ref={(el) => {
                        teamImageInputRefs.current[team.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadTeamImage(team.id, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => teamImageInputRefs.current[team.id]?.click()}
                      className="btn-3d px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 border-b-2 border-slate-300 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      title="Tải ảnh đại diện từ máy tính hoặc điện thoại"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Tải ảnh
                    </button>

                    {team.customImageUrl && (
                      <button
                        type="button"
                        onClick={() => handleTeamChange(team.id, { customImageUrl: undefined })}
                        className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border-b-2 border-red-200 cursor-pointer"
                        title="Quay lại hình con vật mặc định"
                        aria-label="Xóa ảnh tải lên"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* TAB 2: QUESTIONS MANAGER */}
        {activeTab === 'questions' && (
          <section className="space-y-4">
            <div className="card-cartoon p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Danh sách câu hỏi ({questions.length})
                </h2>
                <p className="text-sm text-slate-600">
                  Chủ đề mẫu: <strong>Trung điểm của đoạn thẳng</strong>. Giáo viên có thể thêm, sửa, xóa hoặc tải bộ câu hỏi riêng.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openAddQuestion}
                  className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-green-500 text-white font-bold text-sm border-b-4 border-green-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Thêm câu hỏi
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-100 text-sky-800 font-bold text-sm border-b-2 border-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  Xem trước
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportQuestionsToFile(questions);
                    showToast('Đã xuất tệp bộ câu hỏi JSON!');
                  }}
                  className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-100 text-amber-800 font-bold text-sm border-b-2 border-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Lưu bộ câu hỏi
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={handleImportQuestions}
                />
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm border-b-2 border-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Tải bộ câu hỏi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      open: true,
                      title: 'Khôi phục 5 câu hỏi mẫu?',
                      message:
                        'Bộ câu hỏi hiện tại sẽ được thay thế bằng 5 câu hỏi mẫu về chủ đề Trung điểm của đoạn thẳng.',
                      onConfirm: () => {
                        onResetSampleQuestions();
                        setConfirmState((s) => ({ ...s, open: false }));
                        showToast('Đã khôi phục 5 câu hỏi mẫu!');
                      },
                    })
                  }
                  className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white text-slate-600 font-bold text-sm border-2 border-slate-200 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Câu mẫu
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <article key={q.id} className="card-cartoon p-4 sm:p-5 flex flex-col lg:flex-row gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-display font-extrabold text-sky-700 text-lg tabular-nums">
                        Câu {idx + 1}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs font-bold text-emerald-700">
                        Đáp án đúng: {q.correctAnswer}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug">
                      {q.content}
                    </h3>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {OPTION_KEYS.map((k) => {
                        const isCorrect = q.correctAnswer === k;
                        return (
                          <div
                            key={k}
                            className={`px-3 py-2 rounded-xl text-sm border ${
                              isCorrect
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <span className="font-extrabold mr-1.5">{k}.</span>
                            {q.options[k]}
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <p className="mt-2.5 text-xs sm:text-sm text-slate-600">
                        <strong className="text-slate-800">Giải thích:</strong> {q.explanation}
                      </p>
                    )}
                  </div>

                  <div className="flex lg:flex-col items-center justify-between lg:justify-start gap-2 lg:w-44 shrink-0">
                    {(q.imageUrl || q.diagramId) && (
                      <div className="w-36 lg:w-full rounded-xl bg-sky-50/70 border border-sky-200 p-1.5 overflow-hidden">
                        {q.imageUrl ? (
                          <img
                            src={q.imageUrl}
                            alt={`Minh họa câu ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-16 object-contain rounded-lg"
                          />
                        ) : q.diagramId ? (
                          <GeometryDiagram diagramId={q.diagramId} compact />
                        ) : null}
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, -1)}
                        disabled={idx === 0}
                        className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-35 cursor-pointer"
                        title="Di chuyển lên"
                        aria-label="Di chuyển câu hỏi lên"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, 1)}
                        disabled={idx === questions.length - 1}
                        className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-35 cursor-pointer"
                        title="Di chuyển xuống"
                        aria-label="Di chuyển câu hỏi xuống"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditQuestion(q)}
                        className="p-2 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 cursor-pointer"
                        title="Chỉnh sửa"
                        aria-label="Chỉnh sửa câu hỏi"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q, idx)}
                        className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        title="Xóa"
                        aria-label="Xóa câu hỏi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: RULES & SECRET REWARD */}
        {activeTab === 'rules' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Game Mode */}
            <div className="card-cartoon p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">Chế độ thi đấu</h2>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, mode: 'SPEED' })}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    config.mode === 'SPEED'
                      ? 'bg-orange-50 border-orange-500 shadow-sm'
                      : 'bg-slate-50 border-slate-200 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold text-orange-600 inline-flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      Đấu trường tốc độ (Mặc định)
                    </span>
                    <span className="text-xs font-extrabold text-orange-700">
                      {config.mode === 'SPEED' ? 'Đang chọn' : ''}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Mỗi câu hỏi chỉ nhận câu trả lời từ <strong>3 nhóm đầu tiên</strong>. Đủ 3 lượt sẽ khóa ngay và tự động chuyển câu tiếp theo.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, mode: 'TEAM' })}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    config.mode === 'TEAM'
                      ? 'bg-sky-50 border-sky-500 shadow-sm'
                      : 'bg-slate-50 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold text-sky-700 inline-flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Thử thách đồng đội
                    </span>
                    <span className="text-xs font-extrabold text-sky-700">
                      {config.mode === 'TEAM' ? 'Đang chọn' : ''}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Cả <strong>8 nhóm</strong> đều được trả lời 1 lần mỗi câu. Tự động chuyển câu khi đủ 8 nhóm hoặc hết giờ.
                  </p>
                </button>
              </div>
            </div>

            {/* Scoring & Timer */}
            <div className="card-cartoon p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">Cài đặt điểm & Thời gian</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Thời gian / câu (giây)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={config.timePerQuestion}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        timePerQuestion: Math.max(5, Math.min(180, Number(e.target.value) || 30)),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:bg-white focus:outline-none font-bold text-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Điểm trả lời đúng
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={config.pointsCorrect}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        pointsCorrect: Math.max(1, Math.min(100, Number(e.target.value) || 10)),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:bg-white focus:outline-none font-bold text-lg tabular-nums text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Điểm trả lời sai
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={0}
                    value={config.pointsWrong}
                    readOnly
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border-2 border-slate-200 font-bold text-lg tabular-nums text-slate-500"
                  />
                  <span className="text-xs text-slate-500">Không trừ điểm khi trả lời sai</span>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Thưởng tốc độ (nếu đúng)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={config.speedBonus}
                    onChange={(e) =>
                      onUpdateConfig({
                        ...config,
                        speedBonus: Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:bg-white focus:outline-none font-bold text-lg tabular-nums text-amber-600"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Lưu ý: Điểm thưởng tốc độ chỉ cộng cho nhóm trả lời <strong>đúng và nhanh nhất</strong> trong câu hỏi đó. Nhóm nào chọn <strong>sai 2 câu liên tiếp</strong> sẽ bị <strong>mất lượt ở câu hỏi liền kề tiếp theo</strong>.
              </p>
            </div>

            {/* Secret Reward */}
            <div className="card-cartoon p-6 lg:col-span-2 bg-gradient-to-r from-amber-50 via-white to-orange-50 border-amber-300">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Gift className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-2xl font-bold text-amber-800">
                    Phần thưởng bí mật dành cho nhà vô địch
                  </h2>
                  <p className="text-sm text-slate-600 mb-3">
                    Nội dung này sẽ được giấu trong hộp quà và chỉ mở ra khi vinh danh nhóm chiến thắng.
                  </p>
                  <textarea
                    rows={2}
                    value={config.secretReward}
                    onChange={(e) => onUpdateConfig({ ...config, secretReward: e.target.value })}
                    placeholder="Ví dụ: Một tràng pháo tay thật lớn và một ngôi sao thi đua!"
                    className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-amber-300 focus:border-orange-500 focus:outline-none font-semibold text-slate-900"
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Animal Picker Modal */}
      {pickerTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPickerTeamId(null)}
        >
          <div
            className="card-cartoon w-full max-w-2xl p-6 anim-reveal max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Chọn con vật cho {pickerTeam.name}
                </h2>
                <p className="text-sm text-slate-500">Nhấp vào con vật bạn yêu thích làm linh vật đại diện.</p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTeamId(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {ANIMAL_PRESETS.map((animal) => {
                const selected = pickerTeam.animalId === animal.id && !pickerTeam.customImageUrl;
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => {
                      handleTeamChange(pickerTeam.id, {
                        animalId: animal.id,
                        customAnimalName: animal.name,
                        customImageUrl: undefined,
                      });
                      setPickerTeamId(null);
                    }}
                    className={`btn-3d p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 cursor-pointer ${
                      selected ? 'ring-4 ring-sky-300' : ''
                    }`}
                    style={{
                      backgroundColor: animal.bgColor,
                      borderColor: selected ? '#0284C7' : animal.borderColor,
                    }}
                  >
                    <span className="text-4xl leading-none">{animal.emoji}</span>
                    <span className="text-xs font-extrabold" style={{ color: animal.textColor }}>
                      {animal.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Question Editor Modal */}
      {editingQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingQuestion(null)}
        >
          <div
            className="card-cartoon w-full max-w-2xl p-6 anim-reveal max-h-[92vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {isAddingQuestion ? 'Thêm câu hỏi mới' : 'Chỉnh sửa câu hỏi'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Nội dung câu hỏi *</label>
              <textarea
                rows={3}
                value={editingQuestion.content}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, content: e.target.value })}
                placeholder="Nhập nội dung câu hỏi cho học sinh..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:bg-white focus:outline-none font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OPTION_KEYS.map((k) => {
                const isCorrect = editingQuestion.correctAnswer === k;
                return (
                  <div
                    key={k}
                    className={`p-3 rounded-xl border-2 ${
                      isCorrect ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-display font-extrabold text-base text-slate-800">
                        Phương án {k}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingQuestion({ ...editingQuestion, correctAnswer: k })}
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                          isCorrect
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-slate-600 border border-slate-300 hover:border-emerald-400'
                        }`}
                      >
                        {isCorrect ? 'Đáp án đúng' : 'Chọn đúng'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={editingQuestion.options[k]}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          options: { ...editingQuestion.options, [k]: e.target.value },
                        })
                      }
                      placeholder={`Nhập phương án ${k}`}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 focus:border-sky-500 focus:outline-none text-sm"
                    />
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Giải thích đáp án (không bắt buộc)
              </label>
              <textarea
                rows={2}
                value={editingQuestion.explanation || ''}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                placeholder="Giải thích ngắn gọn để học sinh hiểu bài sau khi trả lời..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:bg-white focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Hình minh họa có sẵn
                </label>
                <select
                  value={editingQuestion.diagramId || ''}
                  onChange={(e) =>
                    setEditingQuestion({
                      ...editingQuestion,
                      diagramId: (e.target.value || undefined) as DiagramId | undefined,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-medium focus:border-sky-500 focus:outline-none"
                >
                  {DIAGRAM_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Hoặc tải hình ảnh riêng
                </label>
                <input
                  ref={questionImageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadQuestionImage(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => questionImageInputRef.current?.click()}
                    className="btn-3d flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-100 text-sky-800 font-bold text-sm border-b-2 border-sky-300 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4" />
                    Chọn ảnh
                  </button>
                  {editingQuestion.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setEditingQuestion({ ...editingQuestion, imageUrl: undefined })}
                      className="px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold cursor-pointer"
                    >
                      Xóa ảnh
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="btn-3d px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm border-b-2 border-slate-300 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={saveQuestion}
                className="btn-3d px-6 py-2.5 rounded-xl bg-green-500 text-white font-bold text-sm border-b-4 border-green-700 cursor-pointer"
              >
                Lưu câu hỏi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Question Set Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="card-cartoon w-full max-w-3xl p-6 anim-reveal max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Xem trước bộ câu hỏi ({questions.length} câu)
                </h2>
                <p className="text-xs text-slate-500">Kiểm tra nội dung và đáp án đúng trước khi trình chiếu cho cả lớp.</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-2xl bg-sky-50/50 border border-sky-200 space-y-2.5">
                  <div className="font-display font-bold text-sky-700">Câu {idx + 1}</div>
                  <p className="font-bold text-slate-900 text-base">{q.content}</p>
                  {q.imageUrl ? (
                    <img
                      src={q.imageUrl}
                      alt={`Minh họa câu ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="max-h-36 mx-auto rounded-xl"
                    />
                  ) : q.diagramId ? (
                    <GeometryDiagram diagramId={q.diagramId} />
                  ) : null}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {OPTION_KEYS.map((k) => (
                      <div
                        key={k}
                        className={`px-3 py-2 rounded-xl text-sm border ${
                          q.correctAnswer === k
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {k}. {q.options[k]}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        danger
        confirmLabel="Xác nhận"
        cancelLabel="Hủy"
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
