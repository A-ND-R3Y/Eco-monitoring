# Лабораторна робота №4

## Тема

Аудит продуктивності, оптимізація Next.js застосунку, підготовка до деплою та базова CI/CD автоматизація.

## Частина 1. Аудит продуктивності

### Як проводився аудит

Для локального аудиту було використано:

- production build через `npm run build`;
- запуск застосунку через `next start`;
- Lighthouse CLI;
- headless Microsoft Edge.

Аудит виконувався для:

- головної сторінки `/`;
- сторінки станції `/stations/1`.

### Початкові показники Lighthouse

#### Головна сторінка

- Performance Score: `71`
- First Contentful Paint: `923 ms`
- Largest Contentful Paint: `4294 ms`
- Total Blocking Time: `558 ms`
- Cumulative Layout Shift: `0`

Додатково:

- Bootup Time: `2456 ms`
- Main Thread Work: `3544 ms`
- Unused JavaScript: `650 ms`

#### Сторінка станції

- Performance Score: `95`
- First Contentful Paint: `924 ms`
- Largest Contentful Paint: `1912 ms`
- Total Blocking Time: `240 ms`
- Cumulative Layout Shift: `0`

Додатково:

- Server Response Time: `202 ms`
- Bootup Time: `999 ms`
- Main Thread Work: `1584 ms`
- Unused JavaScript: `150 ms`

### Виявлені основні проблеми продуктивності

За результатами аудиту було визначено такі пріоритетні проблеми:

1. Головна сторінка рендерилася через client-side завантаження даних, тому основний контент з’являвся із затримкою.
2. Бібліотека графіків завантажувалась занадто рано, що збільшувало JavaScript bundle та main-thread work.
3. Карта виконувала додаткові клієнтські запити для підвантаження PM2.5 по кожній станції.
4. Сторінка станції використовувала внутрішній SSR fetch на `localhost`, що погано підходить для production і деплою.
5. Не було окремого CI workflow для автоматичної перевірки збірки, lint і типів.

## Частина 2. Виконані оптимізації

### 1. Серверне отримання даних замість зайвого client fetch

Було створено спільний серверний модуль:

- `src/lib/server/monitoring-data.ts`

У нього винесено:

- список станцій;
- пошук станції за ID;
- фільтрацію вимірювань;
- пошук останнього вимірювання для станції;
- формування станцій з поточним PM2.5.

Це дозволило:

- прибрати непотрібні внутрішні HTTP fetch на `localhost`;
- уникнути дублювання логіки між сторінками та API;
- підготувати код до деплою.

### 2. Оптимізація головної сторінки

Було створено:

- `src/components/HomePageClient.tsx`

А `src/app/page.tsx` перетворено на server component, який:

- отримує початкові дані на сервері;
- передає їх у клієнтський компонент уже готовими props;
- працює з ISR через `revalidate = 300`.

Ефект:

- зменшився час очікування основного контенту;
- головна сторінка перестала залежати від двох початкових API-запитів після гідрації.

### 3. Lazy loading для графіків

На головній сторінці графіки тепер:

- підвантажуються через `next/dynamic`;
- монтуються лише після наближення блоку до viewport через `IntersectionObserver`.

Файл:

- `src/components/HomePageClient.tsx`

Це зменшило:

- initial JavaScript;
- main-thread work;
- unused JavaScript.

### 4. Оптимізація карти

Було змінено:

- `src/components/MapWrapper.tsx`

Оптимізація:

- прибрано N+1 підвантаження `/api/stations/[id]/current` для кожної станції;
- дані PM2.5 тепер формуються на сервері один раз;
- карта як і раніше підвантажується динамічно тільки після запиту користувача.

### 5. Оптимізація сторінки станції

Було змінено:

- `src/app/stations/[id]/page.tsx`
- `src/components/StationChart.tsx`

Реалізовано:

- прямий доступ до даних без внутрішнього SSR fetch;
- `generateStaticParams` для SSG сторінок станцій;
- `revalidate = 300` для ISR;
- вимкнення зайвої анімації в Chart.js;
- зменшення витрат на рендер графіка.

### 6. Оптимізація імпортів

У `next.config.ts` додано:

- `experimental.optimizePackageImports`

Для пакетів:

- `chart.js`
- `react-chartjs-2`
- `recharts`
- `react-leaflet`
- `leaflet`

### 7. Кешування статичних ресурсів

У `next.config.ts` додано headers для:

- `/_next/static/:path*`
- `/favicon.ico`

Політика:

- `Cache-Control: public, max-age=31536000, immutable`

### 8. Додаткові покращення

Було також зроблено:

- перенесення GA script на `lazyOnload`;
- додано `typecheck` script у `package.json`;
- винесено `.lighthouse` і технічні логи в ігнор ESLint/Git.

## Частина 2. Повторний аудит після оптимізації

### Підсумкові показники Lighthouse

#### Головна сторінка

- Performance Score: `96`
- First Contentful Paint: `948 ms`
- Largest Contentful Paint: `1830 ms`
- Total Blocking Time: `211 ms`
- Cumulative Layout Shift: `0`

Додатково:

- Server Response Time: `55 ms`
- Bootup Time: `637 ms`
- Main Thread Work: `1580 ms`
- Unused JavaScript: `0 ms`

#### Сторінка станції

- Performance Score: `91`
- First Contentful Paint: `929 ms`
- Largest Contentful Paint: `2515 ms`
- Total Blocking Time: `301 ms`
- Cumulative Layout Shift: `0`

Додатково:

- Server Response Time: `14 ms`
- Bootup Time: `803 ms`
- Main Thread Work: `1436 ms`
- Unused JavaScript: `300 ms`

### Порівняння результатів

#### Головна сторінка

- Performance Score: `71 -> 96`
- FCP: `923 ms -> 948 ms`
- LCP: `4294 ms -> 1830 ms`
- TBT: `558 ms -> 211 ms`
- CLS: `0 -> 0`

Висновок:

Головна сторінка покращилась суттєво. Найбільший ефект дали серверне формування даних, відкладене завантаження графіків і зменшення зайвого JavaScript.

#### Сторінка станції

- Performance Score: `95 -> 91`
- FCP: `924 ms -> 929 ms`
- LCP: `1912 ms -> 2515 ms`
- TBT: `240 ms -> 301 ms`
- CLS: `0 -> 0`
- Server Response Time: `202 ms -> 14 ms`
- Main Thread Work: `1584 ms -> 1436 ms`

Висновок:

Сторінка станції вже мала дуже сильний baseline до оптимізації, тому запас для росту був невеликий. Після змін суттєво покращились серверна частина, стабільність деплою і внутрішня архітектура. Загальний Lighthouse Score трохи знизився, хоча server response і main-thread metrics стали кращими. Це означає, що головний подальший резерв оптимізації саме для цієї сторінки пов’язаний з рендером графіка, а не з сервером.

## Частина 3. Підготовка до деплою

### Налаштування Git-репозиторію

Автоматично з коду я підготував те, що можна зробити локально:

- додано CI workflow;
- додано `typecheck` script;
- структура проєкту готова до публікації в GitHub.

Що потрібно зробити вручну:

1. Створити новий репозиторій на GitHub.
2. Додати remote:

```bash
git remote add origin https://github.com/<username>/<repo>.git
```

3. Виконати коміти:

```bash
git add .
git commit -m "feat: add performance optimizations and deployment setup"
```

4. Завантажити код:

```bash
git push -u origin main
```

### Створений CI workflow

Файл:

- `.github/workflows/ci.yml`

Що робить workflow:

- запускається при `push` у `main` або `master`;
- запускається при `pull_request` у `main` або `master`;
- виконує:
  - `npm ci`
  - `npm run lint`
  - `npm run typecheck`
  - `npm run build`

## Частина 4. Підготовка до деплою на Vercel

Я не можу автоматично створити тобі GitHub репозиторій або підключити акаунт Vercel замість тебе, бо це потребує ручної авторизації. Нижче точні кроки, які треба зробити.

### 1. Підключення GitHub репозиторію до Vercel

1. Перейди на [Vercel](https://vercel.com/).
2. Увійди через GitHub.
3. Натисни `Add New -> Project`.
4. Обери свій GitHub репозиторій `eco-monitoring`.
5. Натисни `Import`.

### 2. Build settings

Для Next.js Vercel зазвичай сам визначає всі параметри.

Очікувані значення:

- Framework Preset: `Next.js`
- Build Command: `next build`
- Output Directory: залишити порожнім
- Install Command: `npm install` або `npm ci`

### 3. Змінні оточення для production

Потрібно додати такі env vars:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- `LOG_LEVEL`

Рекомендовані значення:

```env
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-N7J1B00KXW
LOG_LEVEL=info
```

### 4. Розділення середовищ

Рекомендація:

- `development`: локально через `.env.local`
- `production`: через Vercel Environment Variables

У Vercel бажано додати env vars мінімум для:

- Production
- Preview

### 5. Автоматичний деплой

Після підключення репозиторію Vercel автоматично:

- робить production deploy при merge/push у `main`;
- створює preview deploy для кожної гілки або pull request.

Тобто окремо налаштовувати preview-deploy майже не потрібно — це стандартна поведінка Vercel.

### 6. Перевірка після деплою

Після першого deploy:

1. Відкрий production URL.
2. Перевір:
   - головну сторінку;
   - сторінку станції;
   - роботу карти;
   - роботу графіків;
   - API routes;
   - відправку аналітики.

3. Додатково проглянь:
   - вкладку `Functions` у Vercel;
   - вкладку `Deployments`;
   - build logs.

## Файли, створені або змінені в межах лабораторної №4

### Нові файли

- `src/lib/server/monitoring-data.ts`
- `src/components/HomePageClient.tsx`
- `.github/workflows/ci.yml`
- `docs/lab4-report.md`

### Змінені файли

- `src/app/page.tsx`
- `src/app/stations/[id]/page.tsx`
- `src/components/MapWrapper.tsx`
- `src/components/Map.tsx`
- `src/components/Charts.tsx`
- `src/components/StationChart.tsx`
- `src/components/GoogleAnalytics.tsx`
- `src/components/Navbar.tsx`
- `src/app/layout.tsx`
- `src/app/api/measurements/route.ts`
- `src/app/api/stations/route.ts`
- `src/app/api/stations/[id]/route.ts`
- `src/app/api/stations/[id]/current/route.ts`
- `next.config.ts`
- `package.json`
- `eslint.config.mjs`
- `.gitignore`

## Перевірки

Після внесення змін було успішно виконано:

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Загальний висновок

У межах лабораторної роботи було проведено аудит продуктивності вебзастосунку, виявлено ключові вузькі місця та реалізовано практичні оптимізації. Найбільший ефект досягнуто на головній сторінці завдяки переходу до серверного отримання даних, lazy loading важких компонентів і зменшенню обсягу JavaScript. Окрім цього, застосунок було підготовлено до деплою: налаштовано кешування, спрощено архітектуру доступу до даних, додано CI workflow і визначено ручні кроки для GitHub та Vercel. У результаті проєкт став більш продуктивним, краще підготовленим до production-середовища і зручнішим для подальшого розгортання та підтримки.
