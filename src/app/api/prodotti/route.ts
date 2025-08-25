import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const prodotti = await prisma.prodotto.findMany();
    console.log(prodotti);
    return NextResponse.json(prodotti);
  } catch (error) {
    return NextResponse.json({ message: "Errore nel caricamento dei prodotti" }, { status: 500 });
  }
}
