# IssuerMatch

IssuerMatch helps companies raising capital find investor firms whose mandates fit the deal.

## What it does

Issuers submit structured funding needs. A read-only research agent gathers investor and thesis
evidence, then deterministic Java scoring ranks the top five matches. Analysts review each ranking
before investors see the deal. Investors can ask private questions; only Managing Directors can
pass or submit offers.

## Why it matters

Founders waste time pitching funds that cannot invest in their stage, region, or ticket size.
IssuerMatch checks fit before an introduction and keeps match rationale, review, questions, and offers
in one traceable workflow.

## What it brings

- Mandate-aware rankings based on ticket size, stage, region, risk, track record, and thesis.
- Human approval before deals reach investor feeds.
- Private issuer-investor Q&A and Managing Director-controlled passes and offers.
- Deterministic scoring fallback when the research model is unavailable.

## Stack

Java 21, Spring Boot, Spring AI, Kafka, PostgreSQL 17 with pgvector, React, Vite, and Tailwind.
All demo data is synthetic; IssuerMatch is not affiliated with any company.

## Run locally

Requires Docker and a Supabase project for sign-in. Copy `backend/.env.example` to
`backend/.env`, configure the local values, then run:

```sh
docker compose --env-file backend/.env --profile app up --build
```

Open [http://localhost:5173](http://localhost:5173).

## Checks

```sh
cd backend && ./mvnw test
```

```sh
cd frontend && npm run build
```

Backend tests use fakes and do not call Gemini or Supabase. See [authentication](docs/AUTH.md),
[security](docs/SECURITY.md), and [risk rules](docs/RISK.md).
