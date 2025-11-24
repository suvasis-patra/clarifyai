import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { prisma } from "../lib/db";
import { ApiError } from "../utils/ApiError";
import { prepareLlmPrompt } from "../lib/llm";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const getDocProcessingStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { docId } = req.params;
    const userId = req.headers["userId"] as string;
    if (!docId) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Document ID is missing");
    }
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized user");
    }
    try {
      const doc = await prisma.document.findUnique({
        where: { cloudinaryAssetId: docId, userId },
        select: { id: true, status: true, fileName: true },
      });
      if (!doc) {
        throw new ApiError(
          StatusCodes.NOT_FOUND,
          `Document with id ${docId} not found`
        );
      }
      res.status(StatusCodes.OK).json(new ApiResponse({ ...doc }, "success"));
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Failed to get status"
      );
    }
  }
);

export const handleChatWithDocs = asyncHandler(async (req, res) => {
  const { docId } = req.params;
  const question = req.query.question as string;

  if (!question) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json(new ApiError(StatusCodes.BAD_REQUEST, "question is required"));
  }
  if (!docId) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json(new ApiError(StatusCodes.BAD_REQUEST, "document id is required"));
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const { llm, formattedPrompt } = await prepareLlmPrompt({
      userQuery: question,
      docId,
    });

    const stream = await llm.stream(formattedPrompt);

    for await (const chunk of stream) {
      let textChunk = "";
      try {
        if (typeof chunk === "string") {
          textChunk = chunk;
        } else if (chunk && typeof chunk === "object") {
          const cAny: any = chunk;
          // Common shapes: { text: "..." } or { delta: { content: "..." } }
          if (typeof cAny.text === "string") {
            textChunk = cAny.text;
          } else if (cAny.delta && typeof cAny.delta.content === "string") {
            textChunk = cAny.delta.content;
          } else if (Array.isArray(cAny)) {
            textChunk = cAny
              .map((c: any) => (typeof c === "string" ? c : JSON.stringify(c)))
              .join("");
          } else {
            textChunk = JSON.stringify(cAny);
          }
        } else {
          textChunk = String(chunk ?? "");
        }
      } catch (e) {
        textChunk = String(chunk);
      }

      res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("SSE Chat Error:", err);
    res.write(`data: ${JSON.stringify({ error: "Server error" })}\n\n`);
    res.end();
  }
});
