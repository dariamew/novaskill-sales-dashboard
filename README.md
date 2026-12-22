# NovaSkill — аналитический лендинг и Telegram-бот

Тестовое задание на позицию AI Intern Product Manager / AI Intern Product Builder (Vibe Coding) в LENIVINS.AI.

Дашборд помогает коммерческому директору оценить переход продаж в собственную команду и потребность в штате. Второй компонент принимает демонстрационный email из Telegram и сохраняет его в Google Таблицу, которая также содержит материалы по дашборду.

## Состояние

**Обе задачи завершены, опубликованы и проверены на production.**

Все семь блоков отчёта, четыре обязательных интерактива и расчётная модель реализованы. [Публичный дашборд](https://novaskill-sales-dashboard.vercel.app/) развёрнут через Vercel. Исходники доступны в [репозитории GitHub](https://github.com/dariamew/novaskill-sales-dashboard), изменения ветки `main` автоматически публикуются. Итоговая [Google Таблица](https://docs.google.com/spreadsheets/d/1lwnxVXJGKds_moD5B_MejfGtbOty3eQXiwflu6LkjkM/edit) принадлежит пользователю, открыта по ссылке на чтение и содержит ссылки на сайт, код и Telegram-бота. [@iloyou_novaskill2_bot](https://t.me/iloyou_novaskill2_bot) принимает тестовый email и записывает его в лист `Задача 2` этой таблицы. Сквозная проверка выполнена пользователем и подтверждена данными листа.

Согласованный порядок — сначала готовый дашборд, затем бот и полный комплект сдачи.

## Документация

- [Исходное ТЗ](https://docs.google.com/document/d/16hpFsfGvCshvciyXi9YDTtH08Ld8LyjvkUxwPNRaM44/edit?tab=t.0)
- [Правила проекта](AGENTS.md)
- [Требования, структура интерфейса и план реализации](docs/PLAN.md)
- [Архитектура, формулы и журнал решений](docs/ARCHITECTURE.md)
- [Материалы для сдачи и рабочий журнал](docs/SUBMISSION.md)

## Локальный запуск

Стек — Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 6.0.3, CSS, Lucide и локальный шрифт Inter. Версии зафиксированы в `package.json` и `package-lock.json`. Проверенная среда — Node.js 24.16.0 и npm 11.13.0; требуется Node.js 22 или выше.

Из корневой директории проекта:

```powershell
npm ci
npm run dev
```

Страница доступна по адресу [http://localhost:3000](http://localhost:3000). При занятости порта использовать `npm run dev -- --port 3001`.

## Проверки и production-сборка

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
npm run start
```

Для браузерных проверок после `npm run build` установите Chromium из Playwright (однократно) или используйте уже установленный Google Chrome.

```powershell
npx playwright install chromium
npm run test:browser
```

В Windows с установленным Chrome допустим запуск без установки дополнительного браузера.

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:browser
```

Playwright запускает отдельный production-сервер на порту 3100. Снимки и отчёт при сбое находятся в `test-results/`. Основной сценарий проверяется в трёх размерах экрана.

Для дашборда переменные окружения не требуются.

## Настройка Telegram-бота

1. Создать в итоговом файле лист `Задача 2` с заголовками `Email`, `Получено (UTC)`, `Update ID`. Открыть Расширения → Apps Script и вставить код из `integrations/apps-script/Code.gs`. Для другого файла изменить `SPREADSHEET_ID`.
2. В настройках Apps Script добавить Script Property `APPS_SCRIPT_SHARED_SECRET` со случайным секретом. Запустить `setupSheet`, согласовать разрешение на Google Таблицы. Создать развёртывание типа «Веб-приложение» с выполнением от имени владельца и доступом «Все». Скопировать URL с окончанием `/exec`. Код проверяет секрет и обращается только к указанному листу.
3. В Vercel открыть Environment Variables проекта. Добавить в Production `TELEGRAM_BOT_TOKEN` (из BotFather), `TELEGRAM_WEBHOOK_SECRET` (отдельный случайный секрет), `APPS_SCRIPT_WEB_APP_URL`, `APPS_SCRIPT_SHARED_SECRET` (тот же, что в Apps Script) и `TELEGRAM_SETUP_SECRET` (временный случайный секрет). Перечень есть в [.env.example](.env.example). Секреты хранить в защищённых настройках сервиса.
4. Развернуть актуальную версию приложения. Открыть `/api/telegram/setup` на его production-домене, ввести временный секрет. Маршрут проверяет имя бота и регистрирует webhook Telegram. При переносе проекта изменить фиксированный домен и username в `lib/bot/config.ts`.
5. Проверить `/start`, невалидный текст и `candidate+demo@example.com` в Telegram. Убедиться, что бот подтвердил успешную запись и строка появилась в листе `Задача 2`. Удалить `TELEGRAM_SETUP_SECRET` из Vercel, повторно развернуть приложение и проверить HTTP 404 на `/api/telegram/setup`.

Для обновления Apps Script сохранить код и выпустить новую версию текущего развёртывания через «Управление развертываниями», сохранив URL. Для изменения webhook повторить шаги регистрации. Пользователи таблицы видят демонстрационные email, поэтому бот просит использовать вымышленные адреса.

## Фактическая проверка

Локально успешно выполнены ESLint, TypeScript, 15 тестов модели, production-сборка и 3 сценария Playwright в Chrome при ширине 360, 768 и 1440 px. Проверены переключатели периода и воронки, сценарии дефицита, баланса и резерва, граничные значения, переход к рекомендации, отсутствие горизонтального переполнения и ошибок JavaScript. Статическая страница `/` успешно сформирована при сборке. На production повторно проверены все четыре обязательных интерактива, отсутствие ошибок в консоли и доступ к сайту и таблице обычными HTTP-запросами без авторизации (200 OK). Подробный статус публикации и сдачи — в [документации](docs/SUBMISSION.md).

После добавления бота успешно пройдены ESLint, TypeScript, 38 тестов Vitest (15 расчётных, 23 для Telegram и Apps Script), production build и повторные 3 браузерных теста. Проверка на production: Telegram принял `candidate+demo@example.com`, подтвердил сохранение, запись появилась в листе `Задача 2`. Сообщение `проверка` вызвало подсказку и не добавило строку. Повтор update_id проверен автоматическими тестами. Запрос без секрета к webhook получил HTTP 401, к опубликованному Apps Script — `unauthorized`; временный маршрут регистрации после удаления ключа вернул HTTP 404. Публичный сайт и CSV-экспорт таблицы отвечают HTTP 200.
