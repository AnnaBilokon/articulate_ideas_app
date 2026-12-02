import { redirect } from "next/navigation";

// Topics are hidden for now (their list lives at /library/topics, unlinked):
// the Library opens on your chats.
export default function LibraryPage() {
  redirect("/library/explore");
}
