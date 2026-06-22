(function () {
  const runtime = window.SGUGIT_RUNTIME;
  const root = document.getElementById('program-page-root');

  if (!runtime || !root) {
    return;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeSlug(value) {
    return String(value || '').trim().replace(/^#/, '').replace(/^slug=/, '');
  }

  function readSlugFromPathname(pathname) {
    const normalizedPath = String(pathname || '').replace(/\\/g, '/');
    const match = normalizedPath.match(/\/programs\/([^/]+)\/?(?:index\.html)?$/i);
    return match ? normalizeSlug(match[1]) : '';
  }

  function getSlug() {
    const params = new URLSearchParams(window.location.search);
    const slugFromQuery = normalizeSlug(params.get('slug'));
    if (slugFromQuery) {
      try {
        window.sessionStorage.setItem('sgugit-last-program-slug', slugFromQuery);
      } catch (error) {
        console.warn('Failed to persist slug in sessionStorage', error);
      }
      return slugFromQuery;
    }

    const slugFromHash = normalizeSlug(window.location.hash);
    if (slugFromHash) {
      return slugFromHash;
    }

    const slugFromPath = readSlugFromPathname(window.location.pathname);
    if (slugFromPath) {
      return slugFromPath;
    }

    try {
      const slugFromStorage = normalizeSlug(window.sessionStorage.getItem('sgugit-last-program-slug'));
      if (slugFromStorage) {
        return slugFromStorage;
      }
    } catch (error) {
      console.warn('Failed to read slug from sessionStorage', error);
    }

    const slugFromReferrer = readSlugFromPathname(document.referrer);
    if (slugFromReferrer) {
      return slugFromReferrer;
    }

    return '';
  }

  function renderNotFound(slug) {
    root.innerHTML = `
      <section class="hero hero--program">
        <div class="shell hero__copy">
          <div class="eyebrow">Страница программы</div>
          <h1>Программа не найдена</h1>
          <p class="hero__lead">В реестре нет записи со slug <code>${escapeHtml(slug || '—')}</code>. Вернись в каталог и проверь ссылку или открой программу из админпанели.</p>
          <div class="hero__chips">
            <a class="button" href="index.html#catalog">Перейти в каталог</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderProgram(program, registry) {
    const formsRows = program.forms
      .map(
        (item) => `
          <tr>
            <td>${escapeHtml(item.mode)}</td>
            <td>${runtime.formatNumber(item.budget)}</td>
            <td>${runtime.formatMoney(item.tuition)}</td>
          </tr>
        `,
      )
      .join('');

    const sourceLinks = [
      ['Страница программ', program.sourceLinks.programs],
      ['Раздел приема', program.sourceLinks.admission],
      ['Бюджетные и платные места', program.sourceLinks.budgets],
      ['Стоимость обучения', program.sourceLinks.tuition],
      ['Вступительные испытания', program.sourceLinks.tests],
    ]
      .filter((item) => item[1])
      .map(
        ([label, href]) => `
          <a class="link-card" href="${escapeHtml(href)}" target="_blank" rel="noopener">
            <span class="link-card__eyebrow">Официальный источник</span>
            <strong>${escapeHtml(label)}</strong>
            <span>${escapeHtml(href)}</span>
          </a>
        `,
      )
      .join('');

    const admissionBlock = program.admission
      ? `
        <article class="content-card">
          <div class="section-heading section-heading--tight">
            <span class="section-heading__eyebrow">Поступление</span>
            <h2>Экзамены и ориентир по конкурсу</h2>
          </div>
          <p><strong>Экзамены:</strong> ${program.admission.exams.map((group) => escapeHtml(group.join(' / '))).join(' + ')}</p>
          <p><strong>Проходной балл 2025:</strong> ${program.admission.passingScore2025 == null ? 'не опубликован' : program.admission.passingScore2025}</p>
          <p class="mini-note">${escapeHtml(registry.consultation.note)}</p>
          <a class="button button--small" href="index.html#consultation">Открыть консультацию</a>
        </article>
      `
      : `
        <article class="content-card">
          <div class="section-heading section-heading--tight">
            <span class="section-heading__eyebrow">Поступление</span>
            <h2>Автоматическая оценка пока не настроена</h2>
          </div>
          <p>Для этой программы в реестре пока нет набора экзаменов и ориентировочного проходного балла. Проверь официальный раздел приема или дополни запись через админпанель.</p>
        </article>
      `;

    root.innerHTML = `
      <section class="hero hero--program">
        <div class="shell hero__grid">
          <div class="hero__copy">
            <div class="eyebrow">${escapeHtml(program.level)}</div>
            <div class="breadcrumbs">
              <a href="index.html#catalog">Каталог программ</a>
              <span>/</span>
              <span>${escapeHtml(program.slug)}</span>
            </div>
            <h1>${escapeHtml(program.title)}</h1>
            <p class="hero__lead">${escapeHtml(program.summary)}</p>
            <div class="hero__chips">
              <span class="chip">${escapeHtml(program.code)}</span>
              <span class="chip">${escapeHtml(program.profileLabel)}: ${escapeHtml(program.profile)}</span>
              <span class="chip">Slug: ${escapeHtml(program.slug)}</span>
            </div>
          </div>
          <aside class="hero-panel">
            <div class="hero-panel__accent">${escapeHtml(program.accent)}</div>
            <dl class="facts-list">
              <div>
                <dt>${escapeHtml(program.kindLabel)}</dt>
                <dd>${escapeHtml(program.code)} · ${escapeHtml(program.title)}</dd>
              </div>
              <div>
                <dt>${escapeHtml(program.profileLabel)}</dt>
                <dd>${escapeHtml(program.profile)}</dd>
              </div>
              <div>
                <dt>Формы обучения</dt>
                <dd>${escapeHtml(program.forms.map((item) => item.mode).join(', '))}</dd>
              </div>
              <div>
                <dt>Минимальная стоимость</dt>
                <dd>${runtime.formatMoney(program.minTuition)}</dd>
              </div>
              <div>
                <dt>Всего бюджетных мест</dt>
                <dd>${runtime.formatNumber(program.totalBudget)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section class="section">
        <div class="shell section-grid">
          <article class="content-card">
            <div class="section-heading section-heading--tight">
              <span class="section-heading__eyebrow">Описание</span>
              <h2>Что уже есть в карточке программы</h2>
            </div>
            <p>${escapeHtml(program.recommendation)}</p>
            <p>Эта страница строится по общему шаблону и берёт данные из текущего реестра. Если запись изменить в админпанели, динамическая страница обновится автоматически при следующем открытии.</p>
          </article>
          ${admissionBlock}
        </div>
      </section>

      <section class="section section--muted">
        <div class="shell">
          <div class="section-heading section-heading--tight">
            <span class="section-heading__eyebrow">Формы обучения</span>
            <h2>Бюджет и стоимость</h2>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Форма</th>
                  <th>Бюджет</th>
                  <th>Стоимость в год</th>
                </tr>
              </thead>
              <tbody>${formsRows}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell">
          <div class="section-heading section-heading--tight">
            <span class="section-heading__eyebrow">Источники</span>
            <h2>Официальные страницы СГУГиТа</h2>
          </div>
          <div class="links-grid">${sourceLinks}</div>
        </div>
      </section>
    `;

    document.title = `${program.code} ${program.title} — ${program.profile} | СГУГиТ`;
  }

  function init() {
    const registry = runtime.loadRegistry();
    const slug = getSlug();
    const program = runtime.findProgramBySlug(registry, slug);

    if (!program) {
      renderNotFound(slug);
      return;
    }

    renderProgram(program, registry);
  }

  init();
})();
