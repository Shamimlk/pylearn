import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, lessonProgress, quizAttempts, userBadges, examAttempts, classes, classEnrollments, topicMarks } from "../drizzle/schema";
import type { InsertLessonProgress, InsertQuizAttempt, InsertUserBadge, InsertExamAttempt, InsertClass, InsertClassEnrollment, InsertTopicMarks } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Lesson Progress ──────────────────────────────────────────────────────────

export async function getUserProgress(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
}

export async function upsertLessonProgress(data: InsertLessonProgress) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(lessonProgress)
    .where(and(eq(lessonProgress.userId, data.userId), eq(lessonProgress.lessonId, data.lessonId)))
    .limit(1);

  if (existing.length > 0) {
    await db.update(lessonProgress)
      .set({
        completed: data.completed ?? existing[0].completed,
        exerciseCompleted: data.exerciseCompleted ?? existing[0].exerciseCompleted,
        completedAt: data.completed ? new Date() : existing[0].completedAt,
      })
      .where(and(eq(lessonProgress.userId, data.userId), eq(lessonProgress.lessonId, data.lessonId)));
  } else {
    await db.insert(lessonProgress).values({
      ...data,
      completedAt: data.completed ? new Date() : null,
    });
  }
}

// ─── Quiz Attempts ────────────────────────────────────────────────────────────

export async function saveQuizAttempt(data: InsertQuizAttempt) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(quizAttempts).values(data);
  return result;
}

export async function getUserQuizAttempts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .orderBy(desc(quizAttempts.attemptedAt));
}

export async function getBestQuizScore(userId: number, quizId: string) {
  const db = await getDb();
  if (!db) return null;
  const attempts = await db.select().from(quizAttempts)
    .where(and(eq(quizAttempts.userId, userId), eq(quizAttempts.quizId, quizId)))
    .orderBy(desc(quizAttempts.score))
    .limit(1);
  return attempts.length > 0 ? attempts[0] : null;
}

// ─── Badges ───────────────────────────────────────────────────────────────────

export async function getUserBadges(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userBadges).where(eq(userBadges.userId, userId));
}

export async function awardBadge(userId: number, badgeId: string) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(userBadges)
    .where(and(eq(userBadges.userId, userId), eq(userBadges.badgeId, badgeId)))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(userBadges).values({ userId, badgeId });
  }
}

// ─── Exam Attempts ────────────────────────────────────────────────────────────

export async function saveExamAttempt(data: InsertExamAttempt) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(examAttempts).values(data);
  return result;
}

export async function getExamAttemptsByQuestion(userId: number, questionId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(examAttempts)
    .where(and(eq(examAttempts.userId, userId), eq(examAttempts.questionId, questionId)))
    .orderBy(desc(examAttempts.attemptNumber));
}

export async function getLatestExamAttempt(userId: number, questionId: string) {
  const db = await getDb();
  if (!db) return null;
  const attempts = await db.select().from(examAttempts)
    .where(and(eq(examAttempts.userId, userId), eq(examAttempts.questionId, questionId)))
    .orderBy(desc(examAttempts.attemptNumber))
    .limit(1);
  return attempts.length > 0 ? attempts[0] : null;
}

export async function getAttemptCountForQuestion(userId: number, questionId: string) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql`COUNT(*)` }).from(examAttempts)
    .where(and(eq(examAttempts.userId, userId), eq(examAttempts.questionId, questionId)));
  return result[0]?.count as number || 0;
}

// ─── Classes & Enrollment ─────────────────────────────────────────────────────

export async function createClass(data: InsertClass) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(classes).values(data);
  return result;
}

export async function getTeacherClasses(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(classes).where(eq(classes.teacherId, teacherId));
}

export async function getClassByCode(classCode: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(classes).where(eq(classes.classCode, classCode)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function enrollStudentInClass(studentId: number, classId: number) {
  const db = await getDb();
  if (!db) return null;
  const existing = await db.select().from(classEnrollments)
    .where(and(eq(classEnrollments.studentId, studentId), eq(classEnrollments.classId, classId)))
    .limit(1);
  if (existing.length === 0) {
    return db.insert(classEnrollments).values({ studentId, classId });
  }
  return null;
}

export async function getClassStudents(classId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(classEnrollments).where(eq(classEnrollments.classId, classId));
}

export async function getStudentClasses(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(classEnrollments).where(eq(classEnrollments.studentId, studentId));
}

// ─── Topic Marks ──────────────────────────────────────────────────────────────

export async function upsertTopicMarks(data: InsertTopicMarks) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(topicMarks)
    .where(and(eq(topicMarks.userId, data.userId), eq(topicMarks.topicId, data.topicId)))
    .limit(1);
  if (existing.length > 0) {
    await db.update(topicMarks)
      .set({
        totalMarksObtained: data.totalMarksObtained ?? existing[0].totalMarksObtained,
        totalMarksPossible: data.totalMarksPossible ?? existing[0].totalMarksPossible,
        attemptCount: (data.attemptCount ?? 0) + existing[0].attemptCount,
        lastAttemptedAt: new Date(),
      })
      .where(and(eq(topicMarks.userId, data.userId), eq(topicMarks.topicId, data.topicId)));
  } else {
    await db.insert(topicMarks).values({ ...data, lastAttemptedAt: new Date() });
  }
}

export async function getUserTopicMarks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(topicMarks).where(eq(topicMarks.userId, userId));
}

export async function getTopicMarksByTopic(userId: number, topicId: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(topicMarks)
    .where(and(eq(topicMarks.userId, userId), eq(topicMarks.topicId, topicId)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}
