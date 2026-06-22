(function () {
  const runtime = window.SGUGIT_RUNTIME;

  if (!runtime) {
    return;
  }

  let registry = runtime.loadRegistry();
  let activeFilter = 'all';
  let activeSearch = '';

  const heroDate = document.getElementById('hero-date');
  const heroChips = document.getElementById('hero-chips');
  const searchInput = document.getElementById('search-input');
  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const catalogGrid = document.getElementById('catalog-grid');
  const registryBody = document.getElementById('registry-body');
  const resultsCount = document.getElementById('results-count');
  const totalCount = document.getElementById('total-count');

  const consultChatLog = document.getElementById('consult-chat-log');
  const consultTextForm = document.getElementById('consult-text-form');
  const consultTextInput = document.getElementById('consult-text-input');
  const consultLevel = document.getElementById('consult-level');
  const consultProgram = document.getElementById('consult-program');
  const consultationForm = document.getElementById('consultation-form');
  const recommendProgramsButton = document.getElementById('recommend-programs');
  const achievementList = document.getElementById('achievement-list');
  const consultBudgetOnly = document.getElementById('consult-budget-only');
  const specialRight = document.getElementById('special-right');
  const specialRightSubject = document.getElementById('special-right-subject');
  const specialRightSubjectField = document.getElementById('special-right-subject-field');
  const consultationNote = document.getElementById('consultation-note');

  const adminStatus = document.getElementById('admin-status');
  const exportRegistryButton = document.getElementById('export-registry');
  const resetRegistryButton = document.getElementById('reset-registry');
  const adminProgramBody = document.getElementById('admin-program-body');
  const adminForm = document.getElementById('admin-form');
  const adminEditSlug = document.getElementById('admin-edit-slug');
  const adminFormTitle = document.getElementById('admin-form-title');
  const adminCategory = document.getElementById('admin-category');
  const adminCode = document.getElementById('admin-code');
  const adminTitle = document.getElementById('admin-title');
  const adminProfile = document.getElementById('admin-profile');
  const adminExam1 = document.getElementById('admin-exam-1');
  const adminExam2 = document.getElementById('admin-exam-2');
  const adminExam3 = document.getElementById('admin-exam-3');
  const adminPassingScore = document.getElementById('admin-passing-score');
  const adminSlugPreview = document.getElementById('admin-slug-preview');
  const adminFormsList = document.getElementById('admin-forms-list');
  const addFormRowButton = document.getElementById('add-form-row');
  const cancelEditButton = document.getElementById('cancel-edit');
  const formRowTemplate = document.getElementById('form-row-template');

  const subjectInputMap = {
    'Русский язык': document.getElementById('score-russian'),
    'Математика': document.getElementById('score-math'),
    'Информатика': document.getElementById('score-informatics'),
    'Физика': document.getElementById('score-physics'),
    'Обществознание': document.getElementById('score-social'),
    'История': document.getElementById('score-history'),
    'География': document.getElementById('score-geography'),
    'Химия': document.getElementById('score-chemistry'),
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function addChatMessage(role, title, content) {
    const article = document.createElement('article');
    article.className = `chat-message chat-message--${role}`;
    article.innerHTML = `
      <div class="chat-message__title">${escapeHtml(title)}</div>
      <div class="chat-message__body">${content}</div>
    `;
    consultChatLog.appendChild(article);
    consultChatLog.scrollTop = consultChatLog.scrollHeight;
  }

  function buildProgramCard(program) {
    return `
      <article class="program-card">
        <div class="program-card__top">
          <span class="pill">${escapeHtml(program.shortLevel)}</span>
          <span class="program-card__code">${escapeHtml(program.code)}</span>
        </div>
        <h3>${escapeHtml(program.title)}</h3>
        <p>${escapeHtml(program.profileLabel)}: ${escapeHtml(program.profile)}</p>
        <dl class="program-card__meta">
          <div>
            <dt>Формы</dt>
            <dd>${escapeHtml(program.forms.map((item) => item.mode).join(', '))}</dd>
          </div>
          <div>
            <dt>Бюджет</dt>
            <dd>${runtime.formatNumber(program.totalBudget)}</dd>
          </div>
          <div>
            <dt>От</dt>
            <dd>${runtime.formatMoney(program.minTuition)}</dd>
          </div>
        </dl>
        <div class="program-card__footer">
          <code>${escapeHtml(program.slug)}</code>
          <a class="button button--small" href="${escapeHtml(program.path)}">Открыть страницу</a>
        </div>
      </article>
    `;
  }

  function buildRegistryRow(program) {
    return `
      <tr>
        <td>${escapeHtml(program.level)}</td>
        <td>${escapeHtml(program.code)}</td>
        <td>${escapeHtml(program.title)}</td>
        <td>${escapeHtml(program.profile)}</td>
        <td><code>${escapeHtml(program.slug)}</code></td>
        <td><a href="${escapeHtml(program.path)}">${escapeHtml(program.path)}</a></td>
      </tr>
    `;
  }

  function getFilteredPrograms() {
    return registry.programs.filter((program) => {
      if (activeFilter !== 'all' && program.category !== activeFilter) {
        return false;
      }

      if (activeSearch && !program.searchIndex.includes(activeSearch)) {
        return false;
      }

      return true;
    });
  }

  function renderHero() {
    heroDate.textContent = `Обновлено ${registry.sourceDate}`;
    heroChips.innerHTML = [
      `Всего страниц: ${registry.counts.total}`,
      `Бакалавриат: ${registry.counts.bachelor}`,
      `Специалитет: ${registry.counts.specialist}`,
      `Магистратура: ${registry.counts.master}`,
      `Аспирантура: ${registry.counts.postgraduate}`,
      runtime.hasLocalRegistry() ? 'Есть локальные правки' : 'Локальных правок нет',
    ]
      .map((item) => `<span class="chip">${escapeHtml(item)}</span>`)
      .join('');
  }

  function renderCatalog() {
    const filtered = getFilteredPrograms();
    catalogGrid.innerHTML = filtered.map(buildProgramCard).join('');
    registryBody.innerHTML = filtered.map(buildRegistryRow).join('');
    resultsCount.textContent = String(filtered.length);
    totalCount.textContent = String(registry.programs.length);
  }

  function renderConsultPrograms() {
    const level = consultLevel.value;
    const options = registry.programs.filter((program) => {
      if (!(program.category === 'bachelor' || program.category === 'specialist')) {
        return false;
      }

      return level === 'all' ? true : program.category === level;
    });

    consultProgram.innerHTML = [
      '<option value="">Выберите программу</option>',
      ...options.map(
        (program) =>
          `<option value="${escapeHtml(program.slug)}">${escapeHtml(`${program.code} · ${program.title} · ${program.profile}`)}</option>`,
      ),
    ].join('');
  }

  function renderAchievements() {
    achievementList.innerHTML = runtime.achievementOptions
      .map(
        (item) => `
          <label class="check-item">
            <input type="checkbox" value="${escapeHtml(item.id)}">
            <span>${escapeHtml(item.label)} (+${item.points})</span>
          </label>
        `,
      )
      .join('');
  }

  function updateSpecialRightField() {
    specialRightSubjectField.classList.toggle('is-hidden', specialRight.value !== 'hundred');
  }

  function getApplicant() {
    const subjectScores = {};
    Object.entries(subjectInputMap).forEach(([subject, input]) => {
      const value = Number(input.value);
      if (Number.isFinite(value) && input.value !== '') {
        subjectScores[subject] = value;
      }
    });

    const achievements = Array.from(achievementList.querySelectorAll('input:checked')).map((input) => input.value);

    return {
      subjectScores,
      achievements,
      specialRight: specialRight.value,
      specialRightSubject: specialRightSubject.value,
    };
  }

  function renderConsultationIntro() {
    consultationNote.textContent = registry.consultation.note;
    addChatMessage(
      'assistant',
      'ИИ-консультант',
      `
        <p>Я ориентируюсь на официальные правила СГУГиТа для приёма <strong>2026 года</strong> и на опубликованные проходные баллы <strong>2025 года</strong> там, где они есть.</p>
        <p>Могу:</p>
        <ul>
          <li>оценить шансы по конкретной программе;</li>
          <li>подсказать, какие направления выглядят реалистично по твоим баллам;</li>
          <li>объяснить, как учитываются ГТО, волонтёрство, олимпиадные права и другие достижения.</li>
        </ul>
      `,
    );
  }

  function summarizeApplicant(applicant) {
    const scores = Object.entries(applicant.subjectScores)
      .map(([subject, score]) => `${subject}: ${score}`)
      .join(', ');
    const achievements = applicant.achievements.length
      ? applicant.achievements.join(', ')
      : 'без дополнительных достижений';
    const special =
      applicant.specialRight === 'none'
        ? 'без олимпиадного права'
        : applicant.specialRight === 'bvi'
          ? 'право БВИ'
          : `право 100 баллов по предмету «${applicant.specialRightSubject}»`;

    return `Баллы: ${scores || 'не указаны'}. Достижения: ${achievements}. Особые права: ${special}.`;
  }

  function evaluateSelectedProgram(skipUserMessage) {
    const slug = consultProgram.value;
    if (!slug) {
      addChatMessage('assistant', 'ИИ-консультант', '<p>Сначала выбери конкретную программу в блоке консультации.</p>');
      return;
    }

    const program = runtime.findProgramBySlug(registry, slug);
    const applicant = getApplicant();
    if (!skipUserMessage) {
      addChatMessage('user', 'Абитуриент', `<p>${escapeHtml(summarizeApplicant(applicant))}</p>`);
    }
    const evaluation = runtime.evaluateProgram(program, applicant);

    let body = `<p><strong>${escapeHtml(program.code)} ${escapeHtml(program.title)}</strong></p>`;
    body += `<p>${escapeHtml(evaluation.summary)}</p>`;

    if (evaluation.examDetails && evaluation.examDetails.length) {
      body += `
        <div class="mini-note">
          <strong>Засчитанная комбинация:</strong>
          ${evaluation.examDetails.map((item) => `${escapeHtml(item.subject)} — ${item.score}`).join(', ')}
        </div>
      `;
    }

    if (program.admission && program.admission.exams) {
      body += `
        <div class="mini-note">
          <strong>Требуемые экзамены:</strong>
          ${program.admission.exams.map((group) => escapeHtml(group.join(' / '))).join(' + ')}
        </div>
      `;
    }

    addChatMessage('assistant', 'ИИ-консультант', body);
  }

  function recommendByScores(skipUserMessage) {
    const applicant = getApplicant();
    if (!skipUserMessage) {
      addChatMessage('user', 'Абитуриент', `<p>Подбери направления. ${escapeHtml(summarizeApplicant(applicant))}</p>`);
    }
    const matches = runtime.recommendPrograms(registry, applicant, {
      level: consultLevel.value,
      onlyWithBudget: consultBudgetOnly.checked,
    }).slice(0, 5);

    if (!matches.length) {
      addChatMessage(
        'assistant',
        'ИИ-консультант',
        '<p>По введённым данным я не нашёл ни одной программы с автоматической оценкой. Проверь, что баллы по нужным предметам заполнены, или выключи фильтр “только с бюджетом”.</p>',
      );
      return;
    }

    const html = `
      <p>По текущим баллам и достижениям стоит посмотреть эти программы:</p>
      <ol class="ranked-list">
        ${matches
          .map(
            ({ program, evaluation }) => `
              <li>
                <strong>${escapeHtml(program.code)} ${escapeHtml(program.title)}</strong><br>
                <span>${escapeHtml(program.profile)}</span><br>
                <span>${escapeHtml(evaluation.summary)}</span><br>
                <a href="${escapeHtml(program.path)}">Открыть страницу программы</a>
              </li>
            `,
          )
          .join('')}
      </ol>
    `;

    addChatMessage('assistant', 'ИИ-консультант', html);
  }

  function answerTextPrompt(message) {
    const text = message.trim().toLowerCase();
    if (!text) {
      return;
    }

    addChatMessage('user', 'Абитуриент', `<p>${escapeHtml(message)}</p>`);

    if (text.includes('гто')) {
      addChatMessage(
        'assistant',
        'ИИ-консультант',
        `<p>За знак ГТО СГУГиТ начисляет <strong>3 дополнительных балла</strong> как индивидуальное достижение. Они входят в общий лимит индивидуальных достижений, который в консультации ограничен <strong>10 баллами</strong>.</p><p><a href="${escapeHtml(registry.consultation.sources.individualAchievements)}" target="_blank" rel="noopener">Официальная страница индивидуальных достижений</a>.</p>`,
      );
      return;
    }

    if (text.includes('олимпи')) {
      addChatMessage(
        'assistant',
        'ИИ-консультант',
        `<p>По олимпиадам есть два режима:</p><ul><li><strong>особые права</strong> — БВИ или 100 баллов по предмету, если олимпиада и профиль подходят под правила;</li><li><strong>дополнительные баллы</strong> — например, до 10 баллов за отдельные олимпиадные достижения.</li></ul><p>Для точной оценки всегда нужно сверять профиль олимпиады с официальной таблицей льгот СГУГиТа.</p><p><a href="${escapeHtml(registry.consultation.sources.olympiadBenefits)}" target="_blank" rel="noopener">Официальная страница льгот и олимпиад</a>.</p>`,
      );
      return;
    }

    if (text.includes('миним') || text.includes('порог')) {
      const scores = Object.entries(registry.consultation.minimumSubjectScores)
        .map(([subject, score]) => `<li>${escapeHtml(subject)} — ${score}</li>`)
        .join('');
      addChatMessage(
        'assistant',
        'ИИ-консультант',
        `<p>Минимальные баллы 2026 года для бакалавриата и специалитета:</p><ul>${scores}</ul><p><a href="${escapeHtml(registry.consultation.sources.entranceTests)}" target="_blank" rel="noopener">Официальная страница вступительных испытаний</a>.</p>`,
      );
      return;
    }

    if (text.includes('куда') || text.includes('подоб') || text.includes('направлен')) {
      recommendByScores(true);
      return;
    }

    if (text.includes('шанс') || text.includes('поступ')) {
      evaluateSelectedProgram(true);
      return;
    }

    addChatMessage(
      'assistant',
      'ИИ-консультант',
      '<p>Я лучше всего отвечаю на вопросы про баллы, проходные, ГТО, олимпиады и подбор направлений. Можешь либо написать вопрос конкретнее, либо воспользоваться формой справа.</p>',
    );
  }

  function renderAdminStatus() {
    adminStatus.innerHTML = [
      `Записей в реестре: ${registry.programs.length}`,
      runtime.hasLocalRegistry() ? 'Локальная версия активна' : 'Используется базовый реестр',
      `Дата исходных данных: ${registry.sourceDate}`,
    ]
      .map((item) => `<span class="chip">${escapeHtml(item)}</span>`)
      .join('');
  }

  function renderAdminPrograms() {
    adminProgramBody.innerHTML = registry.programs
      .slice()
      .sort((left, right) => `${left.code} ${left.title}`.localeCompare(`${right.code} ${right.title}`, 'ru'))
      .map(
        (program) => `
          <tr>
            <td>${escapeHtml(program.code)}</td>
            <td>${escapeHtml(program.title)}</td>
            <td>${escapeHtml(program.profile)}</td>
            <td class="admin-actions">
              <button class="button button--ghost button--tiny" type="button" data-edit-program="${escapeHtml(program.slug)}">Редактировать</button>
              <button class="button button--ghost button--tiny" type="button" data-delete-program="${escapeHtml(program.slug)}">Удалить</button>
            </td>
          </tr>
        `,
      )
      .join('');
  }

  function createFormRow(data) {
    const fragment = formRowTemplate.content.cloneNode(true);
    const row = fragment.querySelector('.form-row');
    const modeField = row.querySelector('[data-form-field="mode"]');
    const budgetField = row.querySelector('[data-form-field="budget"]');
    const tuitionField = row.querySelector('[data-form-field="tuition"]');

    if (data) {
      modeField.value = data.mode || 'Очная';
      budgetField.value = data.budget ?? 0;
      tuitionField.value = data.tuition ?? '';
    }

    row.querySelector('[data-remove-form-row]').addEventListener('click', function () {
      row.remove();
    });

    adminFormsList.appendChild(fragment);
  }

  function resetAdminForm() {
    adminEditSlug.value = '';
    adminFormTitle.textContent = 'Добавить направление';
    adminCategory.value = 'bachelor';
    adminCode.value = '';
    adminTitle.value = '';
    adminProfile.value = '';
    adminExam1.value = '';
    adminExam2.value = '';
    adminExam3.value = '';
    adminPassingScore.value = '';
    adminFormsList.innerHTML = '';
    createFormRow({ mode: 'Очная', budget: 0, tuition: '' });
    updateSlugPreview();
  }

  function updateSlugPreview() {
    const category = adminCategory.value;
    const code = adminCode.value.trim();
    const title = adminTitle.value.trim();
    const profile = adminProfile.value.trim();
    const editingSlug = adminEditSlug.value.trim();
    const duplicateMap = registry.programs.reduce((accumulator, program) => {
      if (editingSlug && program.slug === editingSlug) {
        return accumulator;
      }
      const key = `${program.category}::${program.code}::${program.title}`;
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {});
    const candidateKey = `${category}::${code}::${title}`;
    duplicateMap[candidateKey] = (duplicateMap[candidateKey] || 0) + 1;
    const slug = runtime.buildSlug(
      {
        category,
        code,
        title,
        profile,
      },
      duplicateMap,
    );

    adminSlugPreview.value = code && title ? slug : '';
  }

  function fillAdminForm(program) {
    adminEditSlug.value = program.slug;
    adminFormTitle.textContent = `Редактирование: ${program.code}`;
    adminCategory.value = program.category;
    adminCode.value = program.code;
    adminTitle.value = program.title;
    adminProfile.value = program.profile;
    adminExam1.value = program.admission?.exams?.[0]?.join(' / ') || '';
    adminExam2.value = program.admission?.exams?.[1]?.join(' / ') || '';
    adminExam3.value = program.admission?.exams?.[2]?.join(' / ') || '';
    adminPassingScore.value = program.admission?.passingScore2025 ?? '';
    adminFormsList.innerHTML = '';
    (program.forms || []).forEach((item) => createFormRow(item));
    if (!program.forms || !program.forms.length) {
      createFormRow({ mode: 'Очная', budget: 0, tuition: '' });
    }
    updateSlugPreview();
    window.location.hash = 'admin';
  }

  function collectAdminForms() {
    return Array.from(adminFormsList.querySelectorAll('.form-row'))
      .map((row) => {
        const mode = row.querySelector('[data-form-field="mode"]').value;
        const budget = Number(row.querySelector('[data-form-field="budget"]').value) || 0;
        const tuitionValue = row.querySelector('[data-form-field="tuition"]').value;
        const tuition = tuitionValue === '' ? null : Number(tuitionValue);
        return {
          mode,
          budget,
          tuition,
        };
      })
      .filter((item) => item.mode);
  }

  function buildAdmissionFromAdmin() {
    const groups = [adminExam1.value, adminExam2.value, adminExam3.value]
      .map((value) =>
        value
          .split('/')
          .map((item) => item.trim())
          .filter(Boolean),
      )
      .filter((group) => group.length);
    const passingScoreValue = adminPassingScore.value.trim();

    if (!groups.length && !passingScoreValue) {
      return null;
    }

    return {
      exams: groups,
      passingScore2025: passingScoreValue === '' ? null : Number(passingScoreValue),
    };
  }

  function rerenderEverything() {
    renderHero();
    renderCatalog();
    renderConsultPrograms();
    renderAdminStatus();
    renderAdminPrograms();
  }

  function bindEvents() {
    searchInput.addEventListener('input', function () {
      activeSearch = searchInput.value.trim().toLowerCase();
      renderCatalog();
    });

    filterButtons.forEach((button) => {
      button.addEventListener('click', function () {
        activeFilter = button.dataset.filter || 'all';
        filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
        renderCatalog();
      });
    });

    consultLevel.addEventListener('change', renderConsultPrograms);
    consultationForm.addEventListener('submit', function (event) {
      event.preventDefault();
      evaluateSelectedProgram(false);
    });
    recommendProgramsButton.addEventListener('click', function () {
      recommendByScores(false);
    });
    specialRight.addEventListener('change', updateSpecialRightField);

    document.querySelectorAll('[data-consult-prompt]').forEach((button) => {
      button.addEventListener('click', function () {
        answerTextPrompt(button.dataset.consultPrompt || '');
      });
    });

    consultTextForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const message = consultTextInput.value;
      consultTextInput.value = '';
      answerTextPrompt(message);
    });

    exportRegistryButton.addEventListener('click', function () {
      runtime.downloadJson(`sgugit-registry-${new Date().toISOString().slice(0, 10)}.json`, registry);
    });

    resetRegistryButton.addEventListener('click', function () {
      if (!window.confirm('Сбросить все локальные изменения и вернуться к базовому реестру?')) {
        return;
      }

      registry = runtime.resetRegistry();
      resetAdminForm();
      rerenderEverything();
      addChatMessage('assistant', 'Система', '<p>Локальные правки удалены. Каталог снова использует базовый реестр.</p>');
    });

    addFormRowButton.addEventListener('click', function () {
      createFormRow({ mode: 'Очная', budget: 0, tuition: '' });
    });

    [adminCategory, adminCode, adminTitle, adminProfile].forEach((input) => {
      input.addEventListener('input', updateSlugPreview);
      input.addEventListener('change', updateSlugPreview);
    });

    cancelEditButton.addEventListener('click', resetAdminForm);

    adminForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const nextProgram = {
        category: adminCategory.value,
        code: adminCode.value.trim(),
        title: adminTitle.value.trim(),
        profile: adminProfile.value.trim(),
        slug: adminSlugPreview.value.trim(),
        forms: collectAdminForms(),
        admission: buildAdmissionFromAdmin(),
      };

      const previousSlug = adminEditSlug.value.trim();

      if (previousSlug && previousSlug !== nextProgram.slug) {
        registry = runtime.removeProgram(registry, previousSlug);
      }

      registry = runtime.upsertProgram(registry, nextProgram);
      resetAdminForm();
      rerenderEverything();
      addChatMessage('assistant', 'Система', `<p>Запись сохранена: <strong>${escapeHtml(nextProgram.code)}</strong> · ${escapeHtml(nextProgram.title)}.</p>`);
    });

    adminProgramBody.addEventListener('click', function (event) {
      const editButton = event.target.closest('[data-edit-program]');
      const deleteButton = event.target.closest('[data-delete-program]');

      if (editButton) {
        const program = runtime.findProgramBySlug(registry, editButton.dataset.editProgram);
        if (program) {
          fillAdminForm(program);
        }
      }

      if (deleteButton) {
        const slug = deleteButton.dataset.deleteProgram;
        const program = runtime.findProgramBySlug(registry, slug);
        if (!program) {
          return;
        }

        if (!window.confirm(`Удалить запись ${program.code} ${program.title}?`)) {
          return;
        }

        registry = runtime.removeProgram(registry, slug);
        rerenderEverything();
        resetAdminForm();
      }
    });
  }

  function init() {
    renderAchievements();
    resetAdminForm();
    renderHero();
    renderCatalog();
    renderConsultPrograms();
    renderAdminStatus();
    renderAdminPrograms();
    updateSpecialRightField();
    renderConsultationIntro();
    bindEvents();
  }

  init();
})();
