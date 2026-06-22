const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun,
  AlignmentType, LevelFormat,
} = require('docx');

// === Reusable helpers ===
const LINE = 276; // 1.15 line spacing
const SZ_BODY = 24;       // 12pt
const SZ_HEADING = 28;    // 14pt
const FIRST_LINE = 567;   // ~1 cm

function txt(s, opts = {}) {
  return new TextRun({ text: s, size: SZ_BODY, ...opts });
}
function bold(s, opts = {}) {
  return new TextRun({ text: s, size: SZ_BODY, bold: true, ...opts });
}

function pBody(children) {
  return new Paragraph({
    spacing: { line: LINE, lineRule: 'auto' },
    indent: { firstLine: FIRST_LINE },
    alignment: AlignmentType.JUSTIFIED,
    children,
  });
}
function pCenter(children) {
  return new Paragraph({
    spacing: { line: LINE, lineRule: 'auto' },
    alignment: AlignmentType.CENTER,
    children,
  });
}
function pRight(children) {
  return new Paragraph({
    spacing: { line: LINE, lineRule: 'auto' },
    alignment: AlignmentType.RIGHT,
    children,
  });
}
function pBlank() {
  return new Paragraph({ spacing: { line: LINE, lineRule: 'auto' }, children: [] });
}
function pHeading(text) {
  return new Paragraph({
    spacing: { before: 120, after: 60, line: LINE, lineRule: 'auto' },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, bold: true, size: SZ_HEADING })],
  });
}
function pAbstract(label, body, lang) {
  return new Paragraph({
    spacing: { line: LINE, lineRule: 'auto' },
    alignment: AlignmentType.JUSTIFIED,
    children: [
      new TextRun({ text: label, bold: true, size: SZ_BODY, language: lang ? { value: lang } : undefined }),
      new TextRun({ text: body, size: SZ_BODY, language: lang ? { value: lang } : undefined }),
    ],
  });
}
function pRef(text) {
  return new Paragraph({
    spacing: { line: LINE, lineRule: 'auto' },
    indent: { left: 426, hanging: 426 },
    alignment: AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, size: SZ_BODY })],
  });
}

// === Content ===
const children = [];

// УДК
children.push(pRight([txt('УДК 004.738.5:378.14')]));
children.push(pBlank());

// Russian authors
children.push(pCenter([bold('Р. А. Каржаспаев')]));
// Russian title (Arial bold)
children.push(new Paragraph({
  spacing: { line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({
    text: 'Разработка web-ресурса для профориентации абитуриентов (на примере СГУГиТ)',
    bold: true, size: SZ_BODY, font: 'Arial',
  })],
}));
children.push(pCenter([txt('Сибирский государственный университет геосистем и технологий, г. Новосибирск, Российская Федерация')]));
children.push(pCenter([new TextRun({ text: '*e-mail: rkarzhaspaev@gmail.com', size: SZ_BODY })]));
children.push(pBlank());

// Russian abstract
children.push(new Paragraph({
  spacing: { line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.JUSTIFIED,
  children: [
    bold('Аннотация. '),
    txt('В статье рассмотрены вопросы разработки специализированного web-ресурса, ориентированного на профориентацию абитуриентов технического вуза. На примере Сибирского государственного университета геосистем и технологий (СГУГиТ) проведён анализ существующих профориентационных сайтов российских университетов, выявлены их типовые недостатки и сформулированы функциональные требования к разрабатываемому ресурсу. Предложена архитектура web-приложения, основанная на статической генерации страниц образовательных программ из единого реестра данных. Описаны технологические решения, обеспечивающие наглядное представление учебных программ, лабораторной базы и карьерных треков выпускников. Сделан вывод о том, что предлагаемый подход повышает информативность и интерактивность профориентационной коммуникации вуза с абитуриентами.'),
  ],
}));

// Russian keywords
children.push(new Paragraph({
  spacing: { line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.JUSTIFIED,
  children: [
    bold('Ключевые слова: '),
    txt('профориентация, абитуриенты, web-ресурс, образовательная программа, цифровая образовательная среда, СГУГиТ, информационные системы и технологии.'),
  ],
}));
children.push(pBlank());

// English authors / title / affiliation
children.push(pCenter([new TextRun({ text: 'R. A. Karzhaspaev', bold: true, size: SZ_BODY })]));
children.push(new Paragraph({
  spacing: { line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({
    text: 'Development of a Web Resource for Career Guidance of Applicants (the Case of SSUGT)',
    bold: true, size: SZ_BODY, font: 'Arial',
  })],
}));
children.push(pCenter([new TextRun({ text: 'Siberian State University of Geosystems and Technologies, Novosibirsk, Russian Federation', size: SZ_BODY })]));
children.push(pCenter([new TextRun({ text: '*e-mail: rkarzhaspaev@gmail.com', size: SZ_BODY })]));
children.push(pBlank());

// English abstract
children.push(new Paragraph({
  spacing: { line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.JUSTIFIED,
  children: [
    new TextRun({ text: 'Abstract. ', bold: true, size: SZ_BODY }),
    new TextRun({ text: 'The article addresses the development of a dedicated web resource aimed at career guidance for applicants of a technical university. Using the Siberian State University of Geosystems and Technologies (SSUGT) as a case study, the existing career-guidance sections of Russian university websites are analysed, their typical shortcomings are identified, and functional requirements for the proposed resource are formulated. An architecture based on static generation of program pages from a single data registry is suggested. Technological solutions providing a clear presentation of curricula, laboratory facilities, and graduate career tracks are described. It is concluded that the proposed approach increases the informativeness and interactivity of the university’s career-guidance communication with applicants.', size: SZ_BODY }),
  ],
}));

children.push(new Paragraph({
  spacing: { line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.JUSTIFIED,
  children: [
    new TextRun({ text: 'Keywords: ', bold: true, size: SZ_BODY }),
    new TextRun({ text: 'career guidance, applicants, web resource, educational program, digital educational environment, SSUGT, information systems and technologies.', size: SZ_BODY }),
  ],
}));
children.push(pBlank());

// === Body sections ===
children.push(pHeading('Введение'));

const intro = [
  'В условиях усиления конкуренции между образовательными организациями и трансформации системы высшего образования профориентационная деятельность приобретает стратегическое значение. Современный университет рассматривает профориентацию не только как инструмент привлечения абитуриентов, но и как элемент образовательной политики, направленный на формирование осознанного выбора будущей профессиональной траектории.',
  'Развитие цифровых технологий существенно изменило способы получения информации абитуриентами. Традиционные формы профориентационной работы — дни открытых дверей, печатные буклеты, выездные мероприятия — дополняются цифровыми форматами, среди которых ведущую роль играют web-ресурсы вузов. Однако, как показывает анализ, профориентационные разделы официальных сайтов российских университетов зачастую носят формальный характер и не обеспечивают абитуриенту целостного представления о содержании образовательной программы и будущей профессиональной деятельности.',
  'Целью настоящего исследования является разработка специализированного web-ресурса для профориентации абитуриентов на примере СГУГиТ, обеспечивающего наглядное и структурированное представление образовательных программ университета.',
];
intro.forEach(p => children.push(pBody([txt(p)])));

children.push(pHeading('Анализ существующих профориентационных web-ресурсов'));
const sec1 = [
  'Для выявления типовых проблем профориентационных ресурсов был проведён анализ официальных сайтов российских технических университетов. В большинстве случаев профориентационная информация размещается в стандартных разделах «Абитуриенту» и носит преимущественно справочный характер.',
  'К устойчивым недостаткам существующих ресурсов следует отнести ориентацию преимущественно на формальное информирование о правилах приёма; ограниченное раскрытие содержания образовательных программ и формируемых компетенций; недостаточную визуализацию учебного и проектного процесса; отсутствие персонализированных рекомендаций для разных категорий абитуриентов; низкий уровень интерактивности и слабую вовлечённость пользователя.',
  'Информация на таких сайтах подаётся преимущественно в виде перечней дисциплин и общих описаний компетенций без привязки к реальным проектам, лабораторной базе и карьерным возможностям выпускников. С позиции пользовательского опыта это снижает мотивацию к изучению контента и ослабляет доверие к ресурсу. Выявленные недостатки обосновывают необходимость разработки специализированного web-ресурса, ориентированного на профориентацию абитуриентов и демонстрирующего практическую направленность обучения.',
];
sec1.forEach(p => children.push(pBody([txt(p)])));

children.push(pHeading('Функциональные требования к web-ресурсу'));
const sec2 = [
  'На основе проведённого анализа и с учётом особенностей профориентации в техническом вузе сформулированы следующие функциональные требования к разрабатываемому ресурсу. Во-первых, должен быть реализован единый реестр образовательных программ, в котором все направления подготовки бакалавриата, магистратуры и аспирантуры представлены в единой структурированной форме. Во-вторых, каждая программа сопровождается детальной страницей с описанием профиля подготовки, перечня дисциплин, формируемых компетенций, лабораторной базы и потенциальных карьерных траекторий.',
  'Дополнительными требованиями являются: навигация и фильтрация по уровню образования, факультету и тематической области; адаптивность отображения на устройствах с различными разрешениями экрана; простота сопровождения, не требующая вмешательства разработчика в код страниц при обновлении контента; высокая производительность и минимальные требования к серверной инфраструктуре.',
];
sec2.forEach(p => children.push(pBody([txt(p)])));

children.push(pHeading('Архитектура и технологические решения'));
const sec3 = [
  'В качестве архитектурной основы выбран подход статической генерации страниц на основе единого реестра данных. Все сведения об образовательных программах хранятся в файле program-registry.json, который выступает «единым источником истины» для всего ресурса. Структура реестра включает идентификатор программы, наименование и код направления, уровень подготовки, факультет и выпускающую кафедру, а также профильное описание, перечень дисциплин, компетенций и карьерных треков.',
  'Программные модули ресурса выполняют две основные функции. Модуль registry-runtime.js обеспечивает динамическую загрузку реестра на стороне клиента и формирование списочных представлений на главной странице. Модуль program-page.js отвечает за рендеринг детальной страницы конкретной программы по идентификатору, передаваемому через параметр URL.',
  'Преимуществами такого подхода являются единая точка обновления контента, отсутствие дублирования HTML-разметки для каждой программы, возможность развёртывания на любом статическом хостинге без серверной части, а также высокая скорость загрузки и устойчивость к нагрузке. Технологический стек включает HTML5, CSS3 и JavaScript (ES6+) без привязки к тяжёлым фреймворкам, что обеспечивает минимальный объём загружаемых ресурсов и простоту сопровождения.',
];
sec3.forEach(p => children.push(pBody([txt(p)])));

children.push(pHeading('Особенности профориентации по ИТ-направлениям'));
const sec4 = [
  'Направление подготовки «Информационные системы и технологии» (09.03.02) относится к числу наиболее востребованных и динамично развивающихся. Однако именно ИТ-направления характеризуются высокой сложностью профессионального самоопределения: абитуриенты часто не различают программирование, системный анализ, администрирование и разработку информационных систем.',
  'В этой связи в web-ресурсе предусмотрено акцентированное представление практической составляющей подготовки: описание лабораторной базы факультета, демонстрация студенческих проектов, информация о стажировках, хакатонах и конкурсах. Такая подача помогает абитуриенту связать учебные дисциплины с конкретными задачами отрасли и сформировать обоснованные ожидания о практико-ориентированном характере обучения.',
];
sec4.forEach(p => children.push(pBody([txt(p)])));

children.push(pHeading('Результаты и обсуждение'));
const sec5 = [
  'Разработанный web-ресурс охватывает все основные направления подготовки СГУГиТ — от бакалавриата по информационным системам и технологиям до аспирантских программ по геодезии, картографии и геоинформатике. Применение единого реестра позволило обеспечить унифицированное представление более чем 25 образовательных программ университета.',
  'Преимущества предложенного решения по сравнению с типовыми разделами «Абитуриенту» состоят в структурированном представлении программ в единой визуальной парадигме, наглядности за счёт акцентирования карьерных треков и практической составляющей, упрощённом сопровождении и масштабировании (добавление новой программы сводится к редактированию JSON-файла), а также в отсутствии зависимости от тяжёлой CMS и серверной инфраструктуры.',
];
sec5.forEach(p => children.push(pBody([txt(p)])));

children.push(pHeading('Заключение'));
const concl = [
  'В статье рассмотрены вопросы разработки web-ресурса для профориентации абитуриентов на примере СГУГиТ. Проведённый анализ существующих ресурсов выявил их преимущественно формальный характер и слабую ориентацию на пользователя. Сформулированы функциональные требования и предложена архитектура, основанная на статической генерации страниц из единого реестра образовательных программ. Реализованное решение обеспечивает наглядное и структурированное представление направлений подготовки университета, упрощает сопровождение контента и повышает информативность профориентационной коммуникации.',
  'Дальнейшее развитие ресурса связано с внедрением интерактивных компонентов — рекомендательных тестов профессиональной направленности, калькуляторов проходных баллов и интеграции с социальными медиа университета.',
];
concl.forEach(p => children.push(pBody([txt(p)])));

// Bibliography
children.push(new Paragraph({
  spacing: { before: 120, after: 60, line: LINE, lineRule: 'auto' },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: 'БИБЛИОГРАФИЧЕСКИЙ СПИСОК', bold: true, size: SZ_BODY, font: 'Arial' })],
}));

const refs = [
  '1. Климов Е. А. Психология профессионального самоопределения / Е. А. Климов. – Москва : Академия, 2010. – 304 с.',
  '2. Пряжников Н. С. Профессиональное самоопределение: теория и практика / Н. С. Пряжников. – Москва : Академия, 2008. – 320 с.',
  '3. Чистякова С. Н. Профессиональная ориентация школьников в условиях современной системы образования / С. Н. Чистякова // Профессиональное образование. – 2019. – № 4. – С. 12–18.',
  '4. Захарова И. Г. Информационные технологии в образовании / И. Г. Захарова. – Москва : Академия, 2013. – 192 с.',
  '5. Андреев А. А. Педагогика высшей школы. Новый курс / А. А. Андреев. – Москва : ММИЭИФП, 2002. – 264 с.',
  '6. Полат Е. С. Современные педагогические и информационные технологии в системе образования / Е. С. Полат. – Москва : Академия, 2010. – 368 с.',
  '7. Кречетников К. Г. Проектирование креативной образовательной среды на основе информационных технологий / К. Г. Кречетников. – Москва : Госкоорцентр, 2002. – 296 с.',
  '8. Стариченко Б. Е. Теоретические основы информатики / Б. Е. Стариченко. – Москва : Горячая линия — Телеком, 2017. – 400 с.',
  '9. ГОСТ Р ИСО 9241-210-2016. Эргономика взаимодействия человек-система. – Москва : Стандартинформ, 2016. – 32 с.',
  '10. Федеральный закон от 29.12.2012 № 273-ФЗ «Об образовании в Российской Федерации».',
  '11. Сибирский государственный университет геосистем и технологий [Электронный ресурс]. – URL: https://sgugit.ru (дата обращения: 15.05.2026).',
  '12. Nielsen J. Usability Engineering / J. Nielsen. – San Francisco : Morgan Kaufmann, 1994. – 362 p.',
  '13. Krug S. Don’t Make Me Think, Revisited: A Common Sense Approach to Web Usability / S. Krug. – Berkeley : New Riders, 2014. – 216 p.',
  '14. Flanagan D. JavaScript: The Definitive Guide. 7th ed. / D. Flanagan. – Sebastopol : O’Reilly Media, 2020. – 706 p.',
  '15. MDN Web Docs [Электронный ресурс]. – URL: https://developer.mozilla.org (дата обращения: 10.05.2026).',
];
refs.forEach(r => children.push(pRef(r)));

children.push(pBlank());
children.push(pRight([txt('© Р. А. Каржаспаев, 2026')]));

// === Document ===
const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Times New Roman', size: SZ_BODY } } },
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1134, right: 1134, bottom: 1531, left: 1134 },
      },
    },
    children,
  }],
});

const out = process.argv[2] || 'article.docx';
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(out, buf);
  console.log('Wrote', out);
});
