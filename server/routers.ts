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
  saveExamAttempt,
  getExamAttemptsByQuestion,
  getAttemptCountForQuestion,
  upsertTopicMarks,
} from "./db";
import { invokeLLM } from "./_core/llm";
import { OCR_EXAM_QUESTIONS } from "../shared/curriculum";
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

  // ─── Exam Practice (protected) ────────────────────────────────────────────
  exam: router({
    gradeAnswer: protectedProcedure
      .input(z.object({
        questionId: z.string(),
        studentAnswer: z.string(),
        markScheme: z.string(),
        totalMarks: z.number(),
        questionType: z.enum(["short_answer", "code_trace", "code_write", "multiple_choice"]),
      }))
      .mutation(async ({ input }) => {
        try {
          const prompt = `You are an expert Python teacher grading OCR exam questions.

Question Type: ${input.questionType}
Mark Scheme: ${input.markScheme}
Total Marks Available: ${input.totalMarks}

Student's Answer:
${input.studentAnswer}

Please grade this answer and provide:
1. Marks obtained (0-${input.totalMarks})
2. Detailed feedback on what the student did well and what needs improvement
3. Specific suggestions to improve the answer

Respond in JSON format:
{
  "marksObtained": <number>,
  "feedback": "<detailed feedback>",
  "suggestions": "<improvement suggestions>"
}`;

          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are an expert Python teacher grading exam questions. Always respond with valid JSON." },
              { role: "user", content: prompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "exam_grading",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    marksObtained: { type: "integer", description: "Marks obtained" },
                    feedback: { type: "string", description: "Detailed feedback" },
                    suggestions: { type: "string", description: "Improvement suggestions" },
                  },
                  required: ["marksObtained", "feedback", "suggestions"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0]?.message?.content;
          if (!content) throw new Error("No response from LLM");

          const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
          const result = JSON.parse(contentStr);
          return {
            marksObtained: Math.min(Math.max(result.marksObtained, 0), input.totalMarks),
            feedback: result.feedback,
            suggestions: result.suggestions,
          };
        } catch (error) {
          console.error("Grading error:", error);
          return {
            marksObtained: 0,
            feedback: "Unable to grade at this time. Please try again later.",
            suggestions: "Review the mark scheme and compare with your answer.",
          };
        }
      }),

    saveAttempt: protectedProcedure
      .input(z.object({
        questionId: z.string(),
        studentAnswer: z.string(),
        attemptNumber: z.number(),
        marksObtained: z.number(),
        totalMarks: z.number(),
        aiGradingFeedback: z.string(),
        improvementSuggestions: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await saveExamAttempt({
          userId: ctx.user.id,
          questionId: input.questionId,
          attemptNumber: input.attemptNumber,
          studentAnswer: input.studentAnswer,
          marksObtained: input.marksObtained,
          totalMarks: input.totalMarks,
          aiGradingFeedback: input.aiGradingFeedback,
          improvementSuggestions: input.improvementSuggestions,
          gradedAt: new Date(),
        });

        // Find the topic for this question and update marks
        const examQuestion = OCR_EXAM_QUESTIONS.find(q => q.id === input.questionId);
        if (examQuestion) {
          const topic = CURRICULUM.find(t => t.id === examQuestion.topicId);
          if (topic) {
            await upsertTopicMarks({
              userId: ctx.user.id,
              topicId: topic.id,
              totalMarksObtained: input.marksObtained,
              totalMarksPossible: input.totalMarks,
              attemptCount: 1,
            });
          }
        }

        return { success: true };
      }),

    getAttempts: protectedProcedure
      .input(z.object({ questionId: z.string() }))
      .query(async ({ ctx, input }) => {
        return getExamAttemptsByQuestion(ctx.user.id, input.questionId);
      }),

    getAttemptCount: protectedProcedure
      .input(z.object({ questionId: z.string() }))
      .query(async ({ ctx, input }) => {
        return getAttemptCountForQuestion(ctx.user.id, input.questionId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
