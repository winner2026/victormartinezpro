import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { linkPendingPurchasesToUser } from "@/lib/commerce/entitlements";

export async function POST(req: NextRequest) {
  try {
    const { email, name, role, goal } = await req.json();
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return NextResponse.json({ error: "Email es requerido" }, { status: 400 });
    }

    console.log("[REGISTER] Intentando registrar/login:", normalizedEmail);

    // 1. Verificar si ya existe
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user) {
      console.log("[REGISTER] Usuario existente. Bloqueando re-registro.");
      return NextResponse.json(
        { error: "EMAIL_EXISTS", message: "Este correo ya está registrado." },
        { status: 409 }
      );
    } else {
      console.log("[REGISTER] Creando nuevo usuario...");
      // 2. Crear nuevo usuario con 3 créditos GRATIS
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name,
          role,
          goal,
          credits: 3, // 🎁 REGALO DE BIENVENIDA
          plan: "FREE"
        }
      });
      console.log("[REGISTER] Usuario creado:", user.id);

      // Vincular compras previas como invitado sin bloquear el registro ante fallos recuperables
      try {
        await linkPendingPurchasesToUser(user.id, normalizedEmail);
      } catch (linkErr) {
        console.warn("[REGISTER] Error vinculando compras pendientes:", linkErr);
      }
    }

    // 3. Vincular con Fingerprint (Opcional pero útil para tracking)
    // Intentaremos asociar el fingerprint actual a este usuario si tenemos la lógica lista
    // (Por ahora simplificamos la respuesta)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        credits: user.credits,
        role: user.role
      },
      message: user.credits > 0 ? "¡Tienes 3 análisis grauitos!" : "Has agotado tus créditos gratuitos."
    });

  } catch (error) {
    console.error("[REGISTER] Error:", error);
    return NextResponse.json(
      { error: "Error interno al registrar usuario" },
      { status: 500 }
    );
  }
}
