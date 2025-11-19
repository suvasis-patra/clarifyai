"use client";
import { apiRequest } from "@/lib/utils";
import { useEffect, useState, useRef } from "react";
import { RotatingLines } from "react-loader-spinner";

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
  console.log(docId);
  const [documentStatus, setDocumentStatus] = useState<DocumentStatus | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  /* ---------------------- Poll document status ---------------------- */
  useEffect(() => {
    const pollStatus = async () => {
      try {
        const res = await apiRequest.get(`/documents/status/${docId}`);
        // ApiResponse structure: { success, message, data }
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

    // Poll every 2 seconds
    pollStatus();
    intervalRef.current = setInterval(pollStatus, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [docId]);
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // TODO: Call your backend endpoint for LLM query
    const res = await fetch(`/api/chat/${docId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: input }),
    });
    const data = await res.json();

    const botMessage: ChatMessage = { role: "bot", content: data.answer };
    setMessages((prev) => [...prev, botMessage]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center w-lg">
          <RotatingLines
            visible={true}
            height="80"
            width="80"
            color="#F59E0B"
            strokeWidth="5"
            animationDuration="1.5"
            ariaLabel="rotating-lines-loading"
          />
          <p className="mt-6 text-xl font-semibold text-gray-900 text-center">
            📄 Your document is being processed...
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
    <div className="flex flex-col h-screen">
      <header className="bg-gray-100 p-4 shadow">
        <h1 className="text-xl font-semibold text-black">
          Chat with {documentStatus?.name}
        </h1>
      </header>

      <main className="flex-1 p-4 overflow-y-auto space-y-2">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-2 rounded-md max-w-md ${
              msg.role === "user"
                ? "bg-amber-500 text-white self-end"
                : "bg-gray-200 self-start"
            }`}
          >
            {msg.content}
          </div>
        ))}
      </main>

      <footer className="p-4 bg-gray-100 flex">
        <input
          className="flex-1 p-2 border border-gray-300 rounded-l-md"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your document..."
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
        />
        <button
          className="bg-amber-500 text-white px-4 rounded-r-md"
          onClick={handleSend}
        >
          Send
        </button>
      </footer>
    </div>
  );
}
