import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mock DB helpers ──────────────────────────────────────────────────────────
vi.mock("./db", () => ({
  getUserProgress: vi.fn().mockResolvedValue([]),
  upsertLessonProgress: vi.fn().mockResolvedValue(undefined),
  saveQuizAttempt: vi.fn().mockResolvedValue({ insertId: 1 }),
  getUserQuizAttempts: vi.fn().mockResolvedValue([]),
  getBestQuizScore: vi.fn().mockResolvedValue(null),
  getUserBadges: vi.fn().mockResolvedValue([]),
  awardBadge: vi.fn().mockResolvedValue(undefined),
}));

function makeCtx(overrides: Partial<TrpcContext> = {}): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      name: "Test Student",
      email: "test@example.com",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
    ...overrides,
  };
}

function makePublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
describe("auth.me", () => {
  it("returns null for unauthenticated user", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user for authenticated user", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.auth.me();
    expect(result?.name).toBe("Test Student");
    expect(result?.email).toBe("test@example.com");
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

// ─── Curriculum ───────────────────────────────────────────────────────────────
describe("curriculum.getAll", () => {
  it("returns all 15 topics", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const topics = await caller.curriculum.getAll();
    expect(topics).toHaveLength(15);
  });

  it("includes foundation, intermediate, and advanced levels", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const topics = await caller.curriculum.getAll();
    const levels = [...new Set(topics.map(t => t.level))].sort();
    expect(levels).toEqual(["advanced", "foundation", "intermediate"]);
  });
});

describe("curriculum.getTopic", () => {
  it("returns a topic by id", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const topic = await caller.curriculum.getTopic({ topicId: "topic-1" });
    expect(topic?.title).toBe("Introduction to Programming");
    expect(topic?.level).toBe("foundation");
  });

  it("returns null for unknown topic", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const topic = await caller.curriculum.getTopic({ topicId: "topic-999" });
    expect(topic).toBeNull();
  });
});

describe("curriculum.getLesson", () => {
  it("returns a lesson by topicId and lessonId", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const lesson = await caller.curriculum.getLesson({ topicId: "topic-1", lessonId: "lesson-1-1" });
    expect(lesson?.title).toBe("What is Programming?");
  });

  it("returns null for unknown lesson", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const lesson = await caller.curriculum.getLesson({ topicId: "topic-1", lessonId: "lesson-999" });
    expect(lesson).toBeNull();
  });
});

describe("curriculum.getQuizzes", () => {
  it("returns 3 quizzes", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const quizzes = await caller.curriculum.getQuizzes();
    expect(quizzes).toHaveLength(3);
  });
});

describe("curriculum.getBadges", () => {
  it("returns badge definitions", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const badges = await caller.curriculum.getBadges();
    expect(badges.length).toBeGreaterThan(0);
    expect(badges[0]).toHaveProperty("id");
    expect(badges[0]).toHaveProperty("title");
    expect(badges[0]).toHaveProperty("icon");
  });
});

// ─── Progress ─────────────────────────────────────────────────────────────────
describe("progress.getMyProgress", () => {
  it("returns empty array for new user", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.progress.getMyProgress();
    expect(result).toEqual([]);
  });
});

describe("progress.markLessonComplete", () => {
  it("marks a lesson complete without error", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.progress.markLessonComplete({
      topicId: "topic-1",
      lessonId: "lesson-1-1",
      exerciseCompleted: true,
    });
    expect(result.success).toBe(true);
  });
});

// ─── Quiz ─────────────────────────────────────────────────────────────────────
describe("quiz.submitAttempt", () => {
  it("saves a quiz attempt and returns pass status", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.quiz.submitAttempt({
      quizId: "quiz-foundation",
      answers: [1, 1, 2, 1, 1, 2],
      score: 5,
      totalQuestions: 6,
    });
    expect(result.success).toBe(true);
    expect(result.score).toBe(5);
    expect(result.passed).toBe(true);
  });

  it("marks as failed when score is below 60%", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.quiz.submitAttempt({
      quizId: "quiz-foundation",
      answers: [0, 0, 0, 0, 0, 0],
      score: 2,
      totalQuestions: 6,
    });
    expect(result.passed).toBe(false);
  });
});

describe("quiz.getMyAttempts", () => {
  it("returns empty array for new user", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.quiz.getMyAttempts();
    expect(result).toEqual([]);
  });
});

// ─── Badges ───────────────────────────────────────────────────────────────────
describe("badges.getMyBadges", () => {
  it("returns empty array for new user", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.badges.getMyBadges();
    expect(result).toEqual([]);
  });
});
