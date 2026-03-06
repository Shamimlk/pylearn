import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getUserProgress,
  upsertLessonProgress,
  saveQuizAttempt,
  getUserQuizAttempts,
  getBestQuizScore,
  getUserBadges,
  awardBadge,
} from "./db";
import { CURRICULUM, QUIZZES, BADGES } from "../shared/curriculum";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Curriculum (public) ──────────────────────────────────────────────────
  curriculum: router({
    getAll: publicProcedure.query(() => CURRICULUM),
    getTopic: publicProcedure
      .input(z.object({ topicId: z.string() }))
      .query(({ input }) => {
        return CURRICULUM.find(t => t.id === input.topicId) ?? null;
      }),
    getLesson: publicProcedure
      .input(z.object({ topicId: z.string(), lessonId: z.string() }))
      .query(({ input }) => {
        const topic = CURRICULUM.find(t => t.id === input.topicId);
        if (!topic) return null;
        return topic.lessons.find(l => l.id === input.lessonId) ?? null;
      }),
    getQuizzes: publicProcedure.query(() => QUIZZES),
    getQuiz: publicProcedure
      .input(z.object({ quizId: z.string() }))
      .query(({ input }) => {
        return QUIZZES.find(q => q.id === input.quizId) ?? null;
      }),
    getBadges: publicProcedure.query(() => BADGES),
  }),

  // ─── Progress (protected) ─────────────────────────────────────────────────
  progress: router({
    getMyProgress: protectedProcedure.query(async ({ ctx }) => {
      return getUserProgress(ctx.user.id);
    }),
    markLessonComplete: protectedProcedure
      .input(z.object({
        topicId: z.string(),
        lessonId: z.string(),
        exerciseCompleted: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await upsertLessonProgress({
          userId: ctx.user.id,
          topicId: input.topicId,
          lessonId: input.lessonId,
          completed: true,
          exerciseCompleted: input.exerciseCompleted ?? false,
        });

        // Check for badge awards
        const allProgress = await getUserProgress(ctx.user.id);
        const completedLessons = allProgress.filter(p => p.completed);

        // First lesson badge
        if (completedLessons.length === 1) {
          await awardBadge(ctx.user.id, "first-lesson");
        }
        // 5 lessons badge
        if (completedLessons.length >= 5) {
          await awardBadge(ctx.user.id, "five-lessons");
        }

        // Level completion badges
        const foundationTopics = CURRICULUM.filter(t => t.level === "foundation");
        const intermediateTopics = CURRICULUM.filter(t => t.level === "intermediate");
        const advancedTopics = CURRICULUM.filter(t => t.level === "advanced");

        const foundationDone = foundationTopics.every(topic =>
          topic.lessons.every(lesson => completedLessons.some(p => p.lessonId === lesson.id))
        );
        const intermediateDone = intermediateTopics.every(topic =>
          topic.lessons.every(lesson => completedLessons.some(p => p.lessonId === lesson.id))
        );
        const advancedDone = advancedTopics.every(topic =>
          topic.lessons.every(lesson => completedLessons.some(p => p.lessonId === lesson.id))
        );

        if (foundationDone) await awardBadge(ctx.user.id, "foundation-complete");
        if (intermediateDone) await awardBadge(ctx.user.id, "intermediate-complete");
        if (advancedDone) await awardBadge(ctx.user.id, "advanced-complete");

        // All complete
        if (foundationDone && intermediateDone && advancedDone) {
          await awardBadge(ctx.user.id, "all-complete");
        }

        // Debugger badge
        if (input.topicId === "topic-10") await awardBadge(ctx.user.id, "debugger");
        // OOP badge
        if (input.topicId === "topic-14") await awardBadge(ctx.user.id, "oop-master");

        return { success: true };
      }),
  }),

  // ─── Quiz (protected) ─────────────────────────────────────────────────────
  quiz: router({
    submitAttempt: protectedProcedure
      .input(z.object({
        quizId: z.string(),
        answers: z.array(z.number()),
        score: z.number(),
        totalQuestions: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const passed = input.score / input.totalQuestions >= 0.6;
        await saveQuizAttempt({
          userId: ctx.user.id,
          quizId: input.quizId,
          score: input.score,
          totalQuestions: input.totalQuestions,
          passed,
          answers: input.answers,
        });

        // Award badges
        await awardBadge(ctx.user.id, "first-quiz");
        if (input.score === input.totalQuestions) {
          await awardBadge(ctx.user.id, "perfect-quiz");
        }

        return { success: true, passed, score: input.score };
      }),
    getMyAttempts: protectedProcedure.query(async ({ ctx }) => {
      return getUserQuizAttempts(ctx.user.id);
    }),
    getBestScore: protectedProcedure
      .input(z.object({ quizId: z.string() }))
      .query(async ({ ctx, input }) => {
        return getBestQuizScore(ctx.user.id, input.quizId);
      }),
  }),

  // ─── Badges (protected) ───────────────────────────────────────────────────
  badges: router({
    getMyBadges: protectedProcedure.query(async ({ ctx }) => {
      return getUserBadges(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
