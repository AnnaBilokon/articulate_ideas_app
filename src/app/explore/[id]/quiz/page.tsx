import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getExploration } from "@/lib/explore";
import { ChatQuiz } from "./chat-quiz";

// "Quiz me" on a saved chat: its questions, answered from memory and graded
// now. Practice only; the reviews keep their own schedule.
export default async function ChatQuizPage({ params }: PageProps<"/explore/[id]/quiz">) {
  await connection();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const exploration = await getExploration(id);
  if (!exploration) notFound();
  const back = { href: `/explore/${id}`, label: exploration.title };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <PageHeader
        title="Quiz me"
        description="Answer from memory, a sentence or two each. Practice only: your reviews keep their own days."
        back={back}
      />
      {exploration.reviewDrafts.length > 0 ? (
        <ChatQuiz
          explorationId={id}
          questions={exploration.reviewDrafts.map((d, i) => ({ id: String(i), text: d.text, inReviews: d.inReviews }))}
        />
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted-foreground">
            Save the chat to your knowledge first: that writes the questions to quiz you on.
          </p>
          <Link href={back.href} className={buttonVariants()}>
            Back to the chat
          </Link>
        </div>
      )}
    </main>
  );
}
