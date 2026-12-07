# Elden Ring API — Contract & API Testing (Playwright + Zod)

Repositório estruturado com foco em **Quality Assurance (QA)**, validação de contratos e testes funcionais automatizados para a **Elden Ring Public API** (`/ammos` e `/armors`), aplicando **Playwright (`APIRequestContext`)**, **Zod**, **Page Object Model (POM adaptado para APIs)** e **Docker**.

## 🚀 Tecnologias Utilizadas
* **Test Runner & HTTP Client:** Playwright (`@playwright/test` / `APIRequestContext`)
* **Validação de Contrato & Tipagem:** Zod + TypeScript (`superRefine`, schemas genéricos e inferência de tipos)
* **Arquitetura de Testes:** Page Object Model / API Clients (`BaseApiClient`, `AmmosApi`, `ArmorsApi`) + Fixtures customizadas
* **Infraestrutura & CI:** Docker, Docker Compose e GitHub Actions (`.github`)

## 📦 Arquitetura e Organização do Projeto
O projeto separa clientes HTTP, contratos Zod, injeção de dependências via fixtures e suítes especializadas por tipo de validação (`contract` vs. `functional`):

```text
ering-api-playwright/
├── .github/                     # Workflows de integração contínua (CI)
├── tests/
│   ├── api/
│   │   ├── baseApiClient.ts     # Cliente HTTP base (baseUrl, medição de latência e parse Zod)
│   │   ├── ammosApi.ts          # API Object do recurso /ammos
│   │   └── armorsApi.ts         # API Object do recurso /armors
│   ├── fixtures/
│   │   └── api.fixtures.ts      # Injeção de dependências (ammosApi, armorsApi) via test.extend
│   ├── schemas/
│   │   ├── apiResponse.schema.ts # Schemas genéricos de envelope e invariantes (count, total, data)
│   │   ├── ammo.schema.ts       # Contrato de dados e tipos inferidos para /ammos
│   │   └── armor.schema.ts      # Contrato de dados e tipos inferidos para /armors
│   └── specs/
│       ├── contract/
│       │   ├── ammos.contract.spec.ts   # Validação de envelope, tipos e consistência listagem x detalhe
│       │   └── armors.contract.spec.ts  # Validação de contrato para /armors
│       └── functional/
│           ├── ammos.api.spec.ts        # Filtros, paginação, bordas (4xx / página excedente) e latência
│           └── armors.api.spec.ts       # Testes funcionais e de resiliência para /armors
├── .env-example                 # Modelo de variáveis de ambiente (ex.: API_BASE_URL)
├── docker-compose.yml           # Orquestração do ambiente containerizado de testes
├── Dockerfile                   # Imagem isolada com Playwright e dependências
├── playwright.config.ts         # Configuração global do Playwright Test
└── tsconfig.json                # Configuração do TypeScript
```
# ⚙️ Como Rodar o Projeto (Quick Start)
Você pode rodar a suíte localmente com Node.js ou de forma totalmente isolada via Docker Compose.

### 1. Clonar o repositório e configurar variáveis
- ```git clone https://github.com/henriquesagaz/ering-api-playwright.git```
- ```cd ering-api-playwright```
- ```cp .env-example .env```

### 2. Executar os testes
- **Via Docker Compose (recomendado para ambiente isolado):**
```docker compose up --build --abort-on-container-exit* ```
- **Via Node.js localmente:**
```npm ci```
```npx playwright test```
### 3. Executar suítes específicas e visualizar relatórios
**Apenas testes de contrato:**
```npx playwright test tests/specs/contract```

**Apenas testes funcionais:**
```npx playwright test tests/specs/functional```

**Abrir relatório HTML (use --host 0.0.0.0 em ambientes WSL2):**
```npx playwright show-report --host 0.0.0.0 --port 9323```
