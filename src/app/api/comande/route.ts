// src/app/api/comande/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { clienteId, items } = await req.json();

    const comanda = await prisma.comanda.create({
      data: {
        clienteId: Number(clienteId),
        stato: "attesa",
        items: {
          create: items,
        },
      },
      include: { items: true },
    });

    return NextResponse.json(comanda);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Errore nella creazione della comanda" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);

    const comande = await prisma.comanda.findMany({
      where: { createdAt: { gte: oggi } },
      include: { cliente: true, items: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(comande);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Errore nel recupero delle comande" }, { status: 500 });
  }
}
