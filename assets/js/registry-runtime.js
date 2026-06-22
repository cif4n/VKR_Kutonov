(function () {
  const STORAGE_KEY = 'sgugit-registry-state-v2';

  const categoryMeta = {
    bachelor: {
      label: 'Бакалавриат',
      shortLabel: 'Бакалавриат',
      prefix: 'bakalavriat',
      kindLabel: 'Направление подготовки',
      profileLabel: 'Профиль',
      accent: 'Траектория первого высшего образования',
    },
    specialist: {
      label: 'Специалитет',
      shortLabel: 'Специалитет',
      prefix: 'specialitet',
      kindLabel: 'Специальность',
      profileLabel: 'Специализация',
      accent: 'Специалитет с прикладной профессиональной подготовкой',
    },
    master: {
      label: 'Магистратура',
      shortLabel: 'Магистратура',
      prefix: 'magistratura',
      kindLabel: 'Направление подготовки',
      profileLabel: 'Магистерская программа',
      accent: 'Углубленная подготовка и исследовательские треки',
    },
    postgraduate: {
      label: 'Аспирантура',
      shortLabel: 'Аспирантура',
      prefix: 'aspirantura',
      kindLabel: 'Научная специальность',
      profileLabel: 'Научная специальность',
      accent: 'Подготовка кадров для науки и преподавания',
    },
  };

  const modeOrder = {
    'Очная': 0,
    'Очно-заочная': 1,
    'Заочная': 2,
  };

  const translitMap = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'e',
    ё: 'e',
    ж: 'zh',
    з: 'z',
    и: 'i',
    й: 'y',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'kh',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'shch',
    ъ: '',
    ы: 'y',
    ь: '',
    э: 'e',
    ю: 'yu',
    я: 'ya',
  };

  const achievementOptions = [
    { id: 'honorsDiploma', label: 'Аттестат или диплом с отличием', points: 10 },
    { id: 'schoolMedal', label: 'Медаль за особые успехи в учении', points: 7 },
    { id: 'olympiadFinal', label: 'Финал или призовое место перечневой олимпиады', points: 10 },
    { id: 'vsohRegional', label: 'Участие в региональном этапе ВсОШ', points: 5 },
    { id: 'ntiFinal', label: 'Финал НТО или профильного конкурса', points: 5 },
    { id: 'gto', label: 'Знак ГТО', points: 3 },
    { id: 'volunteer', label: 'Волонтерская деятельность', points: 3 },
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function transliterate(value) {
    return String(value)
      .toLowerCase()
      .split('')
      .map((char) => translitMap[char] ?? char)
      .join('');
  }

  function slugify(value) {
    return transliterate(value)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
  }

  function formatMoney(value) {
    if (value == null || value === '') {
      return '—';
    }

    return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  }

  function formatNumber(value) {
    if (value == null || value === '') {
      return '—';
    }

    return new Intl.NumberFormat('ru-RU').format(value);
  }

  function sortForms(forms) {
    return [...(forms || [])].sort((left, right) => {
      return (modeOrder[left.mode] ?? 99) - (modeOrder[right.mode] ?? 99);
    });
  }

  function buildDuplicateMap(programs) {
    return programs.reduce((accumulator, program) => {
      const key = `${program.category}::${program.code}::${program.title}`;
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {});
  }

  function buildSlug(program, duplicates) {
    const meta = categoryMeta[program.category] || categoryMeta.bachelor;
    const key = `${program.category}::${program.code}::${program.title}`;
    const seed = duplicates[key] > 1 ? program.profile || program.title : program.title;
    return `${meta.prefix}-${String(program.code || '').replace(/\./g, '-')}-${slugify(seed)}`;
  }

  function buildCounts(programs) {
    return {
      total: programs.length,
      bachelor: programs.filter((item) => item.category === 'bachelor').length,
      specialist: programs.filter((item) => item.category === 'specialist').length,
      master: programs.filter((item) => item.category === 'master').length,
      postgraduate: programs.filter((item) => item.category === 'postgraduate').length,
    };
  }

  function normalizeProgram(program, sources, duplicates, sourceDate) {
    const meta = categoryMeta[program.category] || categoryMeta.bachelor;
    const forms = sortForms(program.forms).map((item) => ({
      mode: item.mode,
      budget: Number(item.budget) || 0,
      tuition: item.tuition === null || item.tuition === '' ? null : Number(item.tuition),
    }));
    const tuitionValues = forms.map((item) => item.tuition).filter((value) => value != null);
    const totalBudget = forms.reduce((sum, item) => sum + (item.budget || 0), 0);
    const slug = program.slug || buildSlug(program, duplicates);
    const sourceLinks = program.sourceLinks || sources[program.category] || {};
    const admission = program.admission || null;

    return {
      ...program,
      level: meta.label,
      shortLevel: meta.shortLabel,
      kindLabel: meta.kindLabel,
      profileLabel: meta.profileLabel,
      accent: meta.accent,
      slug,
      path: `program.html?slug=${slug}`,
      staticPath: `programs/${slug}/`,
      forms,
      totalBudget,
      minTuition: tuitionValues.length ? Math.min(...tuitionValues) : null,
      maxTuition: tuitionValues.length ? Math.max(...tuitionValues) : null,
      sourceLinks,
      sourceDate: program.sourceDate || sourceDate,
      searchIndex: `${program.code} ${program.title} ${program.profile || ''} ${meta.label} ${slug}`.toLowerCase(),
      summary:
        program.summary ||
        `${meta.label}: ${program.code} «${program.title}», профиль «${program.profile || program.title}».`,
      recommendation:
        program.recommendation ||
        `Проверь официальные правила приема, вступительные испытания и бюджетные места по программе ${program.code}.`,
      admission,
    };
  }

  function normalizeRegistry(registry) {
    const base = clone(registry || { sourceDate: '', sources: {}, consultation: {}, programs: [] });
    const duplicates = buildDuplicateMap(base.programs || []);
    const programs = (base.programs || []).map((program) =>
      normalizeProgram(program, base.sources || {}, duplicates, base.sourceDate),
    );

    return {
      ...base,
      programs,
      counts: buildCounts(programs),
    };
  }

  function getBaseRegistry() {
    return normalizeRegistry(window.SGUGIT_PROGRAM_REGISTRY || { programs: [], sources: {}, consultation: {} });
  }

  function loadRegistry() {
    const base = getBaseRegistry();
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return base;
    }

    try {
      const parsed = JSON.parse(raw);
      return normalizeRegistry({
        ...base,
        ...parsed,
        sources: parsed.sources || base.sources,
        consultation: parsed.consultation || base.consultation,
      });
    } catch (error) {
      console.warn('Failed to parse local registry state', error);
      return base;
    }
  }

  function saveRegistry(registry) {
    const normalized = normalizeRegistry(registry);
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        sourceDate: normalized.sourceDate,
        generatedAt: normalized.generatedAt,
        sources: normalized.sources,
        consultation: normalized.consultation,
        programs: normalized.programs,
      }),
    );
    return normalized;
  }

  function resetRegistry() {
    window.localStorage.removeItem(STORAGE_KEY);
    return getBaseRegistry();
  }

  function hasLocalRegistry() {
    return Boolean(window.localStorage.getItem(STORAGE_KEY));
  }

  function upsertProgram(registry, nextProgram) {
    const programs = clone(registry.programs || []);
    const nextPrograms = nextProgram.slug
      ? programs.map((program) => (program.slug === nextProgram.slug ? nextProgram : program))
      : [...programs, nextProgram];
    return saveRegistry({
      ...registry,
      programs: nextPrograms,
    });
  }

  function removeProgram(registry, slug) {
    return saveRegistry({
      ...registry,
      programs: registry.programs.filter((program) => program.slug !== slug),
    });
  }

  function findProgramBySlug(registry, slug) {
    return (registry.programs || []).find((program) => program.slug === slug) || null;
  }

  function calculateAchievementPoints(selectedIds) {
    const total = (selectedIds || []).reduce((sum, id) => {
      const option = achievementOptions.find((item) => item.id === id);
      return sum + (option ? option.points : 0);
    }, 0);
    return Math.min(total, 10);
  }

  function resolveExamCombination(program, applicant) {
    if (!program.admission || !Array.isArray(program.admission.exams)) {
      return {
        status: 'manual',
        details: [],
      };
    }

    if (applicant.specialRight === 'bvi') {
      return {
        status: 'bvi',
        details: [],
      };
    }

    const subjectScores = applicant.subjectScores || {};
    const minimumSubjectScores = (loadRegistry().consultation || {}).minimumSubjectScores || {};
    const details = [];
    let total = 0;

    for (const group of program.admission.exams) {
      let best = null;

      for (const subject of group) {
        let score = Number(subjectScores[subject]);
        if (!Number.isFinite(score)) {
          continue;
        }

        if (applicant.specialRight === 'hundred' && applicant.specialRightSubject === subject) {
          score = 100;
        }

        if (!best || score > best.score) {
          best = {
            subject,
            score,
            minimum: minimumSubjectScores[subject] ?? null,
          };
        }
      }

      if (!best) {
        return {
          status: 'incomplete',
          details,
          missingGroup: group,
        };
      }

      if (best.minimum != null && best.score < best.minimum) {
        return {
          status: 'below-minimum',
          details: [...details, best],
          failed: best,
        };
      }

      details.push(best);
      total += best.score;
    }

    return {
      status: 'ok',
      details,
      total,
    };
  }

  function evaluateProgram(program, applicant) {
    if (!program) {
      return {
        status: 'missing-program',
        summary: 'Программа не найдена.',
      };
    }

    if (!program.admission) {
      return {
        status: 'manual',
        summary: 'Для этой программы автоматическая оценка не настроена. Нужна ручная проверка условий приема.',
      };
    }

    const examResult = resolveExamCombination(program, applicant);
    const achievementPoints = calculateAchievementPoints(applicant.achievements || []);

    if (examResult.status === 'bvi') {
      return {
        status: 'bvi',
        achievementPoints,
        summary:
          'Если у абитуриента есть подтвержденное право БВИ по профилю программы, шансы на поступление максимально высокие. Нужно отдельно проверить соответствие олимпиады и условия подтверждения на официальной странице льгот.',
      };
    }

    if (examResult.status === 'incomplete') {
      return {
        status: 'incomplete',
        achievementPoints,
        summary: `Не хватает баллов по одному из экзаменационных блоков: ${examResult.missingGroup.join(' / ')}.`,
      };
    }

    if (examResult.status === 'below-minimum') {
      return {
        status: 'below-minimum',
        achievementPoints,
        details: examResult.details,
        summary: `Минимальный порог не пройден по предмету «${examResult.failed.subject}»: ${examResult.failed.score} при минимуме ${examResult.failed.minimum}.`,
      };
    }

    const examSum = examResult.total;
    const totalCompetitiveScore = examSum + achievementPoints;
    const passingScore = program.admission.passingScore2025;
    const gap = passingScore == null ? null : totalCompetitiveScore - passingScore;

    let chance = 'manual';
    let chanceLabel = 'Нужна ручная оценка';

    if (program.totalBudget <= 0) {
      chance = 'paid';
      chanceLabel = 'Только платное поступление';
    } else if (passingScore == null) {
      chance = 'no-history';
      chanceLabel = 'Нет исторического проходного балла';
    } else if (gap >= 10) {
      chance = 'high';
      chanceLabel = 'Высокие шансы';
    } else if (gap >= -5) {
      chance = 'medium';
      chanceLabel = 'Реалистичные шансы';
    } else if (gap >= -20) {
      chance = 'risky';
      chanceLabel = 'Шансы есть, но конкурс рискованный';
    } else {
      chance = 'low';
      chanceLabel = 'Низкие шансы по прошлогоднему конкурсу';
    }

    const detailsText = examResult.details
      .map((item) => `${item.subject}: ${item.score}`)
      .join(', ');

    return {
      status: 'ok',
      chance,
      chanceLabel,
      examDetails: examResult.details,
      examSum,
      achievementPoints,
      totalCompetitiveScore,
      passingScore,
      gap,
      summary:
        passingScore == null
          ? `${chanceLabel}. Конкурсный балл по выбранным экзаменам: ${totalCompetitiveScore}. Исторический проходной балл по бюджету не опубликован, поэтому ориентироваться можно только на минимальные пороги и наличие бюджета.`
          : `${chanceLabel}. Конкурсный балл: ${totalCompetitiveScore} (${detailsText} + ${achievementPoints} баллов за достижения). Проходной балл 2025 года: ${passingScore}, разница: ${gap >= 0 ? '+' : ''}${gap}.`,
    };
  }

  function recommendPrograms(registry, applicant, filters) {
    const pool = (registry.programs || []).filter((program) => {
      if (filters && filters.level && filters.level !== 'all' && program.category !== filters.level) {
        return false;
      }

      if (filters && filters.onlyWithBudget && program.totalBudget <= 0) {
        return false;
      }

      return program.category === 'bachelor' || program.category === 'specialist';
    });

    return pool
      .map((program) => ({
        program,
        evaluation: evaluateProgram(program, applicant),
      }))
      .filter((item) => ['ok', 'bvi'].includes(item.evaluation.status))
      .sort((left, right) => {
        const leftScore = left.evaluation.totalCompetitiveScore ?? 0;
        const rightScore = right.evaluation.totalCompetitiveScore ?? 0;
        const leftGap = left.evaluation.gap ?? -999;
        const rightGap = right.evaluation.gap ?? -999;
        if (rightGap !== leftGap) {
          return rightGap - leftGap;
        }
        return rightScore - leftScore;
      });
  }

  function downloadJson(filename, payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  window.SGUGIT_RUNTIME = {
    STORAGE_KEY,
    categoryMeta,
    achievementOptions,
    getBaseRegistry,
    loadRegistry,
    saveRegistry,
    resetRegistry,
    hasLocalRegistry,
    upsertProgram,
    removeProgram,
    findProgramBySlug,
    normalizeRegistry,
    buildSlug,
    slugify,
    buildCounts,
    calculateAchievementPoints,
    evaluateProgram,
    recommendPrograms,
    formatMoney,
    formatNumber,
    downloadJson,
  };
})();
