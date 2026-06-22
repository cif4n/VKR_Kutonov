# СГУГиТ · Каталог программ, консультация и админпанель

Проект вырос из одного лендинга направления 09.03.02 в управляемый каталог программ СГУГиТа. Сейчас это статический frontend без сервера, в котором есть:

- каталог направлений и профилей;
- динамическая страница программы по `slug`;
- локальная админпанель для добавления и редактирования записей;
- консультационный помощник по поступлению с ориентировочной оценкой шансов.

Актуальность официальных данных, зашитых в базовый реестр: `2026-04-08`.

## Что внутри

- [index.html](./index.html) — единый интерфейс каталога, консультации и админпанели.
- [program.html](./program.html) — динамический шаблон страницы программы по `slug`.
- [program-registry.json](./program-registry.json) — базовый JSON-реестр.
- [assets/js/program-registry.js](./assets/js/program-registry.js) — тот же реестр в виде JS-бандла для работы без `fetch`.
- `programs/<slug>/index.html` — redirect-страницы для существующих адресов программ.
- [assets/js/registry-runtime.js](./assets/js/registry-runtime.js) — общая логика реестра, `localStorage` и оценки шансов.
- [assets/js/app.js](./assets/js/app.js) — каталог, консультация и админка.
- [assets/js/program-page.js](./assets/js/program-page.js) — рендер страницы программы.
- [scripts/build-pages.js](./scripts/build-pages.js) — генератор реестра и redirect-страниц.
- [data/program-source.json](./data/program-source.json) — исходный набор программ и параметров приема.

## Как работает админпанель

- Все правки сохраняются локально в браузере через `localStorage`.
- После сохранения изменения сразу отражаются в каталоге, реестре и на странице `program.html?slug=...`.
- Для существующих сгенерированных адресов `programs/<slug>/` используются redirect-страницы, которые ведут на динамический шаблон.
- Для публикации изменений в репозиторий нужно выгрузить JSON из админпанели и перенести его в исходный реестр вручную.

## Как работает консультация

Помощник не обращается к внешней LLM и работает локально по правилам, зафиксированным в базовом реестре:

- учитывает минимальные баллы по предметам для приема 2026 года;
- учитывает индивидуальные достижения, включая ГТО и волонтерство;
- поддерживает сценарии с олимпиадным правом `БВИ` и правом на `100 баллов`;
- сравнивает конкурсный балл с официальными проходными баллами 2025 года там, где они опубликованы.

Оценка шансов ориентировочная и не заменяет правила приема.

## Структура

```text
.
├── index.html
├── program.html
├── program-registry.json
├── programs/
├── data/
│   └── program-source.json
├── scripts/
│   └── build-pages.js
└── assets/
    ├── css/
    │   └── style.css
    └── js/
        ├── app.js
        ├── program-page.js
        ├── program-registry.js
        └── registry-runtime.js
```

## Как пересобрать

Требуется Node.js 18+.

```bash
node scripts/build-pages.js
```

Скрипт обновляет:

- `program-registry.json`
- `assets/js/program-registry.js`
- каталог `programs/`

`index.html` и `program.html` теперь поддерживаются вручную и генератором не перезаписываются.

## Официальные источники

- Бакалавриат и специалитет: <https://education.sgugit.ru/abiturientam/programmy-obucheniya/bakalavriat-spetsialitet/>
- Стоимость обучения: <https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/stoimost-obucheniya/>
- Бюджетные места: <https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/byudzhetnie-i-platnye-mesta/>
- Вступительные испытания: <https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/vstupitelnye-ispytaniya/>
- Индивидуальные достижения: <https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/individualnye-dostizheniya/>
- Льготы и олимпиады: <https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/lgoty-pri-postuplenii/>
- Проходные баллы 2025: <https://education.sgugit.ru/upload/abitur/2025/prokhodnye-bally/Prokhodnye_bally_O.pdf>
- Магистратура: <https://education.sgugit.ru/abiturientam/programmy-obucheniya/magistratura/>
- Аспирантура: <https://education.sgugit.ru/abiturientam/programmy-obucheniya/aspirantura/>

## Ограничение

Поскольку проект остается статическим frontend без backend, админпанель не изменяет файлы репозитория напрямую, а консультация не подключена к внешней LLM. Для реального серверного AI-чата потребуется отдельный backend или proxy-слой для безопасной работы с API-ключом.
