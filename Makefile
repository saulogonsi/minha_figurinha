# ──────────────────────────────────────────────────
#  Minha Figurinha — Makefile
# ──────────────────────────────────────────────────

DC      = docker compose
APP     = $(DC) exec app
ARTISAN = $(APP) php artisan

.PHONY: up up-prod down migrate seed fresh deploy send db thinker shell install lint help

## Sobe o ambiente de desenvolvimento (frontend + backend + db + redis)
up:
	$(DC) down --remove-orphans
	$(DC) up -d
	@echo "✅  Ambiente iniciado!"
	@echo "   Backend → http://localhost:8000"
	@echo "   Frontend → rode 'npm run dev' separadamente"

## Sobe o ambiente de produção
up-prod:
	docker compose -f docker-compose.prod.yml down --remove-orphans
	docker compose -f docker-compose.prod.yml up -d
	@echo "✅  Produção iniciada!"

## Derruba todos os containers
down:
	$(DC) down

## Executa as migrations
migrate:
	$(ARTISAN) migrate --force

## Executa os seeders
seed:
	$(ARTISAN) db:seed

## Reseta o banco e executa seeders
fresh:
	$(ARTISAN) migrate:fresh --seed

## Instala dependências do backend (composer) e frontend (npm)
install:
	$(APP) composer install
	npm install

## Abre o banco de dados no terminal
db:
	$(DC) exec mysql mysql -u figurinhas -psecret figurinhas

## Abre o Laravel Tinker
thinker:
	$(ARTISAN) tinker

## Abre um shell no container da aplicação
shell:
	$(DC) exec app bash

## Executa lint no frontend
lint:
	npm run lint

## Envia código para o repositório (pede comentário, aplica lint)
send:
	@echo ""
	@read -p "💬  Mensagem do commit: " MSG; \
	npm run lint && \
	BRANCH="auto/$$(date +%Y%m%d-%H%M%S)" && \
	git checkout -b $$BRANCH && \
	git add -A && \
	git commit -m "$$MSG" && \
	git push origin $$BRANCH && \
	git checkout main && \
	git merge $$BRANCH && \
	git push origin main && \
	git branch -d $$BRANCH && \
	git push origin --delete $$BRANCH && \
	echo "✅  Código enviado para main!"

## Deploy em produção (git pull + restart containers)
deploy:
	git stash
	git pull origin main
	$(DC) -f docker-compose.prod.yml exec app composer install --no-dev --optimize-autoloader --no-interaction
	$(ARTISAN) migrate --force
	$(ARTISAN) config:cache
	$(ARTISAN) route:cache
	$(ARTISAN) view:clear
	$(ARTISAN) view:cache
	$(ARTISAN) up
	@echo "✅  Deploy concluído!"

## Exibe os comandos disponíveis
help:
	@echo ""
	@echo "  🏆  Minha Figurinha — Comandos"
	@echo ""
	@echo "  make up         Sobe o ambiente local"
	@echo "  make down       Derruba os containers"
	@echo "  make migrate    Executa migrations"
	@echo "  make seed       Executa seeders"
	@echo "  make fresh      Reset + seed"
	@echo "  make install    Instala dependências"
	@echo "  make db         Abre o MySQL"
	@echo "  make thinker    Abre o Tinker"
	@echo "  make shell      Shell do container"
	@echo "  make lint       Lint do frontend"
	@echo "  make send       Commit + push para main"
	@echo "  make deploy     Deploy em produção"
	@echo ""
