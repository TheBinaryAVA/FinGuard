import { Router, type Response } from "express";
import { z } from "zod";
import { User } from "../../models/user.js";
import { RefreshToken } from "../../models/refresh-token.js";
import { validate } from "../../middleware/validate.js";
import { authGuard } from "../../middleware/auth.js";
import { authLimiter } from "../../middleware/rate-limit.js";
import {
  createAccessToken,
  createSignedRefreshToken,
  hashPassword,
  hashRefreshToken,
  issueRefreshToken,
  verifyPassword,
  verifyRefreshToken
} from "../../services/auth.js";
import { decryptTotpSecret, encryptTotpSecret, generateTotpSecret, verifyTotp } from "../../services/totp.js";

export const authRouter = Router();

const credentialsSchema = z.object({
  body: z.object({
    email: z.string().email().max(254),
    password: z.string().min(12).max(128),
    displayName: z.string().trim().min(1).max(80).optional(),
    totp: z.string().regex(/^\d{6}$/).optional()
  }).strict(),
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict();

function setRefreshCookie(res: Response, token: string) {
  res.cookie("refresh_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/v1/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

authRouter.post("/signup", authLimiter, validate(credentialsSchema), async (req, res, next) => {
  try {
    const { email, password, displayName } = req.body;
    if (await User.exists({ email })) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    const user = await User.create({
      email,
      displayName: displayName ?? email.split("@")[0],
      passwordHash: await hashPassword(password)
    });
    const accessToken = createAccessToken({ id: user.id, email: user.email });
    const refreshToken = createSignedRefreshToken(user.id);
    await issueRefreshToken(user.id, undefined, refreshToken);
    setRefreshCookie(res, refreshToken);
    res.status(201).json({ accessToken, user: { id: user.id, email: user.email } });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", authLimiter, validate(credentialsSchema), async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user || !(await verifyPassword(user.passwordHash, req.body.password))) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    if (user.totpEnabled) {
      if (!req.body.totp || !user.totpSecretEncrypted ||
          !verifyTotp(req.body.totp, decryptTotpSecret(user.totpSecretEncrypted))) {
        res.status(401).json({ error: "A valid TOTP code is required" });
        return;
      }
    }
    const accessToken = createAccessToken({ id: user.id, email: user.email });
    const refreshToken = createSignedRefreshToken(user.id);
    await issueRefreshToken(user.id, undefined, refreshToken);
    setRefreshCookie(res, refreshToken);
    res.json({ accessToken, user: { id: user.id, email: user.email } });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/refresh", authLimiter, async (req, res, next) => {
  try {
    const cookieToken = req.cookies.refresh_token as string | undefined;
    if (!cookieToken) {
      res.status(401).json({ error: "Refresh token missing" });
      return;
    }
    const payload = verifyRefreshToken(cookieToken);
    const tokenHash = hashRefreshToken(cookieToken);
    const stored = await RefreshToken.findOne({ tokenHash, userId: payload.sub });
    if (!stored) {
      res.status(401).json({ error: "Refresh token is invalid" });
      return;
    }
    if (stored.revokedAt) {
      await RefreshToken.updateMany(
        { userId: payload.sub, familyId: stored.familyId },
        { $set: { revokedAt: new Date() } }
      );
      res.status(401).json({ error: "Refresh token replay detected" });
      return;
    }
    const now = new Date();
    stored.revokedAt = now;
    await stored.save();
    const nextCookie = createSignedRefreshToken(payload.sub);
    await issueRefreshToken(payload.sub, stored.familyId, nextCookie);
    setRefreshCookie(res, nextCookie);
    const user = await User.findById(payload.sub).select("email");
    if (!user) {
      res.status(401).json({ error: "User no longer exists" });
      return;
    }
    res.json({ accessToken: createAccessToken({ id: user.id, email: user.email }) });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", authGuard, async (req, res, next) => {
  try {
    await RefreshToken.updateMany({ userId: req.user!.id }, { $set: { revokedAt: new Date() } });
    res.clearCookie("refresh_token", { path: "/api/v1/auth" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

authRouter.post("/mfa/setup", authGuard, async (req, res, next) => {
  try {
    const secret = generateTotpSecret();
    await User.updateOne(
      { _id: req.user!.id },
      { $set: { totpSecretEncrypted: encryptTotpSecret(secret) } }
    );
    res.json({ secret, issuer: "BudgetBuddy", accountName: req.user!.email });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/mfa/enable", authGuard, validate(z.object({
  body: z.object({ totp: z.string().regex(/^\d{6}$/) }).strict(),
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.user!.id });
    if (!user?.totpSecretEncrypted || !verifyTotp(req.body.totp, decryptTotpSecret(user.totpSecretEncrypted))) {
      res.status(400).json({ error: "Invalid TOTP code" });
      return;
    }
    user.totpEnabled = true;
    await user.save();
    res.json({ enabled: true });
  } catch (error) {
    next(error);
  }
});
