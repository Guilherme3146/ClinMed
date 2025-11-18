"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  X,
  Calendar,
  User,
  Stethoscope,
  Loader2,
} from "lucide-react";

interface AIAssistantProps {
  clinicId: string;
  userId: string; // Mantido, caso necessário para outras lógicas futuras
}

export function AIAssistant({ clinicId }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  // 💡 activeTab, messages, input, sendMessage removidos
  const [loading, setLoading] = useState(false);

  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);

  // Dados do formulário
  const [doctorId, setDoctorId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");

  // Resultados
  const [result, setResult] = useState<any>(null);

  // ================================
  // 🔥 CARREGA MÉDICOS E PACIENTES
  // ================================
  useEffect(() => {
    if (!clinicId) return;

    const loadData = async () => {
      try {
        const [doctorsRes, patientsRes] = await Promise.all([
          fetch(`/api/doctors?clinicId=${clinicId}`),
          fetch(`/api/patients?clinicId=${clinicId}`),
        ]);

        setDoctors(await doctorsRes.json());
        setPatients(await patientsRes.json());
      } catch (err) {
        console.error("Erro ao carregar médicos/pacientes:", err);
      }
    };

    loadData();
  }, [clinicId]);

  const handleSuggest = async () => {
    if (!doctorId || !patientId) {
      alert("Selecione o médico e o paciente");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // 💡 Chamada ao endpoint de sugestão de horário
      const response = await fetch("/api/appointments/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId,
          doctorId,
          patientId,
          preferredDate: preferredDate || undefined,
          preferredTimeSlot: preferredTimeSlot || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
      } else {
        alert("Erro: " + data.error);
      }
    } catch (error) {
      console.error("Erro ao buscar sugestões:", error);
      alert("Erro ao buscar sugestões. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAppointment = async (slot: any) => {
    const confirmed = confirm(
      `Confirmar agendamento para ${new Date(slot.start).toLocaleString("pt-BR")} com o ID do paciente ${patientId} e do médico ${doctorId} ?`
    );

    if (confirmed) {
        setLoading(true);
        try {
            // Chamada ao endpoint de confirmação
            const response = await fetch("/api/appointments/confirm", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    clinicId: clinicId, 
                    patientId: patientId,
                    doctorId: doctorId,
                    startTime: slot.start, 
                    endTime: slot.end,     
                }),
            });

            const data = await response.json();

            if (data.success) {
                alert("✅ Agendamento marcado com sucesso! A lista será atualizada.");
                setIsOpen(false);
                setResult(null); 
            } else {
                alert("❌ Erro ao marcar agendamento: " + (data.error || "Erro desconhecido."));
            }

        } catch (error) {
            console.error("Erro na confirmação do agendamento:", error);
            alert("Erro de rede. Não foi possível confirmar o agendamento.");
        } finally {
            setLoading(false);
        }
    }
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return {
      date: date.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
      }),
      time: date.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  return (
    <>
      {/* Botão Flutuante */}
      <button
        onClick={() => setIsOpen(true)}
        // 🚨 NOVO GRADIENTE: Cor principal #6141e6 (oklch)
        className="fixed bottom-6 right-6 bg-gradient-to-r from-[#6141e6] to-[#A080F0] hover:from-[#5131D6] hover:to-[#9070E0] text-white rounded-full p-4 shadow-2xl z-50 group"
      >
        <Sparkles className="w-6 h-6" />
      </button>

      {/* Sidebar */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div className="fixed top-0 right-0 h-full w-full md:w-[480px] bg-white shadow-2xl z-50">
            {/* Header */}
            {/* 🚨 NOVO GRADIENTE: Cor principal #6141e6 (oklch) */}
            <div className="bg-gradient-to-r from-[#6141e6] to-[#A080F0] text-white p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Sparkles className="w-6 h-6" />
                  Assistente de Sugestão IA
                </h2>

                <button
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-white/20 rounded-full p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-2">
                {/* 🚨 NOVO TEXTO: Cor principal #6141e6 (oklch) */}
                <div className="flex-1 py-2 px-4 rounded-lg font-medium bg-white text-[#6141e6]">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Sugerir Horário
                </div>
              </div>
            </div>

            {/* Content - Apenas Sugestão */}
            <div className="h-[calc(100vh-180px)] overflow-y-auto p-6">
              <div className="space-y-6">
                {!result && (
                  <>
                    {/* MÉDICOS */}
                    <div>
                      <label className="block mb-1 text-sm font-medium">
                        <Stethoscope className="w-4 h-4 inline mr-1" /> Médico
                      </label>
                      <select
                        value={doctorId}
                        onChange={(e) => setDoctorId(e.target.value)}
                        className="w-full border px-4 py-2 rounded-lg"
                      >
                        <option value="">Selecione...</option>
                        {doctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} — {doc.specialty}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* PACIENTES */}
                    <div>
                      <label className="block mb-1 text-sm font-medium">
                        <User className="w-4 h-4 inline mr-1" /> Paciente
                      </label>
                      <select
                        value={patientId}
                        onChange={(e) => setPatientId(e.target.value)}
                        className="w-full border px-4 py-2 rounded-lg"
                      >
                        <option value="">Selecione...</option>
                        {patients.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* PREFERÊNCIAS */}
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-3">
                        Preferências (opcional)
                      </h3>

                      <div className="space-y-3">
                        <div>
                          <label className="block mb-1 text-sm font-medium">
                            Data Preferida
                          </label>
                          <input
                            type="date"
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                            className="w-full border px-4 py-2 rounded-lg"
                          />
                        </div>

                        <div>
                          <label className="block mb-1 text-sm font-medium">
                            Turno Preferido
                          </label>
                          <select
                            value={preferredTimeSlot}
                            onChange={(e) =>
                              setPreferredTimeSlot(e.target.value)
                            }
                            className="w-full border px-4 py-2 rounded-lg"
                          >
                            <option value="">Qualquer</option>
                            <option value="morning">Manhã</option>
                            <option value="afternoon">Tarde</option>
                            <option value="evening">Noite</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleSuggest}
                      disabled={loading || !doctorId || !patientId}
                      className="w-full bg-[#6141e6] text-white py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-[#5131D6] transition-colors"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Analisando...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          Sugerir horários
                        </>
                      )}
                    </button>
                  </>
                )}

                {result && (
                  <div className="space-y-4">
                    <button
                      onClick={() => setResult(null)}
                      className="text-[#6141e6] font-medium"
                    >
                      ← Nova consulta
                    </button>

                    <div className="bg-[#f0f0ff] p-4 rounded-lg border border-[#d0d0f0]">
                      <h3 className="font-semibold text-purple-900 mb-2">
                        ✨ Análise da IA
                      </h3>
                      <p className="text-sm whitespace-pre-line">
                        {result.aiAnalysis}
                      </p>
                    </div>

                    {result.suggestedSlots.map((slot: any, index: number) => {
                      const { date, time } = formatDateTime(slot.start);

                      return (
                        <div
                          key={index}
                          className="border p-4 rounded-lg cursor-pointer hover:bg-[#f0f0ff]"
                          onClick={() => handleConfirmAppointment(slot)}
                        >
                          <p className="font-semibold">{date}</p>
                          {/* 🚨 NOVO TEXTO: Cor principal #6141e6 (oklch) */}
                          <p className="text-[#6141e6] font-medium">
                            {time}
                          </p>
                          {index === 0 && (
                            <span 
                              // 🚨 NOVO FUNDO: Cor principal #6141e6 (oklch)
                              className="text-xs bg-[#6141e6] text-white px-2 py-1 rounded-full"
                            >
                              Melhor opção
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}