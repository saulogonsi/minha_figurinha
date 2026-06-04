# Minha Figurinha

Marketplace digital para compra, venda e negociação de figurinhas da Copa do Mundo 2026.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS |
| Backend | Laravel 11 + PHP 8.4 + MySQL 8 + Sanctum |
| Infra | Docker + Docker Compose + Nginx + Redis |

## Início rápido

```bash
# 1. Subir o ambiente (MySQL, Redis, PHP, Nginx)
make up

# 2. Instalar dependências
make install

# 3. Migrations + seed
make fresh

# 4. Frontend em modo dev
npm run dev
```

**URLs:**
- Frontend → http://localhost:5173
- API → http://localhost:8000/api

## Credenciais de teste

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Comprador | comprador@teste.com | 123456 |
| Vendedor | vendedor@teste.com | 123456 |
| Admin | admin@teste.com | 123456 |

## Comandos Make

```bash
make up        # Sobe o ambiente local
make down      # Derruba containers
make migrate   # Roda migrations
make seed      # Roda seeders
make fresh     # Reset + seed
make install   # Instala composer + npm
make db        # Acesso ao MySQL
make thinker   # Laravel Tinker
make shell     # Shell do container PHP
make lint      # ESLint no frontend
make send      # Commit + push (pede mensagem)
make deploy    # Deploy em produção
```

## Estrutura

```
/
├── backend/          Laravel API REST
├── pages/            Páginas React (buyer, seller, admin)
├── components/       Componentes reutilizáveis + ui/
├── services/         Chamadas à API (axios)
├── hooks/            Hooks customizados
├── utils/            Formatadores e helpers
├── types/            Tipos TypeScript
└── docker/           Dockerfiles e configs Nginx
```

## Padrão de desenvolvimento

Siga as regras definidas no `CLAUDE.md`. **Nunca commitar sem instrução explícita.**
