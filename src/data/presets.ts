import { AgencyProfile, AuditFormState, DemoPreset, RoiInputs } from '../types/sitepulse';

export const MAX_QUOTA = 25;
export const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h

export const FIELD_LIMITS = {
  url: 2048,
  brandName: 80,
  nicheCity: 100,
  competitor: 253,
  notes: 500,
} as const;

export const DEFAULT_AGENCY_PROFILE: AgencyProfile = {
  name: 'Demo Digital Studio',
  brandColor: '#1E3A5F',
  logoDataUrl: null,
  logoFileName: null,
  logoIsLight: false,
};

export const BRAND_COLOR_PRESETS: Array<{ name: string; hex: string }> = [
  { name: 'Глибокий синій', hex: '#1E3A5F' },
  { name: 'Смарагдовий', hex: '#0F6B54' },
  { name: 'Індиго', hex: '#3730A3' },
  { name: 'Теракотовий', hex: '#9A3412' },
  { name: 'Графітовий', hex: '#1F2937' },
];

export const EMPTY_FORM: AuditFormState = {
  url: '',
  brandName: '',
  nicheCity: '',
  competitors: ['', '', ''],
  monthlyTraffic: '5000',
  notes: '',
};

export const DEFAULT_ROI_INPUTS: RoiInputs = {
  monthlyTraffic: 5000,
  conversionRatePct: 2.0,
  closeRatePct: 30,
  averageOrderValue: 350,
  trafficLiftPct: 25,
  agencyRetainer: 2000,
};

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'medline',
    buttonLabel: 'Медицина (Київ)',
    sectorTag: 'opora-clinic.example',
    form: {
      url: 'https://opora-clinic.example',
      brandName: 'МедКлініка Опора',
      nicheCity: 'Центр ортопедії та МРТ, Київ',
      competitors: ['medcenter-alpha.example', 'health-point.example', 'ortho-care.example'],
      monthlyTraffic: '8500',
      notes: 'Пріоритет клієнта — збільшити первинні записи на МРТ суглобів та консультацію ортопеда через органічний і ШІ-пошук.',
    },
    roiDefaults: {
      monthlyTraffic: 8500,
      conversionRatePct: 2.8,
      closeRatePct: 35,
      averageOrderValue: 220,
      trafficLiftPct: 30,
      agencyRetainer: 2000,
    },
  },
  {
    id: 'kava',
    buttonLabel: 'E-commerce (Львів)',
    sectorTag: 'zernolab-shop.example',
    form: {
      url: 'https://zernolab-shop.example',
      brandName: 'ЗерноЛаб',
      nicheCity: 'Спешелті-кава та обсмажка, Львів',
      competitors: ['roast-house.example', 'bean-craft.example', 'aroma-hub.example'],
      monthlyTraffic: '14000',
      notes: 'Фокус на корпоративних замовленнях та підписці на зернову каву для офісів і HoReCa.',
    },
    roiDefaults: {
      monthlyTraffic: 14000,
      conversionRatePct: 2.1,
      closeRatePct: 30,
      averageOrderValue: 185,
      trafficLiftPct: 35,
      agencyRetainer: 2000,
    },
  },
  {
    id: 'lexguard',
    buttonLabel: 'B2B / Право (Харків)',
    sectorTag: 'pravovektor.example',
    form: {
      url: 'https://pravovektor.example',
      brandName: 'ЮрБюро ПравоВектор',
      nicheCity: 'Корпоративне право та M&A, Харків',
      competitors: ['legal-bridge.example', 'corp-shield.example', 'advocate-pro.example'],
      monthlyTraffic: '3200',
      notes: 'Високий чек на юридичний супровід ІТ-компаній та експортерів. Важливо показати експертність партнерів.',
    },
    roiDefaults: {
      monthlyTraffic: 3200,
      conversionRatePct: 1.8,
      closeRatePct: 25,
      averageOrderValue: 1800,
      trafficLiftPct: 25,
      agencyRetainer: 2000,
    },
  },
];

export const PDF_LEGAL_DISCLAIMER =
  'Модельна оцінка: результати AI-Visibility базуються на контрольному зрізі запитів і мають стохастичний характер. Фінансові прогнози ROI є орієнтовними сценаріями та не гарантують доходу. У демо-режимі дані сформовано локально без реальних API-викликів.';

export const PIPELINE_STEPS = [
  {
    step: 1,
    title: 'Перевіряємо robots.txt та UX/SEO-ядро',
    detail: 'Сканування доступності для AI-краулерів, Schema.org і типу рендерингу',
  },
  {
    step: 2,
    title: 'Моделюємо AI-видимість (5 запитів)',
    detail: 'Оцінка згадок бренду та конкурентів у відповідях LLM-асистентів',
  },
  {
    step: 3,
    title: 'Формуємо Executive Pitch та план на 30 днів',
    detail: 'Підготовка пріоритетів, скрипту дзвінка й White-Label слайдів',
  },
] as const;

export const ARCHITECTURE_ECONOMICS = [
  { label: 'Тариф підписки', value: '$49 / міс' },
  { label: 'Місячна квота', value: '25 звітів / міс' },
  { label: 'Цільовий COGS', value: '≤ $0,35 / звіт' },
  { label: 'Цільова маржа', value: '≥ 80%' },
] as const;
