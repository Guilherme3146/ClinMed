# 🏥 ClinMed

Sistema de agendamento clínico full stack com inteligência artificial, 
desenvolvido com Next.js, TypeScript e PostgreSQL.

## 🌐 Deploy
https://clinmed-ten.vercel.app

## 📋 Sobre o Projeto

O ClinMed é uma plataforma completa de gestão clínica que permite o 
gerenciamento de médicos, pacientes e agendamentos, com dashboard 
financeiro em tempo real e sugestões inteligentes de atendimento 
geradas por IA.

## ✨ Funcionalidades

### 🔐 Autenticação
- Login e cadastro com e-mail e senha
- Login com Google (OAuth)
- Controle de sessão

### 👨‍⚕️ Médicos
- Cadastro e listagem de médicos
- Gerenciamento de especialidades
- Edição e remoção

### 🧑‍🤝‍🧑 Pacientes
- Cadastro completo de pacientes
- Listagem e busca
- Edição e remoção

### 📅 Agendamentos
- Criação de agendamentos
- Listagem por médico e paciente
- Edição e cancelamento

### 📊 Dashboard
- Receita total e por período
- Total de agendamentos
- Valor médio por atendimento
- Métricas em tempo real

### 🤖 IA — Sugestão de Atendimento
- Sugestões inteligentes geradas com Gemini AI
- Análise do histórico do paciente
- Recomendação de tipo de atendimento

## 🛠️ Tecnologias

### Front-end
- Next.js 14
- TypeScript
- Tailwind CSS
- shadcn/ui
- NextSafeAction

### Back-end
- Next.js API Routes
- Drizzle ORM
- PostgreSQL (Neon)
- Google Gemini AI
- NextAuth (OAuth Google)

## 🚀 Rodando localmente

### Pré-requisitos
- Node.js 18+
- PostgreSQL ou conta no Neon

### Instalação

```bash
git clone https://github.com/Guilherme3146/ClinMed.git
cd ClinMed
npm install
```

### Variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
DATABASE_URL=sua_url_do_postgresql
GOOGLE_CLIENT_ID=seu_google_client_id
GOOGLE_CLIENT_SECRET=seu_google_client_secret
GEMINI_API_KEY=sua_chave_gemini
NEXTAUTH_SECRET=seu_secret
NEXTAUTH_URL=http://localhost:3000
```

### Executar

```bash
npm run dev
```

Acesse: http://localhost:3000

## 👨‍💻 Autor

Desenvolvido por Guilherme Melo
🔗 linkedin.com/in/guilherme-melo-dev
💻 github.com/Guilherme3146
