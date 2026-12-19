import { DEFAULT_TEAMS } from '../data/animals';
import { DEFAULT_CONFIG, SAMPLE_QUESTIONS } from '../data/sampleQuestions';
import { PersistedAppData, Question } from '../types/game';

const STORAGE_KEY = 'dai_hoi_thu_cung_v1';

export function loadPersistedData(): PersistedAppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        teams: DEFAULT_TEAMS,
        questions: SAMPLE_QUESTIONS,
        config: DEFAULT_CONFIG,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppData>;
    const teams =
      Array.isArray(parsed.teams) && parsed.teams.length === 8
        ? parsed.teams
        : DEFAULT_TEAMS;
    const questions =
      Array.isArray(parsed.questions) && parsed.questions.length > 0
        ? parsed.questions
        : SAMPLE_QUESTIONS;
    const config = {
      ...DEFAULT_CONFIG,
      ...(parsed.config ?? {}),
    };
    return { teams, questions, config };
  } catch {
    return {
      teams: DEFAULT_TEAMS,
      questions: SAMPLE_QUESTIONS,
      config: DEFAULT_CONFIG,
    };
  }
}

export function savePersistedData(data: PersistedAppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors gracefully; in-memory state keeps working
  }
}

export function exportQuestionsToFile(questions: Question[], filename = 'bo-cau-hoi-dai-hoi-thu-cung.json'): void {
  const blob = new Blob([JSON.stringify({ version: 1, questions }, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedQuestions(rawText: string): Question[] {
  const parsed = JSON.parse(rawText);
  const list = Array.isArray(parsed) ? parsed : parsed?.questions;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('Tệp JSON không chứa danh sách câu hỏi hợp lệ.');
  }
  const validOptions = ['A', 'B', 'C', 'D'];
  return list.map((item, idx) => {
    if (!item || typeof item.content !== 'string' || !item.options) {
      throw new Error(`Câu hỏi thứ ${idx + 1} bị thiếu nội dung hoặc các phương án.`);
    }
    const correct = String(item.correctAnswer ?? 'A').toUpperCase();
    if (!validOptions.includes(correct)) {
      throw new Error(`Câu hỏi thứ ${idx + 1} có đáp án đúng không hợp lệ.`);
    }
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `q-import-${Date.now()}-${idx}`,
      content: item.content.trim(),
      options: {
        A: String(item.options.A ?? '').trim() || 'Phương án A',
        B: String(item.options.B ?? '').trim() || 'Phương án B',
        C: String(item.options.C ?? '').trim() || 'Phương án C',
        D: String(item.options.D ?? '').trim() || 'Phương án D',
      },
      correctAnswer: correct as 'A' | 'B' | 'C' | 'D',
      explanation: typeof item.explanation === 'string' ? item.explanation : '',
      imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : undefined,
      diagramId: typeof item.diagramId === 'string' ? item.diagramId : undefined,
    };
  });
}
