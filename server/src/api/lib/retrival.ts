import { Pinecone } from "@pinecone-database/pinecone";
import { embeddings, hashBuffer } from "../../worker/utils";

export const embedUserQuery = async (query: string) => {
  const vector = await embeddings.embedQuery(query);
  return vector;
};

export async function retrieveSimilarResults(query: string, docId: string) {
  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
  const index = pc.index(
    process.env.PINECONE_INDEX!,
    process.env.PINECONE_HOST!
  );
  const queryVector = await embedUserQuery(query);
  const queryResponse = await index.namespace(docId).query({
    vector: queryVector,
    topK: 3,
    includeValues: true,
    includeMetadata: true,
  });
  console.log(queryResponse);
  return queryResponse;
}
