import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { doctorsTable } from "@/db/schema";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const clinicId = searchParams.get("clinicId");

    if (!clinicId) {
      return NextResponse.json(
        { error: "clinicId é obrigatório" },
        { status: 400 }
      );
    }

    const doctors = await db
      .select()
      .from(doctorsTable)
      .where(eq(doctorsTable.clinicId, clinicId));

    return NextResponse.json(doctors);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erro ao listar médicos" }, { status: 500 });
  }
}
