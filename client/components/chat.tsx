"use client";
import { apiRequest } from "@/lib/utils";
import { useEffect, useState, useRef } from "react";
import { RotatingLines } from "react-loader-spinner";
import { EventSourcePolyfill } from "event-source-polyfill";
import { SERVER_URL } from "@/lib/constants";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

interface DocumentStatus {
  id: string;
  name: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
}

interface ChatMessage {
  role: "user" | "bot";
  content: string;
}

interface ChatPageProps {
  docId: string;
}

export default function ChatComp({ docId }: ChatPageProps) {
  const [documentStatus, setDocumentStatus] = useState<DocumentStatus | null>(
    null
  );
  const { data } = authClient.useSession();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const pollStatus = async () => {
      try {
        const res = await apiRequest.get(`/documents/status/${docId}`);
        const data: DocumentStatus = res.data.data;
        setDocumentStatus(data);

        if (data.status === "COMPLETED" || data.status === "FAILED") {
          setLoading(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
        }
      } catch (err) {
        console.error("Error fetching document status:", err);
      }
    };

    pollStatus();
    intervalRef.current = setInterval(pollStatus, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [docId]);

  /* --------------------- Chat Handler (SSE Streaming) ---------------------- */

  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;
    setInput("");

    // Show user message
    setMessages((prev) => [...prev, { role: "user", content: userText }]);

    // Index of new bot message
    const botIndex = messages.length + 1;

    // Create placeholder bot message
    setMessages((prev) => [...prev, { role: "bot", content: "" }]);

    let botText = "";

    const eventSource = new EventSourcePolyfill(
      `${SERVER_URL}/documents/chat/${docId}?question=${encodeURIComponent(
        userText
      )}`,
      { withCredentials: true }
    );

    eventSource.onmessage = (event) => {
      if (!event.data) return;

      const data = JSON.parse(event.data);

      if (data.done) {
        eventSource.close();
        return;
      }

      if (data.text) {
        botText += data.text;

        // Update bot message as stream comes in
        setMessages((prev) => {
          const updated = [...prev];
          updated[botIndex] = { role: "bot", content: botText };
          return updated;
        });
      }
    };

    eventSource.onerror = (err) => {
      console.error("SSE error:", err);
      eventSource.close();
    };
  };

  /* --------------------------- UI Rendering ------------------------------ */

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center w-lg">
          <RotatingLines visible height="80" width="80" color="#F59E0B" />
          <p className="mt-6 text-xl font-semibold text-gray-900 text-center">
            Your document is being processed...
          </p>
          <p className="mt-2 text-gray-700 text-center">
            This may take a few seconds. Please wait.
          </p>
        </div>
      </div>
    );
  }

  if (documentStatus?.status === "FAILED") {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-red-600 font-semibold">
          ❌ Document processing failed.
        </p>
        <p>Please try uploading again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="bg-amber-500 p-4 shadow text-white">
        <h1 className="text-xl font-semibold">
          Chat with {documentStatus?.name}
        </h1>
      </header>

      {/* Chat Container */}
      <main className="flex-1 flex justify-center overflow-y-auto py-6 px-2">
        <div className="w-full max-w-4xl space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* USER → Avatar on Right */}
              {msg.role === "bot" && (
                <Image
                  src="/clarifyai.svg"
                  alt="Bot Avatar"
                  width={40}
                  height={40}
                  className="rounded-full border bg-white p-1 shadow-sm"
                />
              )}

              {/* MESSAGE BUBBLE */}
              <div
                className={`max-w-[75%] px-4 py-2 rounded-2xl shadow-sm text-base leading-relaxed
          ${
            msg.role === "user"
              ? "bg-amber-500 text-white rounded-br-none"
              : "bg-gray-100 text-gray-900 rounded-bl-none"
          }`}
              >
                {msg.content}
              </div>

              {msg.role === "user" && (
                <Image
                  src={data?.user.image || "/user-icon.svg"}
                  alt="User Avatar"
                  width={40}
                  height={40}
                  className="rounded-full border bg-white p-1 shadow-sm"
                />
              )}
            </div>
          ))}

          {/* TYPING LOADER */}
          {messages[messages.length - 1]?.role === "user" && (
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></div>
            </div>
          )}
        </div>
      </main>

      {/* Input Area */}
      <footer className="border-t bg-white py-4">
        <div className="max-w-4xl mx-auto px-2 flex gap-2">
          <input
            className="flex-1 p-3 border border-gray-300 rounded-xl text-black focus:ring-2 focus:ring-amber-500 outline-none"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask a question about your document..."
          />

          <button
            className="bg-amber-500 hover:bg-amber-600 transition text-white px-5 py-3 rounded-xl shadow"
            onClick={handleSend}
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  );
}
