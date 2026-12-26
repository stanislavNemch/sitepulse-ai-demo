import { DEFAULT_ROI_INPUTS, DEMO_PRESETS } from '../data/presets';
import {
  ActionPlanStep,
  AiBotStatus,
  AiVisibilityQuery,
  AuditFormState,
  RoiInputs,
  SalesTalkTrack,
  SnapshotResult,
  UxSeoMetric,
  VisibilityGap,
} from '../types/sitepulse';
import { stripForbiddenTerms } from './security';

function formatKyivDate(date = new Date()): string {
  return date.toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function parseTraffic(raw: string, fallback = 5000): number {
  const digits = raw.replace(/[^\d]/g, '');
  const parsed = Number(digits);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(Math.max(Math.round(parsed), 100), 10_000_000);
}

function detectSchemaType(nicheCity: string): string {
  const lower = nicheCity.toLowerCase();
  if (/(медиц|клінік|ортопед|мрт|стомат|лікар|здоров)/.test(lower)) {
    return 'MedicalClinic / Physician';
  }
  if (/(магазин|e-commerce|кава|одяг|взутт|космет|товар|інтернет)/.test(lower)) {
    return 'Organization / Product / Offer';
  }
  if (/(прав|юрист|адвокат|b2b|консалт|аудит|бухгалт)/.test(lower)) {
    return 'LegalService / Organization';
  }
  if (/(рестор|кав’ярн|кав'ярн|готел|фітнес|салон|київ|львів|харків|одес|дніпр)/.test(lower)) {
    return 'LocalBusiness / Organization';
  }
  return 'Organization / LocalBusiness';
}

function extractCityAndNiche(nicheCity: string): { niche: string; city: string } {
  const parts = nicheCity.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return {
      niche: parts.slice(0, -1).join(', '),
      city: parts[parts.length - 1],
    };
  }
  return { niche: nicheCity.trim() || 'послуги', city: 'Україна' };
}

function cleanCompetitors(raw: [string, string, string]): string[] {
  const cleaned = raw.map((c) => c.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0]).filter(Boolean);
  if (cleaned.length > 0) return cleaned;
  return ['leader-market.ua', 'top-competitor.com.ua', 'pro-service.ua'];
}

export interface GenerateReportParams {
  requestId: number;
  normalizedUrl: string;
  domain: string;
  form: AuditFormState;
  cacheHit: boolean;
  promptInjectionFiltered: boolean;
}

export function generateSnapshotReport(params: GenerateReportParams): SnapshotResult {
  const { requestId, normalizedUrl, domain, form, cacheHit, promptInjectionFiltered } = params;
  const analyzedAt = formatKyivDate();
  const brandName = stripForbiddenTerms(form.brandName.trim()) || domain;
  const nicheCity = stripForbiddenTerms(form.nicheCity.trim()) || 'Цифровий бізнес, Україна';
  const competitors = cleanCompetitors(form.competitors);
  const comp1 = competitors[0] || 'competitor-1.ua';
  const comp2 = competitors[1] || comp1;
  const comp3 = competitors[2] || comp2;
  const traffic = parseTraffic(form.monthlyTraffic, 5000);

  // Preset 1: МедКлініка Опора (Kyiv)
  if (domain === 'opora-clinic.example') {
    const preset = DEMO_PRESETS[0];
    const aiBots: AiBotStatus[] = [
      {
        name: 'GPTBot',
        operator: 'OpenAI',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Індексація відкрита, але сторінки лікарів і прайсів не мають структурованих FAQ-відповідей.',
      },
      {
        name: 'ClaudeBot',
        operator: 'Anthropic',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Доступ дозволено; відсутня розмітка MedicalClinic для зв’язку лікаря зі спеціалізацією.',
      },
      {
        name: 'PerplexityBot',
        operator: 'Perplexity',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Краулер бачить головну сторінку, проте ігнорує динамічні вкладки з підготовкою до МРТ.',
      },
      {
        name: 'Google-Extended',
        operator: 'Google',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Доступ відкритий; сторінка не потрапляє у блоки розгорнутих відповідей через брак довіри E-E-A-T.',
      },
    ];

    const queries: AiVisibilityQuery[] = [
      {
        id: 1,
        prompt: 'Де зробити МРТ колінного суглоба в Києві з розшифровкою в день візиту?',
        intent: 'Локальний транзакційний',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp3],
        snippet: 'У відповіді названо великі мережеві клініки з прозорими цінами та розміченим графіком прийому.',
      },
      {
        id: 2,
        prompt: 'Найкращі центри ортопедії та спортивної травми в Києві',
        intent: 'Порівняння брендів',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp2, comp3],
        snippet: 'AI-асистент обирає клініки зі сторінками досвіду лікарів та відгуками на незалежних порталах.',
      },
      {
        id: 3,
        prompt: 'Скільки коштує консультація ортопеда-травматолога у Києві?',
        intent: 'Ціновий запит',
        brandMentioned: true,
        status: 'mentioned',
        competitorsInAnswer: [comp1, comp2],
        snippet: 'Бренд згадано один раз у загальному списку без точного діапазону цін і прямої переваги.',
      },
      {
        id: 4,
        prompt: 'Як підготуватися до МРТ хребта та де є томограф 1.5 Тесла?',
        intent: 'Інформаційний запит',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp3, comp1],
        snippet: 'Цитуються гайди конкурентів із короткими маркованими відповідями та медичною верифікацією.',
      },
      {
        id: 5,
        prompt: 'Клініка реабілітації після артроскопії коліна правий берег Києва',
        intent: 'Нішевий запит',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp2],
        snippet: 'Запит втрачено через відсутність окремої посадкової сторінки з програмою відновлення.',
      },
    ];

    const uxSeoSummary: UxSeoMetric[] = [
      { label: 'Швидкість (LCP)', value: '2,9 с', status: 'warning', detail: 'Середній показник на мобільних; зображення МРТ-відділення не стиснуті.' },
      { label: 'Мобільна версія', value: '82 / 100', status: 'warning', detail: 'Форма запису на прийом перекривається кнопкою зворотного дзвінка.' },
      { label: 'Schema.org', value: 'Частково', status: 'critical', detail: 'Присутня лише базова Organization; відсутні MedicalClinic та FAQPage.' },
      { label: 'Рендеринг (SSR/SPA)', value: 'SSR', status: 'good', detail: 'HTML віддається з сервера, базовий текст доступний ботам без JS.' },
    ];

    const topGaps: VisibilityGap[] = [
      {
        id: 1,
        title: 'Низька AI-видимість у комерційних запитах (1 з 5)',
        severity: 'critical',
        evidence: `У 4 із 5 контрольних запитів щодо МРТ та ортопедії в Києві ШІ-відповіді рекомендують ${comp1}, ${comp2} та ${comp3}.`,
        businessImpact: 'Клініка втрачає гарячих пацієнтів на етапі короткого списку ще до кліку на сайт.',
      },
      {
        id: 2,
        title: 'Відсутня медична розмітка MedicalClinic та E-E-A-T профілі',
        severity: 'high',
        evidence: 'Сторінки лікарів не містять структурованих даних про стаж, сертифікати, діапазон цін і потужність томографа.',
        businessImpact: 'Генеративні рушії не підтверджують експертність клініки й надають перевагу мережам із повними профілями.',
      },
      {
        id: 3,
        title: 'Фрагментований прайс та відсутній FAQ по підготовці до МРТ',
        severity: 'medium',
        evidence: 'Вартість і правила підготовки заховані у вкладках/PDF-прайсі замість прямих текстових відповідей.',
        businessImpact: 'Падіння цитованості за ціновими й інформаційними запитами з високою конверсією в запис.',
      },
    ];

    const actionPlan: ActionPlanStep[] = [
      {
        week: 'Тиждень 1',
        title: 'Впровадити Schema.org MedicalClinic, Physician та FAQPage',
        owner: 'SEO / Dev',
        outcome: 'AI-системи коректно зчитують спеціалізацію, локацію, ціни та профілі лікарів.',
      },
      {
        week: 'Тиждень 2',
        title: 'Опублікувати відкритий HTML-прайс і 20 відповідей по МРТ',
        owner: 'Контент + Лікар',
        outcome: 'Прямі відповіді на запити про підготовку, протипоказання та терміни розшифровки.',
      },
      {
        week: 'Тиждень 3',
        title: 'Оптимізувати мобільний запис і LCP до ≤ 2,0 с',
        owner: 'UX / Frontend',
        outcome: 'Вища конверсія мобільного трафіку в первинний запис на діагностику.',
      },
      {
        week: 'Тиждень 4',
        title: 'Посилити згадки на медичних каталогах та повторний зріз',
        owner: 'PR / SEO',
        outcome: 'Контрольне зростання згадок бренду у 5 ключових сценаріях AI-пошуку.',
      },
    ];

    const salesTalkTrack: SalesTalkTrack = {
      hook: `«Ми перевірили, як ШІ-асистенти рекомендують ортопедію та МРТ у Києві: хоча ваш robots.txt повністю відкритий, у 4 із 5 запитів клієнти бачать ${comp1} та ${comp3}, а ${brandName} отримує лише побіжну згадку без ціни.»`,
      objectionHandling: `«Річ не лише в частці трафіку з ШІ сьогодні: ті самі чисті сторінки лікарів, прозорі прайси й MedicalClinic-розмітка одразу піднімають вашу органічну видимість і довіру пацієнтів у Google. Ви інвестуєте в конверсійний фундамент, який паралельно забирає попит у AI-відповідях.»`,
      softCta: `«Давайте за 15 хвилин розберемо план на 30 днів зі слайда 6 і порахуємо на вашому середньому чеку, скільки додаткових записів на МРТ повністю окуплять перший місяць робіт.»`,
    };

    return {
      requestId,
      domain,
      url: normalizedUrl,
      brandName,
      nicheCity,
      competitors,
      analyzedAt,
      schemaType: 'MedicalClinic / Physician',
      isPartial: false,
      completedQueries: 5,
      totalQueries: 5,
      cacheHit,
      promptInjectionFiltered,
      executivePitch: `Технічний доступ до ${domain} для AI-краулерів повністю відкритий, проте клініка згадується лише в 1 із 5 контрольних запитів щодо МРТ та ортопедії в Києві. Основна причина — брак структурованих даних MedicalClinic, приховані ціни та недостатня фактологічна глибина профілів лікарів. Впровадження швидких змін за 30 днів дозволить скоротити відставання від ${comp1} та ${comp3} і повернути гарячий попит на діагностику.`,
      uxSeoSummary,
      robotsIssueSummary: 'Усі 4 ключові AI-боти мають повний доступ до індексації сайту (Allow: /). Обмежень у robots.txt не виявлено.',
      aiBots,
      queries,
      topGaps,
      actionPlan,
      salesTalkTrack,
      suggestedRoiDefaults: { ...preset.roiDefaults, monthlyTraffic: traffic },
      presetId: 'medline',
    };
  }

  // Preset 2: ЗерноЛаб (Lviv) — GPTBot blocked + SPA rendering issue
  if (domain === 'zernolab-shop.example') {
    const preset = DEMO_PRESETS[1];
    const aiBots: AiBotStatus[] = [
      {
        name: 'GPTBot',
        operator: 'OpenAI',
        status: 'blocked',
        directive: 'Disallow: /',
        note: 'Критичний блок у robots.txt: каталог і сторінки підписки не потрапляють до бази знань OpenAI.',
      },
      {
        name: 'ClaudeBot',
        operator: 'Anthropic',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Доступ відкритий, але через SPA-рендеринг бот бачить переважно порожній контейнер без карток товарів.',
      },
      {
        name: 'PerplexityBot',
        operator: 'Perplexity',
        status: 'restricted',
        directive: 'Disallow: /catalog/',
        note: 'Закрито каталог зернової кави, тому бот бачить лише головну сторінку та блог.',
      },
      {
        name: 'Google-Extended',
        operator: 'Google',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Формально дозволено, проте індексація товарів обмежена повільним клієнтським JavaScript.',
      },
    ];

    const queries: AiVisibilityQuery[] = [
      {
        id: 1,
        prompt: 'Найкращі українські обсмажувачі спешелті-кави з доставкою зі Львова',
        intent: 'Локальний підбір',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp2, comp1],
        snippet: 'Модель рекомендує обсмажувачів із відкритим HTML-каталогом і профілями лотів у тексті.',
      },
      {
        id: 2,
        prompt: 'Де замовити зернову каву для офісу за підпискою в Україні?',
        intent: 'B2B транзакційний',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp3],
        snippet: 'Не знайдено умов підписки, мін. обсягу та ціни за кілограм у статичній версії сайту.',
      },
      {
        id: 3,
        prompt: 'Спешелті-кава Ефіопія натуральної обробки свіжого обсмаження купити',
        intent: 'Товарний запит',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp2, comp1, comp3],
        snippet: 'У відповіді цитуються магазини з розміткою Product / Offer та доступністю в наявності.',
      },
      {
        id: 4,
        prompt: 'Як обрати каву для фільтра vs еспресо українських ростерів?',
        intent: 'Інформаційний запит',
        brandMentioned: true,
        status: 'mentioned',
        competitorsInAnswer: [comp2, comp3],
        snippet: 'Знайдено згадку зі старої статті блогу без актуальних посилань на лоти каталогу.',
      },
      {
        id: 5,
        prompt: 'Оптовий постачальник кави для кав’ярень HoReCa Львів',
        intent: 'Комерційний B2B',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp2, comp1],
        snippet: 'Сторінка оптових умов не індексується через блок /catalog/ та рендеринг на боці клієнта.',
      },
    ];

    const uxSeoSummary: UxSeoMetric[] = [
      { label: 'Швидкість (LCP)', value: '3,6 с', status: 'critical', detail: 'Важкий JS-бандл каталогу затримує відображення першого екрана товарів.' },
      { label: 'Мобільна версія', value: '79 / 100', status: 'warning', detail: 'Фільтри обсмажки займають понад половину висоти екрана на смартфонах.' },
      { label: 'Schema.org', value: 'Неповна', status: 'warning', detail: 'Немає розмітки Product, AggregateOffer та умов корпоративної доставки.' },
      { label: 'Рендеринг (SSR/SPA)', value: 'SPA (CSR)', status: 'critical', detail: 'Без виконання JavaScript краулери бачать лише оболонку <div id="root">.' },
    ];

    const topGaps: VisibilityGap[] = [
      {
        id: 1,
        title: 'Пряме блокування GPTBot у robots.txt та обмеження каталогу',
        severity: 'critical',
        evidence: 'У файлі robots.txt знайдено правило Disallow: / для GPTBot і Disallow: /catalog/ для PerplexityBot.',
        businessImpact: 'Асортимент зернової кави та підписки фактично невидимі для найбільшої частки AI-пошуку.',
      },
      {
        id: 2,
        title: 'Проблема SPA-рендерингу карток товарів',
        severity: 'critical',
        evidence: 'Ключові описи смакового профілю, цін і фасування підвантажуються лише після виконання клієнтського JS.',
        businessImpact: 'Більшість LLM-краулерів не рендерять JS, тому товари не потрапляють у рекомендаційні підбірки.',
      },
      {
        id: 3,
        title: 'Відсутність прозорої B2B-сторінки підписки та HoReCa з розміткою',
        severity: 'high',
        evidence: `На відміну від ${comp1} та ${comp2}, на сайті немає відкритих тарифів за кг і розмітки Product / Offer.`,
        businessImpact: 'Втрата високомаржинальних офісних клієнтів і повторних замовлень на підписці.',
      },
    ];

    const actionPlan: ActionPlanStep[] = [
      {
        week: 'Тиждень 1',
        title: 'Оновити robots.txt: зняти блок GPTBot та /catalog/',
        owner: 'DevOps / SEO',
        outcome: 'Миттєво відкрити доступ до карток товарів і корпоративних пропозицій.',
      },
      {
        week: 'Тиждень 2',
        title: 'Налаштувати SSR або пререндеринг для ключових категорій',
        owner: 'Frontend',
        outcome: 'Описи лотів, смакові ноти й ціни стають видимими у первинному HTML.',
      },
      {
        week: 'Тиждень 3',
        title: 'Впровадити Schema.org Product, Offer та сторінку B2B-підписки',
        owner: 'SEO / Контент',
        outcome: 'Структуровані дані для замовлень в офіс, HoReCa та роздрібних лотів.',
      },
      {
        week: 'Тиждень 4',
        title: 'Зменшити JS-бандл (LCP ≤ 2,2 с) і перевірити 5 запитів',
        owner: 'Dev / Маркетинг',
        outcome: 'Краща мобільна конверсія та підтвердження індексації каталогу.',
      },
    ];

    const salesTalkTrack: SalesTalkTrack = {
      hook: `«Знайшли дві критичні технічні перепони на ${domain}, які буквально вимикають вас із ШІ-рекомендацій: у robots.txt стоїть прямий блок GPTBot, а каталог працює на SPA, тож інші боти бачать порожню сторінку.»`,
      objectionHandling: `«Навіть якщо ви ще не робите ставку на трафік із ШІ, ці самі проблеми — SPA без пререндерингу та LCP 3,6 с — уже гальмують органічну індексацію та з’їдають конверсію з мобільних у e-commerce. Один закритий офісний контракт на підписку окупає виправлення в рази.»`,
      softCta: `«Перегляньмо слайд із планом на 4 тижні: перший крок зі зняттям блоку в robots.txt і пререндерингом каталогу дає найшвидший технічний ефект у ніші спешелті-кави.»`,
    };

    return {
      requestId,
      domain,
      url: normalizedUrl,
      brandName,
      nicheCity,
      competitors,
      analyzedAt,
      schemaType: 'Organization / Product / Offer',
      isPartial: false,
      completedQueries: 5,
      totalQueries: 5,
      cacheHit,
      promptInjectionFiltered,
      executivePitch: `Бренд ${brandName} має високий потенціал у ніші спешелті-кави Львова, але зараз сам блокує власну видимість: у robots.txt закрито GPTBot і розділ каталогу для PerplexityBot, а SPA-архітектура приховує описи товарів від AI-краулерів. У результаті в 4 із 5 комерційних запитів клієнти отримують рекомендації ${comp1}, ${comp2} та ${comp3}. Усунення технічних бар’єрів у перші 2 тижні відкриє каталог для ШІ та посилить класичне SEO.`,
      uxSeoSummary,
      robotsIssueSummary: 'Виявлено блокування: GPTBot має Disallow: /, PerplexityBot обмежений у /catalog/. Рекомендовано відкрити індексацію публічних сторінок.',
      aiBots,
      queries,
      topGaps,
      actionPlan,
      salesTalkTrack,
      suggestedRoiDefaults: { ...preset.roiDefaults, monthlyTraffic: traffic },
      presetId: 'kava',
    };
  }

  // Preset 3: ЮрБюро ПравоВектор (Kharkiv) — Partial Success (4/5 queries completed)
  if (domain === 'pravovektor.example') {
    const preset = DEMO_PRESETS[2];
    const aiBots: AiBotStatus[] = [
      {
        name: 'GPTBot',
        operator: 'OpenAI',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Доступ відкритий; сторінки практик містять стислий опис без кейсів і цифр.',
      },
      {
        name: 'ClaudeBot',
        operator: 'Anthropic',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Дозволено повний обхід; бракує авторів-партнерів із верифікацією компетенцій.',
      },
      {
        name: 'PerplexityBot',
        operator: 'Perplexity',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Індексує публікації блогу, але не цитує комерційні сторінки M&A.',
      },
      {
        name: 'Google-Extended',
        operator: 'Google',
        status: 'allowed',
        directive: 'Allow: /',
        note: 'Доступний; потрібні посилання на авторитетні юридичні рейтинги та пресу.',
      },
    ];

    const queries: AiVisibilityQuery[] = [
      {
        id: 1,
        prompt: 'Юридичний супровід M&A та реструктуризації ІТ-бізнесу в Україні',
        intent: 'B2B транзакційний',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp2],
        snippet: 'У відповіді лідирують фірми з опублікованими кейсами угод і цитатами партнерів у профільних медіа.',
      },
      {
        id: 2,
        prompt: 'Корпоративний адвокат для експортерів у Харкові та східному регіоні',
        intent: 'Локальний B2B',
        brandMentioned: true,
        status: 'mentioned',
        competitorsInAnswer: [comp3],
        snippet: 'Бренд згадано поруч із регіональним конкурентом завдяки локальному профілю та адресі.',
      },
      {
        id: 3,
        prompt: 'Як захистити корпоративні права при залученні інвестора в ТОВ?',
        intent: 'Інформаційний експертний',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp2, comp3],
        snippet: 'AI-відповіді посилаються на практичні розбори та шаблони договорів конкурентів.',
      },
      {
        id: 4,
        prompt: 'Рейтинг юридичних фірм України з корпоративного права для B2B',
        intent: 'Порівняльний запит',
        brandMentioned: false,
        status: 'absent',
        competitorsInAnswer: [comp1, comp2, comp3],
        snippet: 'Для потрапляння в перелік критично важливі зовнішні згадки у профільних виданнях і рейтингах.',
      },
      {
        id: 5,
        prompt: 'Абонентське юридичне обслуговування для компаній з оборотом $1M+',
        intent: 'Комерційний високий чек',
        brandMentioned: false,
        status: 'unavailable',
        competitorsInAnswer: [],
        snippet: 'Дані тимчасово недоступні (тайм-аут провайдера у демо-зрізі). Показано 4 із 5 виконаних запитів.',
      },
    ];

    const uxSeoSummary: UxSeoMetric[] = [
      { label: 'Швидкість (LCP)', value: '1,9 с', status: 'good', detail: 'Швидкий статичний рендеринг, оптимальні шрифти й зображення.' },
      { label: 'Мобільна версія', value: '91 / 100', status: 'good', detail: 'Зручна навігація практиками й швидкий доступ до контактів.' },
      { label: 'Schema.org', value: 'Базова', status: 'warning', detail: 'Потрібне розширення до LegalService, Attorney та прив’язка кейсів.' },
      { label: 'Рендеринг (SSR/SPA)', value: 'SSR / SSG', status: 'good', detail: 'Весь контент доступний краулерам без виконання JavaScript.' },
    ];

    const topGaps: VisibilityGap[] = [
      {
        id: 1,
        title: 'Низька цитованість у високовартісних практиках M&A',
        severity: 'high',
        evidence: `У 3 із 4 завершених запитів AI рекомендує ${comp1}, ${comp2} та ${comp3}; ${brandName} присутній лише за регіональним запитом.`,
        businessImpact: 'За високого середнього чека ($1 800+) кожна втрачена рекомендація вартує тисячі доларів потенційного ретейнера.',
      },
      {
        id: 2,
        title: 'Брак кейс-стаді та іменних публікацій партнерів',
        severity: 'high',
        evidence: 'Описи практик мають загальний характер без анонімізованих прикладів угод, сум і юридичних висновків.',
        businessImpact: 'Моделі генеративного пошуку не бачать доказової бази для рекомендації фірми корпоративному клієнту.',
      },
      {
        id: 3,
        title: 'Недостатня розмітка LegalService та зовнішній цифровий слід',
        severity: 'medium',
        evidence: 'Відсутні структуровані профілі юристів та посилання на згадки у бізнес-медіа й галузевих рейтингах.',
        businessImpact: 'Сповільнене зростання авторитету бренду порівняно з національними юрфірмами.',
      },
    ];

    const actionPlan: ActionPlanStep[] = [
      {
        week: 'Тиждень 1',
        title: 'Впровадити Schema.org LegalService та картки партнерів',
        owner: 'SEO / Dev',
        outcome: 'Зв’язок бренду з конкретними практиками корпоративного права та M&A.',
      },
      {
        week: 'Тиждень 2',
        title: 'Підготувати 5 анонімізованих кейсів і експертний FAQ',
        owner: 'Партнери / Контент',
        outcome: 'Фактологічний контент, який AI-системи цитують при підборі юриста.',
      },
      {
        week: 'Тиждень 3',
        title: 'Додати 2–3 профільні публікації у B2B та ІТ-медіа',
        owner: 'PR / Маркетинг',
        outcome: 'Зовнішнє підтвердження експертності поруч із лідерами ринку.',
      },
      {
        week: 'Тиждень 4',
        title: 'Доповнити зріз 5-м запитом і провести контрольну оцінку',
        owner: 'Аналітика',
        outcome: 'Повна картина видимості 5/5 та план розширення контенту на квартал.',
      },
    ];

    const salesTalkTrack: SalesTalkTrack = {
      hook: `«Технічно ваш сайт у чудовому стані (LCP 1,9 с, повний SSR), але в 3 із 4 виконаних ШІ-запитів клієнти бачать ${comp1} та ${comp2}. У корпоративному праві навіть одна нова заявка з AI-пошуку перекриває бюджет проєкту.»`,
      objectionHandling: `«Ми чесно показуємо статус 4 із 5 виконаних запитів — це нормальна практика, коли ми не вигадуємо відсутні дані. Головне, що на ваших матеріалах уже видно структурний розрив: брак кейсів та профілів партнерів, які потрібні і клієнтам, і пошуковим алгоритмам.»`,
      softCta: `«Пропоную сфокусуватися на 5 анонімізованих кейсах і LegalService-розмітці в перший місяць. Чи зручно коротко обговорити перелік практик із найвищою маржею?»`,
    };

    return {
      requestId,
      domain,
      url: normalizedUrl,
      brandName,
      nicheCity,
      competitors,
      analyzedAt,
      schemaType: 'LegalService / Organization',
      isPartial: true,
      completedQueries: 4,
      totalQueries: 5,
      cacheHit,
      promptInjectionFiltered,
      executivePitch: `Сайт ${domain} має міцну технічну базу (SSR, LCP 1,9 с, відкритий robots.txt), але поступається національним гравцям у високовартісних B2B-запитах. У поточному зрізі успішно виконано 4 із 5 контрольних запитів (статус Partial Success): ${brandName} фігурує лише у локальному сценарії, тоді як ${comp1}, ${comp2} та ${comp3} забирають ширші рекомендації. Пріоритет на 30 днів — доказові кейси, профілі партнерів і розмітка LegalService.`,
      uxSeoSummary,
      robotsIssueSummary: 'Усі 4 AI-краулери мають відкритий доступ (Allow: /). 1 із 5 тестових AI-запитів завершився за тайм-аутом (Partial Success).',
      aiBots,
      queries,
      topGaps,
      actionPlan,
      salesTalkTrack,
      suggestedRoiDefaults: { ...preset.roiDefaults, monthlyTraffic: traffic },
      presetId: 'lexguard',
    };
  }

  // Custom user-entered domain: dynamic coherent Ukrainian report (strictly NO llms.txt)
  const schemaType = detectSchemaType(nicheCity);
  const { niche, city } = extractCityAndNiche(nicheCity);

  // Deterministic pseudo-hash based on domain so repeated runs feel consistent
  const hash = Array.from(domain).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const gptBlocked = hash % 5 === 0;
  const isSpa = hash % 4 === 1;

  const aiBots: AiBotStatus[] = [
    {
      name: 'GPTBot',
      operator: 'OpenAI',
      status: gptBlocked ? 'blocked' : 'allowed',
      directive: gptBlocked ? 'Disallow: /' : 'Allow: /',
      note: gptBlocked
        ? 'Демо-модель виявила ризик обмеження доступу в robots.txt для окремих розділів.'
        : `Доступ до сторінок ${brandName} відкритий; потрібні глибші структуровані відповіді.`,
    },
    {
      name: 'ClaudeBot',
      operator: 'Anthropic',
      status: 'allowed',
      directive: 'Allow: /',
      note: 'Краулер бачить основний опис, але бракує FAQ-блоків і кейсів із цифрами.',
    },
    {
      name: 'PerplexityBot',
      operator: 'Perplexity',
      status: 'allowed',
      directive: 'Allow: /',
      note: `При відповідях про «${niche}» бот частіше посилається на ${comp1} через докладні посадкові сторінки.`,
    },
    {
      name: 'Google-Extended',
      operator: 'Google',
      status: 'allowed',
      directive: 'Allow: /',
      note: `Рекомендовано розширити розмітку ${schemaType} для точнішого розпізнавання бренду.`,
    },
  ];

  const queries: AiVisibilityQuery[] = [
    {
      id: 1,
      prompt: `Найкращі компанії у напрямку «${niche}» (${city})`,
      intent: 'Локальний підбір',
      brandMentioned: false,
      status: 'absent',
      competitorsInAnswer: [comp1, comp2],
      snippet: `У відповіді переважають сайти з чітким описом переваг, відгуками та локальною розміткою (${city}).`,
    },
    {
      id: 2,
      prompt: `Скільки коштує «${niche}» у ${city}: порівняння пропозицій`,
      intent: 'Ціновий запит',
      brandMentioned: false,
      status: 'absent',
      competitorsInAnswer: [comp2, comp3],
      snippet: 'AI-асистенти надають перевагу сторінкам із відкритими орієнтовними цінами та прозорими тарифами.',
    },
    {
      id: 3,
      prompt: `Відгуки та порівняння: ${brandName} чи ${comp1}?`,
      intent: 'Порівняння брендів',
      brandMentioned: true,
      status: 'mentioned',
      competitorsInAnswer: [comp1],
      snippet: `${brandName} згадується в контексті прямого запиту, але з меншою кількістю конкретних фактів і кейсів.`,
    },
    {
      id: 4,
      prompt: `Як обрати надійного підрядника: ${niche.toLowerCase()}`,
      intent: 'Інформаційний запит',
      brandMentioned: false,
      status: 'absent',
      competitorsInAnswer: [comp1, comp3],
      snippet: 'Цитуються експертні чеклісти та структуровані відповіді на типові запитання клієнтів.',
    },
    {
      id: 5,
      prompt: `Термінове замовлення / консультація: ${niche.toLowerCase()} (${city})`,
      intent: 'Транзакційний запит',
      brandMentioned: false,
      status: 'absent',
      competitorsInAnswer: [comp3, comp1],
      snippet: 'Конкуренти виграють завдяки помітним CTA, умовам гарантії та швидким мобільним формам.',
    },
  ];

  const uxSeoSummary: UxSeoMetric[] = [
    {
      label: 'Швидкість (LCP)',
      value: isSpa ? '3,1 с' : '2,4 с',
      status: isSpa ? 'warning' : 'good',
      detail: isSpa ? 'Рекомендовано оптимізувати скрипти першого екрана.' : 'Прийнятний показник із запасом для поліпшення на мобільних.',
    },
    {
      label: 'Мобільна версія',
      value: '84 / 100',
      status: 'warning',
      detail: 'Форму заявки варто підняти вище першого згину та спростити поля.',
    },
    {
      label: 'Schema.org',
      value: 'Потребує оновлення',
      status: 'critical',
      detail: `Рекомендовано впровадити ${schemaType} та FAQPage для кращого розуміння сутностей.`,
    },
    {
      label: 'Рендеринг (SSR/SPA)',
      value: isSpa ? 'Гібрид / SPA' : 'SSR',
      status: isSpa ? 'warning' : 'good',
      detail: isSpa
        ? 'Частина сервісних блоків завантажується клієнтським JS — потрібен пререндеринг.'
        : 'Основний текстовий контент доступний у вихідному HTML для пошукових ботів.',
    },
  ];

  const topGaps: VisibilityGap[] = [
    {
      id: 1,
      title: `Відставання від ${comp1} та ${comp2} у рекомендаціях (1 з 5)`,
      severity: 'critical',
      evidence: `У 4 із 5 контрольних запитів щодо «${niche}» (${city}) бренд ${brandName} не потрапляє до короткого списку AI-відповідей.`,
      businessImpact: 'Частина цільової аудиторії переходить до конкурентів ще до відвідування вашого сайту.',
    },
    {
      id: 2,
      title: `Неповна розмітка ${schemaType} та брак фактологічних сторінок`,
      severity: 'high',
      evidence: 'На комерційних сторінках відсутні структуровані блоки цін, умов співпраці, гарантій і перевірених кейсів.',
      businessImpact: 'Генеративні моделі надають перевагу сайтам із чіткими відповідями на запити клієнтів.',
    },
    {
      id: 3,
      title: 'Невикористаний потенціал експертного контенту та FAQ',
      severity: 'medium',
      evidence: `Порівняно з ${comp1} та ${comp3}, сайту бракує структурованих гайдів із чітким авторством та локальним контекстом (${city}).`,
      businessImpact: 'Зниження частки органічних і AI-згадок за інформаційними запитами з високим наміром покупки.',
    },
  ];

  const actionPlan: ActionPlanStep[] = [
    {
      week: 'Тиждень 1',
      title: `Впровадити Schema.org (${schemaType}) і перевірити robots.txt`,
      owner: 'SEO / Dev',
      outcome: 'Чітке розпізнавання бренду, ніші та географії пошуковими і AI-краулерами.',
    },
    {
      week: 'Тиждень 2',
      title: `Створити структуровані блоки цін і 15 FAQ-відповідей (${niche})`,
      owner: 'Контент / Експерт',
      outcome: 'Зростання шансів на цитування за комерційними та ціновими запитами.',
    },
    {
      week: 'Тиждень 3',
      title: `Додати 3 кейси клієнтів і посилити локальні сигнали (${city})`,
      owner: 'Маркетинг / PR',
      outcome: 'Підтвердження надійності бренду поруч із конкурентами.',
    },
    {
      week: 'Тиждень 4',
      title: 'Оптимізувати мобільну заявку та повторити зріз 5 запитів',
      owner: 'UX / Аналітика',
      outcome: 'Контроль приросту згадок та зростання конверсії трафіку в ліди.',
    },
  ];

  const salesTalkTrack: SalesTalkTrack = {
    hook: `«Ми підготували швидкий зріз видимості ${domain} у AI-пошуку для ніші «${niche}» (${city}). Поки ${brandName} згадується переважно за брендовим запитом, а в 4 із 5 загальних сценаріїв клієнтам показують ${comp1} та ${comp2}.»`,
    objectionHandling: `«Навіть без урахування окремого трафіку із ШІ, ці доопрацювання — розмітка ${schemaType}, прозорі умови, швидкий мобільний сценарій та сильні кейси — прямо підсилюють ваше SEO та конверсію в заявки.»`,
    softCta: `«Гляньмо на слайді 5 розрахунок окупності на ваших цифрах трафіку й чеку, а на слайді 6 — реалістичний план на перші 30 днів. Можемо зафіксувати пріоритети на короткому дзвінку.»`,
  };

  const customRoi: RoiInputs = {
    ...DEFAULT_ROI_INPUTS,
    monthlyTraffic: traffic,
  };

  return {
    requestId,
    domain,
    url: normalizedUrl,
    brandName,
    nicheCity,
    competitors,
    analyzedAt,
    schemaType,
    isPartial: false,
    completedQueries: 5,
    totalQueries: 5,
    cacheHit,
    promptInjectionFiltered,
    executivePitch: `У поточному демо-зрізі для ${brandName} (${domain}) виявлено потенціал зростання в сегменті «${niche}» (${city}). Поки сайт фігурує лише в 1 із 5 контрольних запитів AI-Visibility, тоді як ${comp1}, ${comp2} та ${comp3} отримують перевагу завдяки структурованим сторінкам послуг, прозорим умовам і повній розмітці ${schemaType}. План на 30 днів фокусується на швидких змінах, що водночас підсилюють SEO і конверсію.`,
    uxSeoSummary,
    robotsIssueSummary: gptBlocked
      ? 'Демо-симуляція позначила потенційне обмеження для GPTBot. Перевірте robots.txt перед запуском контентних змін.'
      : 'Усі 4 ключові AI-краулери мають доступ до публічних сторінок сайту (Allow: /).',
    aiBots,
    queries,
    topGaps,
    actionPlan,
    salesTalkTrack,
    suggestedRoiDefaults: customRoi,
    presetId: 'custom',
  };
}
