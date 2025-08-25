// src/app/api/clienti/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nome, telefono } = body;

    if (!nome || !telefono) {
      return NextResponse.json({ error: "Nome e telefono sono obbligatori" }, { status: 400 });
    }

    console.log("📥 Dati ricevuti:", body);

    const nuovoCliente = await prisma.cliente.create({
      data: { nome, telefono },
    });

    console.log("✅ Cliente creato:", nuovoCliente);

    return NextResponse.json(nuovoCliente, { status: 201 });
  } catch (error: any) {
    console.error("❌ Errore API /api/clienti:", error);
    return NextResponse.json({ error: "Errore durante la creazione del cliente" }, { status: 500 });
  }
}
