import axios from "axios";
import crypto from "node:crypto";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import { TaskType } from "@google/generative-ai";
import { PineconeStore } from "@langchain/pinecone";
import { Document } from "@langchain/core/documents";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export const downloadPdf = async (publicId: string) => {
  try {
    const resource = await cloudinary.api.resource(publicId, {
      resource_type: "image",
    });

    const url = resource.secure_url;
    const response = await axios.get(url, { responseType: "arraybuffer" });
    return Buffer.from(response.data);
  } catch (error) {
    const resource = await cloudinary.api.resource(publicId, {
      resource_type: "raw",
    });

    const url = resource.secure_url;
    const response = await axios.get(url, { responseType: "arraybuffer" });
    return Buffer.from(response.data);
  }
};

export function hashBuffer(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export const extractTextFromPdf = async (pdfBuffer: Buffer) => {
  const uint8Array = Uint8Array.from(pdfBuffer);
  const blob = new Blob([uint8Array], { type: "application/pdf" });

  const loader = new PDFLoader(blob, {
    splitPages: false,
  });

  const docs = await loader.load();
  return docs[0];
};

export const splitIntoChunks = async (doc: Document<Record<string, any>>) => {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 150,
  });

  const chunks = await splitter.splitDocuments([doc]);
  return chunks.map((doc, id) => {
    return new Document({
      pageContent: doc.pageContent,
      metadata: doc.metadata ?? {},
      id: id.toString(),
    });
  });
};

export const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "text-embedding-004",
  taskType: TaskType.RETRIEVAL_DOCUMENT,
  title: "Document title",
  apiKey: process.env.GOOGLE_API_KEY!,
});

const pineconeClient = new PineconeClient({
  apiKey: process.env.PINECONE_API_KEY!,
});

export const pineconeIndex = pineconeClient.Index(process.env.PINECONE_INDEX!);

export async function generateChunks(publicId: string) {
  const pdfBuffer = await downloadPdf(publicId);
  const hash = hashBuffer(pdfBuffer);

  const doc = await extractTextFromPdf(pdfBuffer);
  const chunks = await splitIntoChunks(doc);

  return { chunks, pdfBuffer, hash };
}

export async function createVectorStore({
  docs,
  namespace,
}: {
  docs: Document<Record<string, any>>[];
  namespace?: string;
}) {
  return PineconeStore.fromDocuments(docs, embeddings, {
    pineconeIndex,
    namespace: namespace,
  });
}

export async function storeEmbeddings(publicId: string, namespace?: string) {
  try {
    const { chunks, pdfBuffer } = await generateChunks(publicId);

    const validChunks = chunks.filter(
      (chunk) => chunk.pageContent?.trim().length > 0
    );

    await createVectorStore({
      docs: validChunks,
      namespace: namespace ?? publicId,
    });

    return true;
  } catch (error) {
    console.log("Error:", error);
    return false;
  }
}
