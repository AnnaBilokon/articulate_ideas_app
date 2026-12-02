import { redirect } from "next/navigation";

// The Topic Card now lives on the topic page; old links land there.
export default async function TopicCardPage({ params }: PageProps<"/topics/[id]/card">) {
  const { id } = await params;
  redirect(`/topics/${id}`);
}
