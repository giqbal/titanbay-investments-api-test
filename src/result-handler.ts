import { z } from "zod";
import {
  ResultHandler,
  ensureHttpError,
  getMessageFromError,
} from "express-zod-api";

export const customResultHandler = new ResultHandler({
  positive: (data) => ({
    schema: data,
    mimeType: "application/json",
  }),
  negative: z.object({
    status: z.literal("error"),
    error: z.string(),
  }),
  handler: ({ error, output, response, logger }) => {
    if (error) {
      const { statusCode } = ensureHttpError(error);
      const message = getMessageFromError(error);
      logger.error(`Error ${statusCode}: ${message}`);
      return void response.status(statusCode).json({
        status: "error",
        error: message,
      });
    }
    response.status(200).json(output);
  },
});

// Result handler for POST endpoints that should return 201 Created
export const createdResultHandler = new ResultHandler({
  positive: (data) => ({
    statusCode: 201,
    schema: data,
    mimeType: "application/json",
  }),
  negative: z.object({
    status: z.literal("error"),
    error: z.string(),
  }),
  handler: ({ error, output, response, logger }) => {
    if (error) {
      const { statusCode } = ensureHttpError(error);
      const message = getMessageFromError(error);
      logger.error(`Error ${statusCode}: ${message}`);
      return void response.status(statusCode).json({
        status: "error",
        error: message,
      });
    }
    response.status(201).json(output);
  },
});
