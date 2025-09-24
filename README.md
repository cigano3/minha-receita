# Cozinhe Comigo

Gera receitas personalizadas com IA, planos (FREE, DAY_PASS, MONTHLY, YEARLY), limites diários, PDF com marca d'água/forense, pagamentos Stripe, anti-scraping e analytics.

## Stack
- Next.js 14 (App Router) + TS + Tailwind
- Prisma + PostgreSQL
- NextAuth (Email/Google)
- Stripe
- OpenAI
- Redis (rate limit)
- pdfkit
- hCaptcha

## Requisitos
- Node 20+
- Docker + Docker Compose

## Configuração
1. Crie um arquivo `.env` e preencha:
```
DATABASE_URL=postgresql://postgres:cHdbf9OMZtXSBIBN@db.lhhshwluqvgvltwpqwfz.supabase.co:5432/postgres
NEXTAUTH_SECRET=
NEXTAUTH_URL=
OPENAI_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_DAY_PASS=
STRIPE_PRICE_MONTHLY=price_XXXXXXXX
STRIPE_PRICE_YEARLY=
REDIS_URL=
HCAPTCHA_SECRET=
NEXT_PUBLIC_HCAPTCHA_SITEKEY=
AFF_SHOPEE=
AFF_AMAZON=
FORENSICS_SECRET=
```

2. Suba banco e redis:
```
docker compose up -d db redis
```

3. Instale deps e migre o banco:
```
npm i
npx prisma migrate dev --name init
```

4. Seed (opcional):
```
npm run ts-node -- scripts/seed.ts
```

5. Dev:
```
npm run dev
```

## Produção com Docker
```
docker compose up -d --build app
```
Saúde: `http://localhost:3000/api/health`

## Testes
- Playwright E2E: ajustar testes em `tests/` (pendente ampliar cenários).

## Pastas
- `src/app` páginas e APIs
- `src/lib` IA, pagamentos, segurança, pricing, analytics, etc.
- `prisma/` schema
- `scripts/seed.ts` seed

## Notas
- Rate limit via Redis
- Captcha via hCaptcha
- PDF via pdfkit (retorna data URL)
