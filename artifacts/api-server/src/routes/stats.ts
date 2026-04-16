import { Router, type IRouter } from "express";
import { db, questionsTable, usersTable } from "@workspace/db";
import { sql, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats/dashboard", async (_req, res): Promise<void> => {
  const [totalQuestionsResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(questionsTable);

  const [totalUsersResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable);

  const questionsBySubject = await db
    .select({
      subject: questionsTable.subject,
      count: sql<number>`count(*)::int`,
    })
    .from(questionsTable)
    .groupBy(questionsTable.subject)
    .orderBy(desc(sql`count(*)`));

  const questionsByYear = await db
    .select({
      year: questionsTable.year,
      count: sql<number>`count(*)::int`,
    })
    .from(questionsTable)
    .groupBy(questionsTable.year)
    .orderBy(desc(questionsTable.year));

  const recentQuestions = await db
    .select()
    .from(questionsTable)
    .orderBy(desc(questionsTable.createdAt))
    .limit(5);

  res.json({
    totalQuestions: totalQuestionsResult?.count ?? 0,
    totalUsers: totalUsersResult?.count ?? 0,
    questionsBySubject,
    questionsByYear,
    recentQuestions: recentQuestions.map((q) => ({
      id: q.id,
      question: q.question,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctOption: q.correctOption,
      year: q.year,
      subject: q.subject,
      explanation: q.explanation,
      createdAt: q.createdAt,
    })),
  });
});

router.get("/stats/years", async (_req, res): Promise<void> => {
  const years = await db
    .selectDistinct({ year: questionsTable.year })
    .from(questionsTable)
    .orderBy(desc(questionsTable.year));

  res.json({ years: years.map((y) => y.year) });
});

router.get("/stats/subjects", async (_req, res): Promise<void> => {
  const subjects = await db
    .selectDistinct({ subject: questionsTable.subject })
    .from(questionsTable)
    .orderBy(questionsTable.subject);

  res.json({ subjects: subjects.map((s) => s.subject) });
});

export default router;
