import { ChatsRahmen } from "@/features/chats/chats-rahmen"
import { meineChats } from "@/features/chats/chats.data"

// PROJ-7: the chat list stays on the left while a chat is opened on the right.
export default async function ChatsLayout({ children }: { children: React.ReactNode }) {
  return <ChatsRahmen chats={await meineChats()}>{children}</ChatsRahmen>
}
