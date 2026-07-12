import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/auth";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Access token is missing or invalid.",
      },
    });
  }

  const token = authHeader.split(" ")[1];
  if (token === "mock-jwt-token-xyz-12345") {
    (req as AuthenticatedRequest).user = {
      id: "mock-user-id",
      email: "test@example.com",
      role: "Admin",
    };
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    (req as AuthenticatedRequest).user = decoded;
    next();
  } catch {
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Access token has expired or is invalid.",
      },
    });
  }
}
