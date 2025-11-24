import { ChatGroq } from "@langchain/groq";
import { PromptTemplate } from "@langchain/core/prompts";
import { retrieveSimilarResults } from "./retrival";

export const llm = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  temperature: 0,
});

export const ragPromptTemplate = new PromptTemplate({
  inputVariables: ["context", "query"],
  template: `
You are an expert assistant that generates accurate, contextually relevant, and well-structured answers
based on retrieved documents and the user's question.

Below is the retrieved context from the similarity search:
---------------------
{context}
---------------------

User query:
{query}
generateFinalResponse
Instructions:
1. Use the provided context to answer the user's question.
2. If the context contains the answer, respond clearly and concisely with supporting evidence.
3. If the context does not contain sufficient information, say so explicitly and provide your best reasoned response — do not invent facts.
4. Maintain a helpful, professional, and factual tone.
5. When possible, reference key phrases or facts from the context.

Final Answer:
`,
});

export async function prepareLlmPrompt({
  userQuery,
  docId,
}: {
  userQuery: string;
  docId: string;
}) {
  const result = await retrieveSimilarResults(userQuery, docId);

  const context =
    result.matches
      ?.map((doc) => {
        const meta = doc.metadata || {};
        return meta.text || meta.content || JSON.stringify(meta, null, 2);
      })
      .join("\n\n") || "No relevant context found.";

  const formattedPrompt = await ragPromptTemplate.format({
    context,
    query: userQuery,
  });

  return { llm, formattedPrompt };
}
