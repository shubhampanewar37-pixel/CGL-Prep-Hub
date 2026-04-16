import { Router, type IRouter } from "express";
import { db, questionsTable } from "@workspace/db";
import { eq, ilike, and, sql, desc, asc } from "drizzle-orm";
import {
  CreateQuestionBody,
  UpdateQuestionBody,
  ListQuestionsQueryParams,
  GetQuestionParams,
  UpdateQuestionParams,
  DeleteQuestionParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../lib/auth";

const router: IRouter = Router();

router.get("/questions", async (req, res): Promise<void> => {
  const parsed = ListQuestionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { year, subject, search, page = 1, limit = 20 } = parsed.data;

  const conditions = [];
  if (year) conditions.push(eq(questionsTable.year, year));
  if (subject) conditions.push(eq(questionsTable.subject, subject));
  if (search) {
    conditions.push(ilike(questionsTable.question, `%${search}%`));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(questionsTable)
    .where(whereClause);

  const total = countResult?.count ?? 0;
  const offset = (page - 1) * limit;

  const questions = await db
    .select()
    .from(questionsTable)
    .where(whereClause)
    .orderBy(desc(questionsTable.year), asc(questionsTable.id))
    .limit(limit)
    .offset(offset);

  res.json({
    questions: questions.map(formatQuestion),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/questions", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateQuestionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [question] = await db.insert(questionsTable).values({
    question: parsed.data.question,
    optionA: parsed.data.optionA,
    optionB: parsed.data.optionB,
    optionC: parsed.data.optionC,
    optionD: parsed.data.optionD,
    correctOption: parsed.data.correctOption,
    year: parsed.data.year,
    subject: parsed.data.subject,
    explanation: parsed.data.explanation ?? null,
  }).returning();

  res.status(201).json(formatQuestion(question));
});

router.get("/questions/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetQuestionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid question ID" });
    return;
  }

  const [question] = await db.select().from(questionsTable).where(eq(questionsTable.id, params.data.id));
  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  res.json(formatQuestion(question));
});

router.put("/questions/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateQuestionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid question ID" });
    return;
  }

  const parsed = UpdateQuestionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.question !== undefined) updateData.question = parsed.data.question;
  if (parsed.data.optionA !== undefined) updateData.optionA = parsed.data.optionA;
  if (parsed.data.optionB !== undefined) updateData.optionB = parsed.data.optionB;
  if (parsed.data.optionC !== undefined) updateData.optionC = parsed.data.optionC;
  if (parsed.data.optionD !== undefined) updateData.optionD = parsed.data.optionD;
  if (parsed.data.correctOption !== undefined) updateData.correctOption = parsed.data.correctOption;
  if (parsed.data.year !== undefined) updateData.year = parsed.data.year;
  if (parsed.data.subject !== undefined) updateData.subject = parsed.data.subject;
  if (parsed.data.explanation !== undefined) updateData.explanation = parsed.data.explanation;

  const [question] = await db
    .update(questionsTable)
    .set(updateData)
    .where(eq(questionsTable.id, params.data.id))
    .returning();

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  res.json(formatQuestion(question));
});

router.delete("/questions/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteQuestionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid question ID" });
    return;
  }

  const [deleted] = await db.delete(questionsTable).where(eq(questionsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  res.json({ success: true, message: "Question deleted" });
});

function formatQuestion(q: typeof questionsTable.$inferSelect) {
  return {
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
  };
}

export default router;
