import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { comparePassword, generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/auth";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class AuthController {
  public static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user || !comparePassword(password, user.passwordHash)) {
        return res.status(401).json({
          error: {
            code: "UNAUTHORIZED",
            message: "Invalid email or password.",
          },
        });
      }

      const tokenPayload = { id: user.id, email: user.email, role: user.role };
      const token = generateAccessToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      // Return both frontend format (token, user: {name, email}) and full data
      return res.status(200).json({
        token,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          departmentId: user.departmentId,
          xpTotal: user.xpTotal,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "An error occurred during login.",
        },
      });
    }
  }

  public static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({
          error: {
            code: "BAD_REQUEST",
            message: "Refresh token is required.",
          },
        });
      }

      try {
        const decoded = verifyRefreshToken(refreshToken);
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
        });

        if (!user) {
          return res.status(401).json({
            error: {
              code: "UNAUTHORIZED",
              message: "User not found.",
            },
          });
        }

        const tokenPayload = { id: user.id, email: user.email, role: user.role };
        const token = generateAccessToken(tokenPayload);
        const nextRefreshToken = generateRefreshToken(tokenPayload);

        return res.status(200).json({
          token,
          refreshToken: nextRefreshToken,
        });
      } catch (err) {
        return res.status(401).json({
          error: {
            code: "UNAUTHORIZED",
            message: "Invalid or expired refresh token.",
          },
        });
      }
    } catch (error) {
      console.error("Refresh token error:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "An error occurred during token refresh.",
        },
      });
    }
  }

  public static async logout(req: Request, res: Response) {
    // JWT logout is client-side, just return success
    return res.status(200).json({ success: true, message: "Logged out successfully." });
  }

  public static async me(req: AuthenticatedRequest, res: Response) {
    try {
      const tokenUser = req.user;
      if (!tokenUser) {
        return res.status(401).json({
          error: {
            code: "UNAUTHORIZED",
            message: "Not authenticated.",
          },
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: tokenUser.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          departmentId: true,
          xpTotal: true,
          createdAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          error: {
            code: "NOT_FOUND",
            message: "User not found.",
          },
        });
      }

      return res.status(200).json({ user });
    } catch (error) {
      console.error("GET me error:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "An error occurred while retrieving user details.",
        },
      });
    }
  }
}
