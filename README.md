<div align="center">

# ⚡ SitePulse AI — Presale Pitch & AI-Visibility Studio

**Інтерактивний B2B SaaS MVP для digital-агентств: автоматизований UX/SEO-зріз, аудит AI-видимості (GEO), детермінований ROI-калькулятор та генерація 6-слайдового White-Label PDF-пітчу за ≤ 60 секунд.**

**Interactive B2B SaaS MVP for digital agencies: automated UX/SEO snapshot, AI-Visibility (GEO) audit, deterministic ROI calculator, and 6-slide White-Label PDF pitch generation in ≤ 60 seconds.**

<p>
  <a href="#uk">🇺🇦 Українська версія</a> •
  <a href="#en">🇬🇧 English Version</a> •
  <a href="https://sitepulse-ai-demo.vercel.app/">🌐 Live Demo</a>
</p>

</div>

---

<a id="uk"></a>

# 🇺🇦 Українська версія

## 📌 Про проєкт

**SitePulse AI — Presale Pitch & AI-Visibility Studio** — це наскрізний pet/portfolio MVP-проєкт, створений у межах повного інженерно-продуктового циклу (**Google AI Professional Certificate | Kharkiv IT Cluster**).

### Яку бізнес-проблему вирішує продукт?

Digital-агентства витрачають **3–5 годин** на ручну підготовку пресейл-аудиту для потенційного клієнта (перевірка сайту, оцінка конкурентів, розрахунок окупності, верстка презентації). **SitePulse AI** скорочує цей цикл до **≤ 60 секунд**, поєднуючи:

1. **UX/SEO-зріз ядра** (швидкість, мобільна адаптація, Schema.org, SSR/SPA).
2. **AI-Visibility Snapshot (GEO)** — перевірка доступності `robots.txt` для AI-ботів (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`) та прогін 5 контрольних комерційних запитів.
3. **Детермінований ROI-калькулятор** — прозорий математичний розрахунок втраченого трафіку, заявок та окупності ретейнера агентства без «LLM-математики».
4. **White-Label PDF-експорт (6 слайдів, A4 Landscape)** — брендована презентація клієнту з логотипом, автоконтрастним бренд-кольором агентства та юридичним дисклеймером.
5. **Внутрішній Sales Talk Track** — шпаргалка для менеджера (хук, відпрацювання заперечень, м'який CTA), яка **суворо ізольована** від клієнтського PDF.

> **Режим поточного репозиторію:** це **100% автономне клієнтське портфоліо-демо** (без реальних API-ключів та платних зовнішніх викликів). Локальний симулятор пайплайну точно відтворює продакшн-логіку, стани, кешування, квоти та безпекові фільтри.

## 🧭 Життєвий цикл проєкту: від ідеї до запуску

Проєкт пройшов повний **Spec-Driven Development** цикл, де кожне архітектурне рішення було верифіковане ще до написання коду.

### 1. Планування та Product Discovery

* **Оцінка 7 концепцій аддонів** за матрицями *Cost-Benefit* та *ICE* з жорстким обмеженням: реалізація силами 1 Full Stack розробника за 2–3 тижні.
* **Обґрунтований півот на основі ринкових даних:**
  * Відмовилися від базового CRO-модуля (пряма конкуренція з безкоштовним Microsoft Clarity) та автофіксів коду (надто високий ризик для MVP v1).
  * Свідомо виключили хайповий `llms.txt` зі скоупу, сфокусувавшись на реальній цінності: `robots.txt` для AI-ботів + 5 контрольних запитів на цитування бренду.
  * Об'єднали два найсильніші модулі в єдиний аддон: **White-Label Pitch + AI-Visibility Generator**.
* **Project Hub (Applied RAG):** сформовано 4 атомарні джерела правди (`PRD`, `Workback Schedule & Risk Register`, `Architecture & ADR`, `Team & Sales FAQ`).

### 2. Аналіз ризиків (Red Teaming & Pre-mortem) та Unit-економіка

До старту розробки план пройшов жорсткий **Adversarial Review**, що дозволило завчасно закрити критичні вразливості:

* **HTTP 504 та таймаути LLM** → перехід у продакшн-архітектурі на асинхронну чергу `audit_jobs` + `Promise.allSettled` із підтримкою статусу **Partial Success** (наприклад, 4 із 5 запитів).
* **Блокування Cloudflare / порожні SPA** → закладено фолбек на Reader/Scraping API (Firecrawl / Jina).
* **OOM-краші важкого Playwright при рендері PDF** → перехід на легкий клієнтський/векторний рендеринг (`jsPDF + html2canvas` у демо; `@react-pdf/renderer` у продакшні) без `window.print()`, який блокується в `iframe`.

| Метрика Unit-економіки (Production Target) | Значення | Механізм захисту маржі |
| ----- | ----- | ----- |
| **Тариф підписки** | `$49 / міс` | Оплата через Stripe + вебхуки |
| **Місячна квота** | `25 звітів / міс` | Атомарний облік у `usage_ledger` з автоповерненням при збої |
| **Цільовий COGS на 1 звіт** | `≤ $0.35` | 24-годинний кеш об'єктивного шару (Search COGS: `$0`) |
| **Цільова валова маржа** | `≥ 80%` | Безкоштовний переекспорт PDF при зміні повзунків ROI (`0` списань) |

### 3. Впровадження та інженерні рішення

* **Жорсткий поділ логіки (Deterministic vs AI):** усі фінансові розрахунки (`src/utils/roi.ts`) та автоконтраст кольорів (`src/utils/color.ts`) виконуються виключно детермінованим кодом із захистом від ділення на нуль, `NaN` та `Infinity`.
* **Безпека та Guardrails (`src/utils/security.ts`):**
  * **SSRF-фільтр:** блокування локальних і приватних адрес (`localhost`, `127.0.0.1`, `169.254.169.254` тощо) із дозволом на безпечні домени `.example`.
  * **Захист від Prompt Injection:** санітизація нотаток менеджера, виявлення підозрілих інструкцій та гарантоване виключення `llms.txt` зі звіту.
  * **Безпека White-Label логотипів:** дозволено лише `PNG/WebP` до `2 МБ`; завантаження `.svg` заблоковано для запобігання XSS.
* **Управління станами та Race Conditions:**
  * Повний життєвий цикл: `Empty` → `Loading` (з покроковим прогресом) → `Success / Partial Success` → `Reset`.
  * **Семантика скасування (Cancel):** при скасуванні на 1-му кроці кредит повертається; на 2–3 кроці застарілі результати відкидаються за `requestId`.
  * **Атомарний Reset:** очищає форму, звіт і повзунки, але **зберігає** White-Label брендинг агентства (`Demo Digital Studio` за замовчуванням) та поточний лічильник квоти.

### 4. Тестування, QA та безпечні демо-кейси (RFC 2606)

* **Юніт-тести (`src/utils/logic.test.ts`):** покривають детерміновану математику ROI (нульові та граничні значення, узгоджене округлення), SSRF/Prompt Injection фільтри, нормалізацію доменів та розрахунок контрасту.
* **3 вбудовані вигадані демо-кейси (`src/data/presets.ts`):** усі компанії, клієнтські домени та домени конкурентів використовують зарезервовану зону `.example` (**RFC 2606**), що повністю виключає будь-які збіги з реальним бізнесом у публічному портфоліо:
  1. 🏥 **Медицина (Київ)** — `opora-clinic.example` *(МедКлініка «Опора»: відкритий `robots.txt`, низька AI-видимість)*.
  2. ☕ **E-commerce (Львів)** — `zernolab-shop.example` *(Каварня «ЗерноЛаб»: заблокований `GPTBot` + проблема SPA-рендерингу)*.
  3. ⚖️ **B2B / Право (Харків)** — `pravovektor.example` *(ЮрБюро «ПравоВектор»: демонстрація статусу `Partial Success` — 4 із 5 запитів)*.
* **Підтримка довільних доменів:** введення будь-якого власного URL генерує зв'язний, реалістичний звіт із коректними типами `Schema.org`.

### 5. Запуск та підготовка до користувачів (Deployment & Onboarding)

* **Деплой:** проєкт опубліковано на **Vercel Hobby** через GitHub CI/CD ([sitepulse-ai-demo.vercel.app](https://sitepulse-ai-demo.vercel.app/)).
* **Онбординг першого користувача (`OnboardingBanner.tsx`):** згортаний привітальний банер із чіткою позначкою демо-режиму та 3 кроками швидкого старту.
* **Прозорість архітектури (`ArchitectureModal.tsx`):** модальне вікно в шапці з описом продакшн-архітектури, unit-економіки та кнопкою скидання демо-квоти.
* **Дисципліна релізу:** закладено 20% технічного буфера, Soft Launch на перших користувачах та чіткий **Cut Scope** (перенесення мультикористувацьких ролей та масових аудитів у Phase 2).

## 🛠 Технологічний стек

| Категорія | Технології | Призначення |
| ----- | ----- | ----- |
| **Frontend Core** | React, TypeScript | Компонентна архітектура та сувора типізація (`src/types/sitepulse.ts`) |
| **Build & Runtime** | Vite, Bun (`bun.lock`) | Швидка збірка, HMR та керування залежностями |
| **Стилізація** | Tailwind CSS, PostCSS, шрифт Inter (кирилиця) | Сучасний B2B SaaS UI, адаптивність для десктопу та планшета |
| **Експорт PDF** | `jsPDF` + `html2canvas` | Генерація 6-слайдового A4 Landscape White-Label PDF прямо у браузері |
| **Тестування** | Unit Tests (`src/utils/logic.test.ts`) | Перевірка бізнес-логіки ROI, безпеки та парсингу |
| **Хостинг / CI** | GitHub + Vercel | Автоматичний деплой публічного демо |
| **AI & Planning** | Google AI Studio, Gemini, NotebookLM (RAG) | Прототипування, Red Teaming, Spec-Driven Development |

## 📂 Структура проєкту

```text
sitepulse-ai-demo/
├── .env.example                     # Шаблон змінних середовища (для майбутнього prod)
├── index.html                       # Точка входу HTML та підключення кириличних шрифтів
├── package.json                     # Залежності та скрипти проєкту
├── tsconfig.json                    # Конфігурація TypeScript
├── vite.config.ts                   # Конфігурація збірки Vite
└── src/
    ├── main.tsx                     # Ініціалізація React-додатка
    ├── App.tsx                      # Головний оркестратор станів, квоти, кешу та Cancel/Reset
    ├── index.css                    # Глобальні стилі та директиви Tailwind
    ├── components/
    │   ├── OnboardingBanner.tsx     # Привітальний онбординг-банер для першого користувача
    │   ├── ArchitectureModal.tsx    # Модалка «Про архітектуру MVP» та Unit-економіка
    │   ├── SidebarPanel.tsx         # White-Label налаштування, 3 .example пресети, форма та валідація
    │   ├── PipelineLoader.tsx       # Покрокова анімація пайплайну з кнопкою «Скасувати»
    │   ├── AuditResultsView.tsx     # Права панель: клієнтський звіт + ізольований Sales Talk Track
    │   ├── RoiCalculator.tsx        # Інтерактивний детермінований ROI-калькулятор (5 повзунків)
    │   ├── PdfPreviewModal.tsx      # Прев'ю 6 слайдів і кнопка завантаження PDF
    │   └── pdf/
    │       └── PdfSlides.tsx        # Фіксована верстка 6 слайдів A4 Landscape для експорту
    ├── data/
    │   └── presets.ts               # 3 вигадані демо-кейси (.example, RFC 2606)
    ├── types/
    │   └── sitepulse.ts             # TypeScript-інтерфейси доменної моделі
    └── utils/
        ├── reportGenerator.ts       # Локальний генератор звітів під пресети та довільні URL
        ├── roi.ts                   # Детерміновані формули ROI із захистом від NaN/Infinity
        ├── security.ts              # SSRF-фільтр, Prompt Injection санітизація, перевірка файлів
        ├── color.ts                 # Автоматичний розрахунок контрасту бренд-кольору
        └── logic.test.ts            # Юніт-тести ключової бізнес-логіки та безпеки
```

## 🚀 Швидкий старт (Локальний запуск)

### Передумови

* **Bun** (рекомендовано, оскільки репозиторій містить `bun.lock`) або **Node.js 18+**.

### Встановлення та запуск

```bash
# 1. Клонуйте репозиторій
git clone https://github.com/stanislavnemch/sitepulse-ai-demo.git
cd sitepulse-ai-demo

# 2. Встановіть залежності
bun install
# або: npm install

# 3. Запустіть dev-сервер
bun run dev
# або: npm run dev

# 4. Запуск тестів бізнес-логіки
bun test
# або: npm test

# 5. Збірка для продакшну
bun run build
# або: npm run build
```

---

<a id="en"></a>

# 🇬🇧 English Version

## 📌 About the Project

**SitePulse AI — Presale Pitch & AI-Visibility Studio** is an end-to-end B2B SaaS portfolio MVP built through a complete product & engineering lifecycle (**Google AI Professional Certificate | Kharkiv IT Cluster**).

### What Business Problem Does It Solve?

Digital agencies spend **3–5 hours** manually preparing a presale audit for a prospective client (site checks, competitor research, ROI estimation, slide deck formatting). **SitePulse AI** compresses this workflow to **≤ 60 seconds**, combining:

1. **Core UX/SEO Snapshot** (speed, mobile readiness, Schema.org, SSR/SPA rendering).
2. **AI-Visibility Snapshot (GEO)** — `robots.txt` access verification for AI crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`) + 5 commercial benchmark queries.
3. **Deterministic ROI Calculator** — transparent, code-driven math for traffic/revenue opportunity and agency retainer payback (zero LLM math).
4. **White-Label PDF Export (6 Slides, A4 Landscape)** — client-ready branded deck with agency logo, auto-contrast brand color, and legal disclaimer.
5. **Internal Sales Talk Track** — agency-only call script (hook, objection handling, soft CTA) **strictly isolated** from the client PDF.

> **Current Repository Mode:** This is a **100% autonomous client-side portfolio demo** (no live API keys, no paid external requests). A local pipeline simulator faithfully reproduces production states, caching, quotas, and security guardrails.

## 🧭 Product Lifecycle: From Discovery to Launch

The project followed a **Spec-Driven Development** workflow where every architectural and business decision was stress-tested before writing code.

### 1. Planning & Product Discovery

* **Evaluated 7 add-on concepts** using *Cost-Benefit* and *ICE* scoring under a strict constraint: buildable by 1 Full Stack developer in 2–3 weeks.
* **Data-Driven Product Pivot:**
  * Excluded basic CRO (direct competition with free Microsoft Clarity) and automated code-fixing agents (excessive risk for MVP v1).
  * Deliberately excluded the hyped `llms.txt` from scope, focusing on real agency value: AI-bot `robots.txt` checks + 5 real-world brand citation prompts.
  * Merged the two highest-scoring ideas into one hybrid add-on: **White-Label Pitch & AI-Visibility Generator**.
* **Project Hub (Applied RAG):** maintained 4 atomic Single-Source-of-Truth documents (`PRD`, `Workback Schedule & Risk Register`, `Architecture & ADR`, `Team & Sales FAQ`).

### 2. Risk Analysis (Red Teaming & Pre-mortem) & Unit Economics

Before coding, the plan underwent an **Adversarial Review** that surfaced and mitigated critical failure modes:

* **HTTP 504 & LLM Timeouts** → production blueprint uses an async `audit_jobs` queue + `Promise.allSettled` with explicit **Partial Success** support (e.g., 4 of 5 queries).
* **Cloudflare Blocks / Empty SPAs** → Reader/Scraping API fallback (Firecrawl / Jina) designed into the pipeline.
* **Playwright OOM Crashes** → replaced headless Chromium with lightweight rendering (`jsPDF + html2canvas` in demo; `@react-pdf/renderer` in production), avoiding `window.print()` which fails inside iframes.

| Unit Economics Metric (Production Target) | Target | Margin Protection Mechanism |
| ----- | ----- | ----- |
| **Subscription Tier** | `$49 / mo` | Stripe Checkout + Webhooks |
| **Monthly Quota** | `25 reports / mo` | Atomic `usage_ledger` with auto-refund on failure |
| **Target COGS per Report** | `≤ $0.35` | 24h objective-layer domain cache (Search COGS: `$0`) |
| **Target Gross Margin** | `≥ 80%` | Free PDF re-exports when adjusting ROI sliders (`0` credits) |

### 3. Implementation & Engineering Decisions

* **Strict Logic Separation (Deterministic vs. AI):** all financial projections (`src/utils/roi.ts`) and color contrast calculations (`src/utils/color.ts`) run in deterministic TypeScript with full protection against division by zero, `NaN`, and `Infinity`.
* **Security & Guardrails (`src/utils/security.ts`):**
  * **SSRF Filter:** blocks local and private network addresses (`localhost`, `127.0.0.1`, `169.254.169.254`, etc.) while allowing safe `.example` domains.
  * **Prompt Injection Defense:** sanitizes manager notes, flags suspicious directives, and guarantees `llms.txt` never leaks into generated reports.
  * **White-Label Asset Security:** restricts logo uploads to `PNG/WebP` up to `2 MB`; blocks `.svg` uploads to prevent XSS.
* **State Lifecycle & Race Conditions:**
  * Full state machine: `Empty` → `Loading` (step-by-step progress) → `Success / Partial Success` → `Reset`.
  * **Cancel Semantics:** canceling at Step 1 refunds the credit; canceling at Steps 2–3 discards stale responses via `requestId`.
  * **Atomic Reset:** clears form fields, previous report, and ROI sliders while **preserving** agency White-Label branding (`Demo Digital Studio` by default) and the current quota counter.

### 4. Testing, QA & Safe Demo Presets (RFC 2606)

* **Unit Tests (`src/utils/logic.test.ts`):** validates deterministic ROI math (zero/edge values, consistent rounding), SSRF & Prompt Injection filters, domain normalization, and color contrast.
* **3 Built-in Fictional Demo Cases (`src/data/presets.ts`):** all demo companies, client URLs, and competitor domains use the reserved `.example` TLD (**RFC 2606**) to completely eliminate any overlap with real-world businesses:
  1. 🏥 **Healthcare (Kyiv)** — `opora-clinic.example` *(MedClinic "Opora": open `robots.txt`, low AI visibility)*.
  2. ☕ **E-commerce (Lviv)** — `zernolab-shop.example` *(Coffee Roastery "ZernoLab": blocked `GPTBot` + SPA rendering issue)*.
  3. ⚖️ **B2B / Legal (Kharkiv)** — `pravovektor.example` *(Law Firm "PravoVektor": demonstrates `Partial Success` — 4 of 5 queries)*.
* **Custom Domain Support:** entering any custom URL dynamically generates a coherent report tailored to the input brand, niche, city, and competitors with valid `Schema.org` types.

### 5. Launch & User Readiness (Deployment & Onboarding)

* **Deployment:** live on **Vercel Hobby** via GitHub CI/CD ([sitepulse-ai-demo.vercel.app](https://sitepulse-ai-demo.vercel.app/)).
* **First-Time User Onboarding (`OnboardingBanner.tsx`):** collapsible welcome banner clearly labeling the autonomous demo mode with a 3-step quick-start guide.
* **Architecture Transparency (`ArchitectureModal.tsx`):** header modal detailing the production architecture, unit economics, and a demo quota reset control.
* **Release Discipline:** built with a 20% technical buffer, Soft Launch strategy, and explicit **Cut Scope** (deferring multi-user RBAC and bulk audits to Phase 2).

## 🛠 Tech Stack

| Category | Technologies | Purpose |
| ----- | ----- | ----- |
| **Frontend Core** | React, TypeScript | Component architecture and strict domain typing (`src/types/sitepulse.ts`) |
| **Build & Runtime** | Vite, Bun (`bun.lock`) | Fast bundling, HMR, and dependency management |
| **Styling** | Tailwind CSS, PostCSS, Inter Font (Cyrillic) | Clean B2B SaaS UI, desktop & tablet responsiveness |
| **PDF Export** | `jsPDF` + `html2canvas` | Client-side 6-slide A4 Landscape White-Label PDF generation |
| **Testing** | Unit Tests (`src/utils/logic.test.ts`) | Verification of ROI math, security guardrails, and utilities |
| **Hosting / CI** | GitHub + Vercel | Automated deployment of the public portfolio demo |
| **AI & Planning** | Google AI Studio, Gemini, NotebookLM (RAG) | Prototyping, Red Teaming, Spec-Driven Development |

## 📂 Project Structure

```text
sitepulse-ai-demo/
├── .env.example                     # Environment variables template (for future prod)
├── index.html                       # HTML entry point & Cyrillic font imports
├── package.json                     # Dependencies and scripts
├── tsconfig.json                    # TypeScript configuration
├── vite.config.ts                   # Vite build configuration
└── src/
    ├── main.tsx                     # React app bootstrap
    ├── App.tsx                      # Root state orchestrator (quota, cache, Cancel/Reset)
    ├── index.css                    # Global styles & Tailwind directives
    ├── components/
    │   ├── OnboardingBanner.tsx     # Welcome onboarding banner for first-time users
    │   ├── ArchitectureModal.tsx    # "About MVP Architecture" & Unit Economics modal
    │   ├── SidebarPanel.tsx         # White-Label settings, 3 .example presets, form & validation
    │   ├── PipelineLoader.tsx       # Step-by-step pipeline animation with Cancel action
    │   ├── AuditResultsView.tsx     # Right panel: client report + isolated Sales Talk Track
    │   ├── RoiCalculator.tsx        # Interactive deterministic ROI calculator (5 sliders)
    │   ├── PdfPreviewModal.tsx      # 6-slide preview modal and PDF download trigger
    │   └── pdf/
    │       └── PdfSlides.tsx        # Fixed A4 Landscape 6-slide layouts for PDF export
    ├── data/
    │   └── presets.ts               # 3 fictional demo cases (.example, RFC 2606)
    ├── types/
    │   └── sitepulse.ts             # Domain TypeScript interfaces
    └── utils/
        ├── reportGenerator.ts       # Local report generator for presets & custom URLs
        ├── roi.ts                   # Deterministic ROI formulas (NaN/Infinity safe)
        ├── security.ts              # SSRF filter, Prompt Injection defense, file validation
        ├── color.ts                 # Automatic brand color contrast calculation
        └── logic.test.ts            # Unit tests for core business logic & security
```

## 🚀 Quick Start (Local Development)

### Prerequisites

* **Bun** (recommended, as the repository uses `bun.lock`) or **Node.js 18+**.

### Installation & Run

```bash
# 1. Clone the repository
git clone https://github.com/stanislavnemch/sitepulse-ai-demo.git
cd sitepulse-ai-demo

# 2. Install dependencies
bun install
# or: npm install

# 3. Start the development server
bun run dev
# or: npm run dev

# 4. Run business logic unit tests
bun test
# or: npm test

# 5. Build for production
bun run build
# or: npm run build
```
