import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { patientsTable } from "@/db/schema";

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

    const patients = await db
      .select()
      .from(patientsTable)
      .where(eq(patientsTable.clinicId, clinicId));

    return NextResponse.json(patients);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erro ao listar pacientes" }, { status: 500 });
  }
}
