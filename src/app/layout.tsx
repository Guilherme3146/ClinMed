import "./globals.css";

import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { headers } from "next/headers";

import { Toaster } from "@/components/ui/sonner";
import { ReactQueryProvider } from "@/providers/react-query";
import { AIAssistant } from "@/components/ai-assistent";
import { auth } from "@/lib/auth";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClinMed",
  description: "ClinMed - Agendamento clínico rápido e fácil",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Better Auth: usa api.getSession()
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <html lang="pt-BR">
      <body className={`${manrope.variable} antialiased`}>
        <ReactQueryProvider>
          <NuqsAdapter>{children}</NuqsAdapter>
        </ReactQueryProvider>
        
        <Toaster position="bottom-center" richColors theme="light" />
        
        {/* Assistente IA - Disponível em todas as páginas quando usuário estiver logado */}
        {session?.user?.clinic?.id && (
          <AIAssistant 
            clinicId={session.user.clinic.id} 
            userId={session.user.id}
          />
        )}
      </body>
    </html>
  );
}