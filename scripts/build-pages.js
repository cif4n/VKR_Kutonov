const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const sourcePath = path.join(rootDir, 'data', 'program-source.json');
const outputRegistryPath = path.join(rootDir, 'program-registry.json');
const outputRegistryScriptPath = path.join(rootDir, 'assets', 'js', 'program-registry.js');
const programsDir = path.join(rootDir, 'programs');

const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));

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

const minimumSubjectScores = {
  'Русский язык': 40,
  'Математика': 40,
  'Физика': 41,
  'Информатика': 46,
  'География': 40,
  'Обществознание': 45,
  'История': 40,
  'Химия': 40,
};

const consultationSources = {
  individualAchievements: 'https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/individualnye-dostizheniya/',
  olympiadBenefits: 'https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/lgoty-pri-postuplenii/',
  entranceTests: 'https://education.sgugit.ru/abiturientam/postuplenie/bakalavriat-spetsialitet/vstupitelnye-ispytaniya/',
  passingScores2025: 'https://education.sgugit.ru/upload/abitur/2025/prokhodnye-bally/Prokhodnye_bally_O.pdf',
};

const admissionProfiles = {
  'bachelor::05.03.03::Картография и геоинформатика': {
    exams: [['География'], ['Математика', 'Информатика'], ['Русский язык']],
    passingScore2025: 181,
  },
  'bachelor::05.03.06::Экология и природопользование': {
    exams: [['География'], ['Математика', 'Химия', 'Информатика'], ['Русский язык']],
    passingScore2025: 177,
  },
  'bachelor::09.03.02::Информационные системы и технологии': {
    exams: [['Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 188,
  },
  'bachelor::10.03.01::Информационная безопасность': {
    exams: [['Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 170,
  },
  'bachelor::12.03.01::Приборостроение': {
    exams: [['Физика'], ['Математика', 'Информатика'], ['Русский язык']],
    passingScore2025: 161,
  },
  'bachelor::12.03.02::Оптотехника': {
    exams: [['Физика'], ['Математика', 'Информатика'], ['Русский язык']],
    passingScore2025: 143,
  },
  'bachelor::12.03.03::Фотоника и оптоинформатика': {
    exams: [['Физика'], ['Математика', 'Информатика'], ['Русский язык']],
    passingScore2025: null,
  },
  'bachelor::20.03.01::Техносферная безопасность': {
    exams: [['Физика', 'Химия', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 149,
  },
  'bachelor::21.03.02::Землеустройство и кадастры': {
    exams: [['Информатика', 'Физика'], ['Математика'], ['Русский язык']],
    passingScore2025: 203,
  },
  'bachelor::21.03.03::Геодезия и дистанционное зондирование::Геодезия': {
    exams: [['Информатика', 'Физика'], ['Математика'], ['Русский язык']],
    passingScore2025: 189,
  },
  'bachelor::21.03.03::Геодезия и дистанционное зондирование::Дистанционное зондирование природных ресурсов': {
    exams: [['Информатика', 'Физика'], ['Математика'], ['Русский язык']],
    passingScore2025: 181,
  },
  'bachelor::27.03.01::Стандартизация и метрология': {
    exams: [['Физика', 'Химия', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 153,
  },
  'bachelor::27.03.05::Инноватика': {
    exams: [['Физика', 'Химия', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 180,
  },
  'bachelor::38.03.01::Экономика': {
    exams: [['Обществознание', 'История'], ['Математика'], ['Русский язык']],
    passingScore2025: null,
  },
  'bachelor::38.03.02::Менеджмент': {
    exams: [['Обществознание', 'История'], ['Математика'], ['Русский язык']],
    passingScore2025: null,
  },
  'bachelor::40.03.01::Юриспруденция': {
    exams: [['Обществознание', 'История'], ['Математика'], ['Русский язык']],
    passingScore2025: null,
  },
  'specialist::17.05.01::Боеприпасы и взрыватели': {
    exams: [['Физика', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 151,
  },
  'specialist::21.05.01::Прикладная геодезия': {
    exams: [['Физика', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 201,
  },
  'specialist::21.05.04::Горное дело::Маркшейдерское дело': {
    exams: [['Физика', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: 189,
  },
  'specialist::21.05.04::Горное дело::Открытые горные работы': {
    exams: [['Физика', 'Информатика'], ['Математика'], ['Русский язык']],
    passingScore2025: null,
  },
};

function transliterate(value) {
  return value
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

function normalizeMode(mode) {
  return modeOrder[mode] ?? 99;
}

function sortForms(forms) {
  return [...forms].sort((left, right) => normalizeMode(left.mode) - normalizeMode(right.mode));
}

const duplicateKeyCounts = raw.programs.reduce((accumulator, program) => {
  const key = `${program.category}::${program.code}::${program.title}`;
  accumulator[key] = (accumulator[key] || 0) + 1;
  return accumulator;
}, {});

function buildSlug(program) {
  const meta = categoryMeta[program.category];
  const codePart = program.code.replace(/\./g, '-');
  const duplicateKey = `${program.category}::${program.code}::${program.title}`;
  const slugSeed = duplicateKeyCounts[duplicateKey] > 1 ? program.profile || program.title : program.title;
  return `${meta.prefix}-${codePart}-${slugify(slugSeed)}`;
}

function buildAdmissionKey(program) {
  const profileSuffix = duplicateKeyCounts[`${program.category}::${program.code}::${program.title}`] > 1 ? `::${program.profile}` : '';
  return `${program.category}::${program.code}::${program.title}${profileSuffix}`;
}

function buildSummary(program, sourceDate) {
  const formsText = sortForms(program.forms).map((item) => item.mode.toLowerCase()).join(', ');
  const budgetModes = program.forms.filter((item) => item.budget > 0).length;

  if (program.category === 'postgraduate') {
    return `Страница собирает параметры приема по научной специальности ${program.code} «${program.title}»: стоимость, наличие бюджетных мест и официальные ссылки СГУГиТа на ${sourceDate}.`;
  }

  if (program.category === 'master') {
    return `Карточка магистерской программы ${program.code} «${program.title}» фиксирует профиль «${program.profile}», доступные формы обучения (${formsText}) и официальный набор на ${sourceDate}.`;
  }

  if (program.category === 'specialist') {
    return `Отдельная страница специалитета ${program.code} «${program.title}» показывает специализацию «${program.profile}», формы обучения (${formsText}) и входные ссылки на приемную кампанию СГУГиТа.`;
  }

  return `Страница направления ${program.code} «${program.title}» собрана как отдельный лендинг профиля «${program.profile}». В реестре отражены формы обучения (${formsText}) и ${budgetModes > 0 ? 'наличие бюджета' : 'только платный набор'} на ${sourceDate}.`;
}

function buildRecommendation(program, forms, minTuition) {
  const modeNames = forms.map((item) => item.mode);

  if (program.category === 'postgraduate') {
    return `Для аспирантуры основной следующий шаг — сверить вступительные испытания, научного руководителя и конкурс по бюджетным местам. В текущем реестре уже собраны форма обучения (${modeNames.join(', ')}) и стоимость от ${minTuition} в год.`;
  }

  if (program.category === 'master') {
    return `Для магистратуры имеет смысл сразу сверять профиль программы с портфолио и вступительными испытаниями. В текущем шаблоне сохранены формы обучения (${modeNames.join(', ')}) и стоимость от ${minTuition} в год.`;
  }

  return `Для абитуриента следующий шаг — проверить бюджетные места, стоимость и вступительные испытания на официальных страницах приемной комиссии. В этой структуре уже сведены формы обучения (${modeNames.join(', ')}) и стоимость от ${minTuition} в год.`;
}

function formatMoney(value) {
  if (value == null) {
    return '—';
  }

  return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
}

function normalizePrograms() {
  return raw.programs.map((program) => {
    const meta = categoryMeta[program.category];
    const forms = sortForms(program.forms).map((item) => ({
      mode: item.mode,
      budget: item.budget,
      tuition: item.tuition,
    }));
    const totalBudget = forms.reduce((sum, item) => sum + (item.budget || 0), 0);
    const tuitionValues = forms.map((item) => item.tuition).filter((value) => value != null);
    const minTuition = tuitionValues.length ? Math.min(...tuitionValues) : null;
    const admission = admissionProfiles[buildAdmissionKey(program)] || null;
    const slug = buildSlug(program);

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
      minTuition,
      maxTuition: tuitionValues.length ? Math.max(...tuitionValues) : null,
      summary: buildSummary(program, raw.sourceDate),
      recommendation: buildRecommendation(program, forms, formatMoney(minTuition)),
      sourceLinks: raw.sources[program.category],
      admission,
    };
  });
}

function ensureDirectory(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function writeFile(filepath, content) {
  ensureDirectory(path.dirname(filepath));
  fs.writeFileSync(filepath, content, 'utf8');
}

function renderRedirectPage(program) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=../../program.html?slug=${program.slug}">
  <title>${program.code} ${program.title}</title>
  <script>
    window.location.replace('../../program.html?slug=${program.slug}');
  </script>
</head>
<body>
  <p>Если редирект не сработал, откройте <a href="../../program.html?slug=${program.slug}">страницу программы</a>.</p>
</body>
</html>`;
}

function main() {
  const programs = normalizePrograms();
  const registryPayload = {
    sourceDate: raw.sourceDate,
    generatedAt: new Date().toISOString(),
    sources: raw.sources,
    consultation: {
      minimumSubjectScores,
      sources: consultationSources,
      note: 'Оценка шансов ориентировочная: расчет опирается на официальные минимальные баллы 2026 года, правила индивидуальных достижений 2026 года и проходные баллы 2025 года по очной бюджетной форме, если они опубликованы.',
    },
    counts: {
      total: programs.length,
      bachelor: programs.filter((item) => item.category === 'bachelor').length,
      specialist: programs.filter((item) => item.category === 'specialist').length,
      master: programs.filter((item) => item.category === 'master').length,
      postgraduate: programs.filter((item) => item.category === 'postgraduate').length,
    },
    programs,
  };

  fs.rmSync(programsDir, { recursive: true, force: true });
  ensureDirectory(programsDir);

  writeFile(outputRegistryPath, `${JSON.stringify(registryPayload, null, 2)}\n`);
  writeFile(outputRegistryScriptPath, `window.SGUGIT_PROGRAM_REGISTRY = ${JSON.stringify(registryPayload, null, 2)};\n`);

  for (const program of programs) {
    writeFile(path.join(programsDir, program.slug, 'index.html'), renderRedirectPage(program));
  }

  console.log(`Generated registry, script bundle, and ${programs.length} redirect pages.`);
}

main();
