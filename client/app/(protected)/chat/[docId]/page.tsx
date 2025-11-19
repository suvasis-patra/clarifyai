import ChatComp from "@/components/chat";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = await params;

  return <ChatComp docId={docId} />;
}
