import { NextResponse } from "next/server";
import { getDatabase, getFirestore, verifyIdToken } from "@/utils/firebaseAdmin";

const QUIZ_CACHE_TTL_MS = 5 * 60 * 1000;
const quizCache = new Map();

async function getQuizCached(firestoreAdmin, quizId) {
  const now = Date.now();
  const cached = quizCache.get(quizId);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  const quizDoc = await firestoreAdmin.doc(`quizzes/${quizId}`).get();
  if (!quizDoc.exists) return null;
  const data = quizDoc.data();
  if (quizCache.size > 50) {
    quizCache.clear();
  }
  quizCache.set(quizId, { data, expiresAt: now + QUIZ_CACHE_TTL_MS });
  return data;
}

const clampNumber = (value, min, max) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(Math.max(num, min), max);
};

const calculateServerScore = (timeLimit, timeSpent, isCorrect) => {
  if (!isCorrect) return 0;

  const MAX_POINTS = 1000;
  const safeLimit = Math.max(1, Number(timeLimit) || 0); // prevent divide by zero
  const timeBonus = Math.max(0, (safeLimit - timeSpent) / safeLimit);
  const points = Math.round(MAX_POINTS * (0.5 + 0.5 * timeBonus));

  return Math.max(500, points);
};

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");
    const decodedToken = await verifyIdToken(token);
    const userId = decodedToken.uid;

    const body = await request.json();
    const { gameId, playerId, questionIndex, answerIndex, timeSpent } = body || {};

    if (!gameId || typeof playerId !== "string") {
      return NextResponse.json({ error: "Missing game or player" }, { status: 400 });
    }

    if (playerId !== `player_${userId}`) {
      return NextResponse.json({ error: "Invalid player" }, { status: 403 });
    }

    const dbAdmin = getDatabase();
    const firestoreAdmin = getFirestore();

    if (!dbAdmin || !firestoreAdmin) {
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    // Fetch only the narrow game metadata fields + this single player node in parallel
    // instead of downloading the entire games/${gameId} tree (all players & all answers).
    const gameRef = dbAdmin.ref(`games/${gameId}`);
    const [statusSnap, currentQuestionSnap, quizIdSnap, playerSnap] = await Promise.all([
      gameRef.child("status").get(),
      gameRef.child("currentQuestion").get(),
      gameRef.child("quizId").get(),
      gameRef.child(`players/${playerId}`).get(),
    ]);

    if (!statusSnap.exists()) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    if (statusSnap.val() !== "playing") {
      return NextResponse.json({ error: "Game not in playing state" }, { status: 400 });
    }

    const currentQuestionIndex = currentQuestionSnap.val();
    const requestedQuestionIndex = Number(questionIndex);

    if (!Number.isInteger(requestedQuestionIndex) || requestedQuestionIndex !== currentQuestionIndex) {
      return NextResponse.json({ error: "Question index mismatch" }, { status: 400 });
    }

    const quizId = quizIdSnap.val();
    if (!quizId) {
      return NextResponse.json({ error: "Quiz reference missing" }, { status: 400 });
    }

    if (!playerSnap.exists()) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    const player = playerSnap.val();
    if (player.answers && player.answers[requestedQuestionIndex]) {
      return NextResponse.json({ error: "Already answered" }, { status: 400 });
    }

    const quiz = await getQuizCached(firestoreAdmin, quizId);
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const question = quiz?.questions?.[requestedQuestionIndex];
    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const selectedAnswerIndex = Number(answerIndex);
    if (!Number.isInteger(selectedAnswerIndex)) {
      return NextResponse.json({ error: "Invalid answer" }, { status: 400 });
    }

    if (selectedAnswerIndex < 0 || selectedAnswerIndex >= question.options.length) {
      return NextResponse.json({ error: "Geçersiz cevap indeksi" }, { status: 400 });
    }

    const isCorrect = selectedAnswerIndex === question.correctAnswer;
    const safeTimeSpent = clampNumber(timeSpent, 0, Number(question.timeLimit) || 0);
    const pointsEarned = calculateServerScore(question.timeLimit, safeTimeSpent, isCorrect);
    const currentScore = player.score || 0;

    const updates = {};
    updates[`players/${playerId}/answers/${requestedQuestionIndex}`] = {
      answer: selectedAnswerIndex,
      isCorrect,
      timeSpent: safeTimeSpent,
      pointsEarned,
      answeredAt: Date.now()
    };
    updates[`players/${playerId}/score`] = currentScore + pointsEarned;

    await gameRef.update(updates);

    return NextResponse.json({
      success: true,
      isCorrect,
      pointsEarned
    });
  } catch (error) {
    console.error("Error submitting answer:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
