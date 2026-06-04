# CLAUDE.md — Minha Figurinha

## Regra principal
**NUNCA crie commits automaticamente.** Aguarde instrução explícita do usuário.

## Idioma
Português brasileiro com acentuação correta. Nomes de variáveis e código em inglês ou português técnico. Comentários apenas quando o "porquê" não for óbvio.

## Stack
- **Backend:** Laravel 11+, PHP 8.4+, MySQL 8, Laravel Sanctum
- **Frontend:** React 19, TypeScript 5+, Vite, Tailwind CSS
- **Infra:** Docker + Docker Compose, Nginx, Redis

## Estrutura do Projeto
```
/
├── backend/          Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Auth/
│   │   │   │   ├── Buyer/
│   │   │   │   ├── Seller/
│   │   │   │   └── Admin/
│   │   │   ├── Requests/
│   │   │   └── Middleware/
│   │   ├── Models/
│   │   └── Services/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/api.php
├── pages/
│   ├── buyer/
│   ├── seller/
│   └── admin/
├── components/
│   └── ui/
├── services/
├── hooks/
├── utils/
├── types/
└── docker/
```

## Comandos Make
```bash
make up        # Sobe o ambiente
make down      # Derruba containers
make migrate   # Executa migrations
make seed      # Executa seeders
make fresh     # Reset + seed
make install   # Instala dependências
make db        # Abre o MySQL
make thinker   # Abre o Tinker
make shell     # Shell do container
make lint      # Lint do frontend
make send      # Commit + push (pede comentário)
make deploy    # Deploy em produção
```

## Convenções de Código

### React
- Apenas componentes funcionais com hooks
- Props tipadas com interfaces TypeScript
- Chamadas à API isoladas em `/services`
- Nunca usar `fetch` direto dentro de componentes

### Laravel
- Controllers retornam JSON consistente: `{ data: ... }` ou `{ message: ... }`
- Usar `FormRequest` para validação
- Lógica de negócio em Services, não em Controllers

## Banco de Dados
Toda tabela deve ter:
```php
$table->id();
$table->timestamps();
$table->softDeletes();
```

Seeders usam `updateOrCreate()` para garantir idempotência.

**Usuários de teste:**
- `admin@teste.com` / `123456`
- `comprador@teste.com` / `123456`
- `vendedor@teste.com` / `123456`
- `admin@admin.com` / `123456`

## UI / UX
- **Cores:** Verde `#009C3B`, Amarelo `#FFDF00`, Azul `#002776`, Branco
- **Tipografia:** Inter ou Poppins
- **Glass design:** `backdrop-blur-md`, `bg-white/10`, bordas `border-white/15`
- **Modais:** Fechar com ESC ou clique fora — obrigatório
- **Toasts:** Ações do usuário geram notificações visíveis por 4 segundos
- **Erros:** Mensagem clara ao usuário, nunca "Erro 500" genérico
- **Loading:** Skeleton screens ou spinners durante carregamento

## Identidade Visual
Tema Copa do Mundo 2026. Fundo escuro (`#001a4a`). Cards com efeito vidro semi-transparente. Gradientes nas cores da bandeira brasileira.
