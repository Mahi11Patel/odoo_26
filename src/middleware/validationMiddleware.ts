import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodIssue } from "zod";

export function validationMiddleware(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errorMsg = result.error.issues
        .map((err: ZodIssue) => `${err.path.join(".")}: ${err.message}`)
        .join("; ");
      
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: `Validation failed: ${errorMsg}`,
        },
      });
    }
    
    // Store parsed data back in request body (so we get correctly parsed types)
    req.body = result.data;
    next();
  };
}
