// /app/api/appointments/confirm/route.ts

import { revalidatePath } from 'next/cache'; 
import { NextResponse } from 'next/server';

import { db } from '@/db'; // Seu cliente Drizzle
import { appointmentsTable } from '@/db/schema'; // Sua tabela de agendamentos

export async function POST(req: Request) {
    try {
        const { clinicId, patientId, doctorId, startTime, endTime } = await req.json();

        // ----------------------------------------------------
        // 1. VALIDAÇÃO E PREÇO
        // ----------------------------------------------------
        if (!clinicId || !patientId || !doctorId || !startTime || !endTime) {
             return NextResponse.json(
                { success: false, error: "Dados obrigatórios (clinicId, patientId, doctorId, startTime, endTime) ausentes." }, 
                { status: 400 }
             );
        }

        // 💡 BUSCAR O PREÇO DO MÉDICO:
        // No mundo real, você faria uma busca (query) para obter 
        // o appointmentPriceInCents do médico usando o doctorId.
        // Como não temos a função aqui, usaremos um valor mock:
        const priceInCents = 15000; // Exemplo: R$ 150,00

        // ----------------------------------------------------
        // 2. INSERÇÃO REAL NO BANCO DE DADOS (USANDO DRIZZLE)
        // ----------------------------------------------------
        
        const appointmentData = {
            clinicId: clinicId,
            patientId: patientId,
            doctorId: doctorId,
            
            // 🚨 CAMPO OBRIGATÓRIO 1: date (Usamos o início do slot)
            date: new Date(startTime), 
            
            // 🚨 CAMPO OBRIGATÓRIO 2: appointmentPriceInCents
            appointmentPriceInCents: priceInCents, 
            
            // 💡 NOTA: Não existe 'status', 'startTime' e 'endTime' 
            // no seu schema appointmentsTable. Se você precisa delas, 
            // você deve adicionar essas colunas no seu db/schema.ts.
            // Para este exemplo, vamos ADICIONAR APENAS AS OBRIGATÓRIAS.
            // Se startTime e endTime não forem campos no DB, este agendamento é o dia inteiro!
            
            // Se você precisa de startTime/endTime, o seu schema precisa ser AJUSTADO para:
            // startTime: timestamp("start_time").notNull(),
            // endTime: timestamp("end_time").notNull(),
        };

        const result = await db
            .insert(appointmentsTable)
            // O TS agora aceitará porque 'date' e 'appointmentPriceInCents' estão presentes.
            .values(appointmentData)
            .returning({ id: appointmentsTable.id });

        const newAppointmentId = result[0].id;
        
        // ----------------------------------------------------
        // 3. ATUALIZAÇÃO DA PÁGINA DE AGENDAMENTOS (REVALIDAÇÃO)
        // ----------------------------------------------------
        
        // 💡 Revalida o caminho da sua página de agendamentos.
        revalidatePath('/dashboard/appointments'); 


        // ----------------------------------------------------
        // 4. RESPOSTA DE SUCESSO
        // ----------------------------------------------------
        return NextResponse.json({ 
            success: true, 
            message: "Agendamento confirmado e página atualizada.",
            appointmentId: newAppointmentId
        });

    } catch (error) {
        console.error("❌ Erro ao criar agendamento no DB (Drizzle):", error);
        return NextResponse.json(
            { success: false, error: "Falha ao salvar o agendamento no banco de dados." }, 
            { status: 500 }
        );
    }
}