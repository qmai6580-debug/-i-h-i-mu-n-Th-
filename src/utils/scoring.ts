import { AnswerRecord, GameConfig, OptionKey, Question, Team, TeamStanding } from '../types/game';

/**
 * Pure, deterministic evaluation of all submissions for a single question.
 * Guarantees:
 * - Wrong answers never receive points or speed bonus.
 * - Speed bonus is awarded ONLY to the single fastest CORRECT submission.
 * - Ties on exact monotonic ms break by earlier submission order.
 */
export function scoreQuestionRecords(
  records: AnswerRecord[],
  question: Question,
  config: GameConfig
): AnswerRecord[] {
  if (records.length === 0) return [];

  const maxAllowed = config.mode === 'SPEED' ? 3 : Infinity;
  const sortedByOrder = [...records]
    .sort((a, b) => a.orderInQuestion - b.orderInQuestion)
    .slice(0, maxAllowed);

  const correctRecords = sortedByOrder.filter(
    (r) => r.selectedOption === question.correctAnswer
  );

  let fastestCorrectId: string | null = null;
  if (correctRecords.length > 0 && config.speedBonus > 0) {
    const fastest = [...correctRecords].sort((a, b) => {
      if (a.responseTimeMs !== b.responseTimeMs) return a.responseTimeMs - b.responseTimeMs;
      return a.orderInQuestion - b.orderInQuestion;
    })[0];
    fastestCorrectId = fastest.id;
  }

  return sortedByOrder.map((rec) => {
    const isCorrect = rec.selectedOption === question.correctAnswer;
    const basePoints = isCorrect ? Math.max(0, config.pointsCorrect) : Math.max(0, config.pointsWrong);
    const bonusPoints = isCorrect && rec.id === fastestCorrectId ? Math.max(0, config.speedBonus) : 0;
    return {
      ...rec,
      isCorrect,
      basePoints,
      bonusPoints,
      totalPoints: basePoints + bonusPoints,
    };
  });
}

/**
 * Computes final & live team standings purely from immutable AnswerRecord history.
 * Ranking rules:
 * 1. Higher totalScore
 * 2. Higher correctCount
 * 3. Lower totalTimeMs (teams with 0 answers rank behind teams that answered when tied)
 * 4. If all three metrics match exactly -> Đồng hạng (shared rank, isTied = true)
 */
export function computeStandings(teams: Team[], allRecords: AnswerRecord[]): TeamStanding[] {
  const byTeam = new Map<
    string,
    { totalScore: number; correctCount: number; answeredCount: number; totalTimeMs: number }
  >();

  for (const team of teams) {
    byTeam.set(team.id, {
      totalScore: 0,
      correctCount: 0,
      answeredCount: 0,
      totalTimeMs: 0,
    });
  }

  // Deduplicate defensively by (questionId, teamId) so double counting is impossible
  const seen = new Set<string>();
  for (const rec of allRecords) {
    const key = `${rec.questionId}__${rec.teamId}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const bucket = byTeam.get(rec.teamId);
    if (!bucket) continue;

    bucket.answeredCount += 1;
    bucket.totalTimeMs += Math.max(0, rec.responseTimeMs);
    if (rec.isCorrect) {
      bucket.correctCount += 1;
    }
    bucket.totalScore += rec.totalPoints;
  }

  const raw: TeamStanding[] = teams.map((team) => {
    const stats = byTeam.get(team.id)!;
    return {
      team,
      rank: 1,
      isTied: false,
      totalScore: stats.totalScore,
      correctCount: stats.correctCount,
      answeredCount: stats.answeredCount,
      totalTimeMs: stats.totalTimeMs,
      averageTimeMs: stats.answeredCount > 0 ? stats.totalTimeMs / stats.answeredCount : 0,
    };
  });

  raw.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    // Compare total accumulated response time; if one team never answered, rank after one who did
    if (a.answeredCount === 0 && b.answeredCount > 0) return 1;
    if (b.answeredCount === 0 && a.answeredCount > 0) return -1;
    if (a.totalTimeMs !== b.totalTimeMs) return a.totalTimeMs - b.totalTimeMs;
    return a.team.colorIndex - b.team.colorIndex;
  });

  // Assign standard competition ranks (1, 1, 3...) and mark ties clearly
  for (let i = 0; i < raw.length; i++) {
    if (i === 0) {
      raw[i].rank = 1;
      continue;
    }
    const prev = raw[i - 1];
    const curr = raw[i];
    const exactTie =
      prev.totalScore === curr.totalScore &&
      prev.correctCount === curr.correctCount &&
      prev.totalTimeMs === curr.totalTimeMs &&
      prev.answeredCount === curr.answeredCount;

    if (exactTie) {
      curr.rank = prev.rank;
      prev.isTied = true;
      curr.isTied = true;
    } else {
      curr.rank = i + 1;
    }
  }

  return raw;
}

export function formatSeconds(ms: number): string {
  const sec = Math.max(0, ms) / 1000;
  return `${sec.toFixed(1).replace('.', ',')} giây`;
}

export function formatSecondsShort(ms: number): string {
  const sec = Math.max(0, ms) / 1000;
  return `${sec.toFixed(1).replace('.', ',')}s`;
}

export interface TeamPenaltyState {
  suspendedTeamIds: Set<string>;
  wrongStreakByTeam: Map<string, number>;
}

/**
 * Pure simulation over committed answer history up to (but not including) `currentQuestionIndex`.
 * Rule: Any team with 2 consecutive wrong answers loses their turn for the immediately next question.
 * After serving the 1-question skip penalty, their turn is restored and streak resets to 0.
 */
export function computePenaltyStateForQuestion(
  teams: Team[],
  questions: Question[],
  committedHistory: AnswerRecord[],
  currentQuestionIndex: number
): TeamPenaltyState {
  const wrongStreakByTeam = new Map<string, number>();
  const suspendedNext = new Map<string, boolean>();

  for (const team of teams) {
    wrongStreakByTeam.set(team.id, 0);
    suspendedNext.set(team.id, false);
  }

  // Group records by questionId -> teamId -> AnswerRecord
  const byQuestion = new Map<string, Map<string, AnswerRecord>>();
  for (const rec of committedHistory) {
    let qMap = byQuestion.get(rec.questionId);
    if (!qMap) {
      qMap = new Map();
      byQuestion.set(rec.questionId, qMap);
    }
    qMap.set(rec.teamId, rec);
  }

  const limit = Math.min(currentQuestionIndex, questions.length);
  for (let qIdx = 0; qIdx < limit; qIdx++) {
    const q = questions[qIdx];
    const qMap = byQuestion.get(q.id);

    for (const team of teams) {
      if (suspendedNext.get(team.id)) {
        // Team served their 1-question penalty on qIdx; restore for qIdx + 1
        suspendedNext.set(team.id, false);
        wrongStreakByTeam.set(team.id, 0);
        continue;
      }

      const rec = qMap?.get(team.id);
      if (!rec) {
        // Did not answer this question; keep existing wrong streak intact
        continue;
      }

      if (rec.isCorrect) {
        wrongStreakByTeam.set(team.id, 0);
        suspendedNext.set(team.id, false);
      } else {
        const nextStreak = (wrongStreakByTeam.get(team.id) ?? 0) + 1;
        if (nextStreak >= 2) {
          suspendedNext.set(team.id, true);
          wrongStreakByTeam.set(team.id, 0);
        } else {
          wrongStreakByTeam.set(team.id, nextStreak);
        }
      }
    }
  }

  const suspendedTeamIds = new Set<string>();
  for (const team of teams) {
    if (suspendedNext.get(team.id)) {
      suspendedTeamIds.add(team.id);
    }
  }

  return { suspendedTeamIds, wrongStreakByTeam };
}

export function createAnswerRecord(params: {
  question: Question;
  questionIndex: number;
  teamId: string;
  selectedOption: OptionKey;
  responseTimeMs: number;
  orderInQuestion: number;
}): AnswerRecord {
  const isCorrect = params.selectedOption === params.question.correctAnswer;
  return {
    id: `${params.question.id}_${params.teamId}_${params.orderInQuestion}`,
    questionId: params.question.id,
    questionIndex: params.questionIndex,
    teamId: params.teamId,
    selectedOption: params.selectedOption,
    isCorrect,
    responseTimeMs: Math.max(0, Math.round(params.responseTimeMs)),
    orderInQuestion: params.orderInQuestion,
    basePoints: 0,
    bonusPoints: 0,
    totalPoints: 0,
    timestampIso: new Date().toISOString(),
  };
}
