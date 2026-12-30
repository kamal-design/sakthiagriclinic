import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AppRole,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";

const LoginSchema = z.object({
  phoneWhatsapp: z.string().regex(/^[6-9]\d{9}$/, "Enter valid 10-digit WhatsApp mobile number"),
  fullName: z.string().min(2).max(120).optional(),
  mode: z.enum(["FARMER", "STAFF"]).default("FARMER"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const { phoneWhatsapp, fullName, mode } = parsed.data;
    let user = await prisma.user.findUnique({
      where: { phoneWhatsapp },
    });

    if (mode === "STAFF") {
      if (!user || user.role === "FARMER") {
        return NextResponse.json(
          { error: "No staff account found for this mobile number." },
          { status: 403 }
        );
      }
    } else if (!user) {
      user = await prisma.user.create({
        data: {
          role: "FARMER",
          fullName: fullName?.trim() || `Farmer ${phoneWhatsapp.slice(-4)}`,
          phoneWhatsapp,
          preferredLocale: "ta",
        },
      });
    }

    const token = await signSessionToken({
      userId: user.id,
      role: user.role as AppRole,
      fullName: user.fullName,
      phoneWhatsapp: user.phoneWhatsapp,
    });

    const res = NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        role: user.role,
        fullName: user.fullName,
        phoneWhatsapp: user.phoneWhatsapp,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
