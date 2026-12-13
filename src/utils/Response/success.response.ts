import { Response } from "express";

interface SuccessResponseParams<T = unknown> {
  res: Response;
  status?: number;
  message?: string;
  data?: T;
}

export const successResponse = <T = unknown>({
  res,
  status = 200,
  message = "done",
  data = undefined,
}: SuccessResponseParams<T>): Response => {
  return res.status(status).json({ message, data });
};

export const createSuccessResponse = <T = unknown>({
  res,
  status = 201,
  message = "done",
  data = undefined,
}: SuccessResponseParams<T>): Response => {
  return res.status(status).json({ message, data });
};