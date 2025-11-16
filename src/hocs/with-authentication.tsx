// Higher Order Component para autenticação

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

const WithAuthentication = async ({
  children,
  mustHaveClinic = false,
}: {
  children: React.ReactNode;
  mustHaveClinic?: boolean;
}) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // 1. Usuário precisa estar logado
  if (!session?.user) {
    redirect("/authentication");
  }

  // 2. Se a rota exige clínica mas o usuário não tem uma
  if (mustHaveClinic && !session.user.clinic) {
    redirect("/clinic-form");
  }

  return children;
};

export default WithAuthentication;
