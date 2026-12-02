import { z } from "zod";
import type { GradeResponse } from "@/app/api/questions/[id]/grade/route";
import { gradeAnswer } from "@/lib/ai/grade-answer";
import { requireSession } from "@/lib/auth";
import { exploreErrorResponse, explorationDrafts } from "@/lib/explore";
import type { GradeAnswerResult } from "@/lib/schemas";

export const maxDuration = 60;

const bodySchema = z.object({
  answer: z.string().trim().max(5000, "Keep the answer under about 800 words."),
});

// "Quiz me" on a saved chat: grades one answer to one of the chat's drafted
// questions (by its place in the list) against its key points. Practice only:
// nothing is saved and the review schedule doesn't move.
export async function POST(request: Request, { params }: RouteContext<"/api/explore/[id]/quiz/[index]">) {
  await requireSession();
  const { id, index } = await params;

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { answer } = parsed.data;

  const drafts = await explorationDrafts(id);
  const draft = drafts?.[Number(index)];
  if (!draft) return Response.json({ error: "Question not found." }, { status: 404 });

  try {
    // A blank answer is a 0 by the rubric; no need to ask Claude.
    const result: GradeAnswerResult = answer
      ? (await gradeAnswer({ question: draft.text, keyPoints: draft.key_points, answer, level: null })).result
      : {
          score: 0,
          points_hit: [],
          points_missed: draft.key_points,
          feedback: "No answer this time. Read the key points below.",
          mistake_cause: "no answer",
        };
    const response: GradeResponse = {
      ...result,
      attemptId: "",
      keyPoints: draft.key_points,
      confidentMiss: false,
      dueAt: null,
    };
    return Response.json(response);
  } catch (error) {
    return exploreErrorResponse(error, `explore ${id} quiz`);
  }
}
