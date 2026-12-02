import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "crm_session";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect("/login?error=no_code");
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect("/login?error=not_configured");
  }

  // Exchange authorization code for tokens
  const tokenResp = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      code,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  const tokenData = await tokenResp.json();
  const accessToken = tokenData.access_token;

  if (!accessToken) {
    // Try parsing error from response body
    return NextResponse.redirect("/login?error=exchange_failed");
  }

  // Get user info from GitHub
  const userInfoResp = await fetch("https://api.github.com/user", {
    headers: { Authorization: `token ${accessToken}` },
  });

  const userInfo = await userInfoResp.json();
  if (!userInfo.email) {
    return NextResponse.redirect("/login?error=no_email");
  }

  // Check if user exists, create if not
  let user = await prisma.user.findUnique({
    where: { email: userInfo.email },
  });

  if (!user) {
    const name = userInfo.name || userInfo.login;
    user = await prisma.user.create({
      data: {
        email: userInfo.email,
        name,
        passwordHash: crypto.randomBytes(32).toString("hex"), // placeholder
        role: "rep" as const,
      },
    });
  }

  // Create session
  const sessionToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await prisma.session.create({
    data: {
      token: sessionToken,
      userId: user.id,
      expiresAt,
    },
  });

  // Set cookie
  const res = NextResponse.redirect("/");
  res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return res;
}