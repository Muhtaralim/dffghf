export interface BuiltInMediaItem {
  id: string;
  sectionId: number;
  title: string;
  subtitle?: string;
  description: string;
  dateLabel: string;
  issuer?: string;
  category: 'award' | 'order' | 'certificate' | 'photo' | 'student' | 'registry';
  src: string;
  fileName: string;
  aspect?: 'landscape' | 'portrait' | 'square';
}

export interface MethodBlock {
  number: string;
  title: string;
  text: string;
}

export interface GroupPassportField {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface DocumentationChecklistGroup {
  title: string;
  badge: string;
  accent: 'cobalt' | 'gold' | 'navy';
  items: string[];
}

export interface PrideHighlightCard {
  title: string;
  description: string;
  tone: 'navy' | 'light' | 'gold';
  icon: 'trophy' | 'users' | 'chart';
}

export interface StudentAchievementProfile {
  id: string;
  name: string;
  names?: string[];
  role: string;
  summary: string;
  portraits: { src: string; alt: string; circular?: boolean }[];
  evidenceIds: string[];
}

export const BUILTIN_MEDIA_ITEMS: BuiltInMediaItem[] = [
  // Section 02: Профессиональное развитие и достижения
  {
    id: 'builtin-02-worldskills',
    sectionId: 2,
    title: 'Алғыс хат — WorldSkills ZHPHC-2026',
    subtitle: 'Эксперт колледжного чемпионата профессионального мастерства',
    description:
      'Благодарственное письмо Жамбылского политехнического высшего колледжа за экспертную оценку компетенции «Мобильді қосымша әзірлеу» в рамках чемпионата WorldSkills ZHPHC-2026.',
    dateLabel: '2026',
    issuer: 'Жамбылский политехнический высший колледж',
    category: 'award',
    src: '/assets/portfolio/sec02_worldskills_2026.png',
    fileName: 'WorldSkills_ZHPHC_2026_Алғыс_хат.png',
    aspect: 'portrait',
  },
  {
    id: 'builtin-02-hackathon',
    sectionId: 2,
    title: 'Алғыс хат — IV Аймақтық «ITII HACKATHON-2025»',
    subtitle: 'Вклад в организацию и проведение регионального IT-хакатона',
    description:
      'Благодарственное письмо от ITU, CenterCredit, Zhambyl Hub и Международного Таразского инновационного института имени Шерхана Муртазы за значительный вклад в проведение IV Регионального «ITII HACKATHON-2025».',
    dateLabel: '2025',
    issuer: 'ХТУ им. Ш. Муртазы · Zhambyl Hub · CenterCredit',
    category: 'award',
    src: '/assets/portfolio/sec02_hackathon_2025.png',
    fileName: 'ITII_Hackathon_2025_Алғыс_хат.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-02-alem-profi',
    sectionId: 2,
    title: 'Сертификат — IX Республиканская конференция (ИИ в образовании)',
    subtitle: 'Спикер республиканской научно-практической конференции',
    description:
      'Сертификат № 0001981 за выступление с докладом на IX Республиканской научно-практической конференции «Мұғалімнің кәсіби қызметінде жасанды интеллект құралдарын қолдану» («ALEM PROFI» / «Педагогикалық идеялар панорамасы»).',
    dateLabel: '2026',
    issuer: 'ALEM PROFI · Педагогикалық идеялар панорамасы',
    category: 'award',
    src: '/assets/portfolio/sec02_alem_profi_2026.png',
    fileName: 'Сертификат_ALEM_PROFI_2026.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-02-uzdik-pedagog',
    sectionId: 2,
    title: 'Диплом I степени — Республиканская олимпиада «Үздік педагог»',
    subtitle: 'Победитель по предмету «Информатика»',
    description:
      'Диплом I степени № 3146 за высокие результаты и профессиональную педагогическую компетентность в республиканской дистанционной олимпиаде «Үздік педагог» по информатике (IQ Centr.kz, Астана).',
    dateLabel: '17.02.2026',
    issuer: 'IQ Centr.kz · Астана',
    category: 'award',
    src: '/assets/portfolio/sec02_uzdik_pedagog_2026.png',
    fileName: 'Диплом_1_степени_Үздік_педагог_2026.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-02-ai-seminar',
    sectionId: 2,
    title: 'Алғыс хат — Областной семинар по применению ИИ в ТиПО',
    subtitle: 'Участие в областном научно-методическом семинаре',
    description:
      'Благодарственное письмо Центра развития технического и профессионального образования за участие в областном семинаре «Тенденции применения искусственного интеллекта в содержании образования».',
    dateLabel: '2024',
    issuer: 'Центр развития ТиПО · Тараз',
    category: 'award',
    src: '/assets/portfolio/sec02_ai_seminar_2024.png',
    fileName: 'Алғыс_хат_Областной_семинар_2024.png',
    aspect: 'landscape',
  },

  // Section 03: Методическая и творческая деятельность
  {
    id: 'builtin-03-order-177',
    sectionId: 3,
    title: 'Приказ № 177-ж/қ «О создании экспертной группы»',
    subtitle: 'Демонстрационный экзамен по стандартам WorldSkills',
    description:
      'Приказ директора Жамбылского политехнического высшего колледжа от 15.05.2026 г. о создании экспертной группы для проведения демонстрационного экзамена выпускных групп по стандартам WorldSkills (15–28 мая 2026 г.).',
    dateLabel: '15.05.2026',
    issuer: 'Жамбылский политехнический высший колледж',
    category: 'order',
    src: '/assets/portfolio/sec03_order_177_worldskills.png',
    fileName: 'Приказ_177_жқ_экспертная_группа.png',
    aspect: 'portrait',
  },
  {
    id: 'builtin-03-order-362',
    sectionId: 3,
    title: 'Приказ № 362-ж/қ «О закреплении ответственных лиц»',
    subtitle: 'Внесение образовательных программ в Реестр НАО «Talap»',
    description:
      'Приказ от 27.08.2026 г. о закреплении ответственных преподавателей за разработку и внесение образовательных программ в реестр НАО «Talap» (специальность 06130100 Программное обеспечение — Иманбекова Н.Б.).',
    dateLabel: '27.08.2026',
    issuer: 'Жамбылский политехнический высший колледж',
    category: 'order',
    src: '/assets/portfolio/sec03_order_362_talap.png',
    fileName: 'Приказ_362_жқ_реестр_Talap.png',
    aspect: 'portrait',
  },
  {
    id: 'builtin-03-reestr-desktop',
    sectionId: 3,
    title: 'Реестр образовательных программ ТиППО — 2026',
    subtitle: 'Портал reestr24.talap.edu.kz',
    description:
      'Подтверждение размещения и статуса образовательных программ Жамбылского политехнического высшего колледжа в государственном реестре НАО «Talap».',
    dateLabel: '2026',
    issuer: 'НАО «Talap» · reestr24.talap.edu.kz',
    category: 'registry',
    src: '/assets/portfolio/sec03_talap_reestr_desktop.png',
    fileName: 'Реестр_ОП_Talap_2026.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-03-mobile-1',
    sectionId: 3,
    title: 'Паспорт образовательной программы в Реестре (заявка)',
    subtitle: 'Регистрационная карточка № 021103-138-26',
    description:
      'Карточка заявки на внесение паспорта образовательной программы в Реестр 2026 (дата создания: 27.10.2026, дата регистрации: 20.11.2026).',
    dateLabel: '20.11.2026',
    issuer: 'Реестр ТиППО НАО «Talap»',
    category: 'registry',
    src: '/assets/portfolio/sec03_talap_mobile_1.png',
    fileName: 'Паспорт_ОП_Реестр_заявка.png',
    aspect: 'portrait',
  },
  {
    id: 'builtin-03-mobile-2',
    sectionId: 3,
    title: 'Подтверждение регистрации и QR-код паспорта ОП',
    subtitle: 'Регистрационный номер 021103-138-189/26-26',
    description:
      'Официальный QR-код и регистрационные реквизиты паспорта образовательной программы в системе oestr24.talap.edu.kz.',
    dateLabel: '20.11.2026',
    issuer: 'Реестр ТиППО НАО «Talap»',
    category: 'registry',
    src: '/assets/portfolio/sec03_talap_mobile_2.png',
    fileName: 'Паспорт_ОП_QR_подтверждение.png',
    aspect: 'portrait',
  },

  // Section 04: Повышение квалификации
  {
    id: 'builtin-04-daryn',
    sectionId: 4,
    title: 'Искусственный интеллект в образовании и цифровая трансформация',
    subtitle: '80 академических часов · ТОО «Daryn Ustaz»',
    description:
      'Сертификат № 59239 о прохождении курса «Білім берудегі жасанды интеллект: инновациялық технологиялар мен оқу үдерісінің цифрлық трансформациясы» (24.11.2025 – 08.12.2025).',
    dateLabel: '08.12.2025 · 80 ч.',
    issuer: 'Центр повышения квалификации «Daryn Ustaz»',
    category: 'certificate',
    src: '/assets/portfolio/sec04_daryn_ustaz_2025.png',
    fileName: 'Сертификат_Daryn_Ustaz_80ч_2025.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-04-orken',
    sectionId: 4,
    title: 'Профилактика насилия в организациях ТиПО',
    subtitle: '72 академических часа · НАО «Өркен»',
    description:
      'Сертификат № 6365 (рег. № 0046047) о прохождении курса повышения квалификации в Национальном научно-практическом институте благополучия детей «Өркен».',
    dateLabel: '05.09.2024 · 72 ч.',
    issuer: 'НАО «Өркен»',
    category: 'certificate',
    src: '/assets/portfolio/sec04_orken_2024.png',
    fileName: 'Сертификат_Өркен_72ч_2024.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-04-halyk',
    sectionId: 4,
    title: 'Финансовая грамотность завтрашнего дня («Қарызсыз қоғам»)',
    subtitle: '72 академических часа · Фонд «Halyk» & «Talimger»',
    description:
      'Сертификат № TF2300865 об успешном обучении по программе «Тәлімгер» благотворительного фонда «Халык» в рамках проекта «Қарызсыз қоғам».',
    dateLabel: '2023 · 72 ч.',
    issuer: 'БФ «Халык» · «Talimger» · Тараз',
    category: 'certificate',
    src: '/assets/portfolio/sec04_halyk_2023.png',
    fileName: 'Сертификат_Halyk_Talimger_72ч_2023.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-04-talap-cert',
    sectionId: 4,
    title: 'Развитие профессиональной компетентности педагогов ТиППО',
    subtitle: '36 академических часов · НАО «Talap»',
    description:
      'Сертификат № П00542 (рег. № 0000571) о прохождении стажировки и курса повышения квалификации на базе организации.',
    dateLabel: '15.08.2023 · 36 ч.',
    issuer: 'НАО «Talap»',
    category: 'certificate',
    src: '/assets/portfolio/sec04_talap_cert_2023.png',
    fileName: 'Сертификат_Talap_36ч_2023.png',
    aspect: 'landscape',
  },
  {
    id: 'builtin-04-talap-appendix',
    sectionId: 4,
    title: 'Приложение к сертификату НАО «Talap» (модули M1–M3)',
    subtitle: 'Итоговый результат: 81 балл',
    description:
      'Оценка освоения образовательных модулей: учебные программы, современные педагогические технологии, требования к проведению демонстрационных экзаменов.',
    dateLabel: '15.08.2023',
    issuer: 'НАО «Talap» · № П00542',
    category: 'certificate',
    src: '/assets/portfolio/sec04_talap_appendix_2023.png',
    fileName: 'Приложение_Talap_П00542_2023.png',
    aspect: 'landscape',
  },

  // Section 06: Кураторские часы
  {
    id: 'builtin-06-group-bouquet',
    sectionId: 6,
    title: 'Тёплая встреча и групповой кураторский час с 4ПВТ-23-2',
    subtitle: 'Совместное мероприятие в кабинете программирования',
    description:
      'Общее фото куратора Иманбековой Н.Б. со студентами группы 4ПВТ-23-2 после праздничного и тематического кураторского часа.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec06_group_curator_bouquet.jpg',
    fileName: 'Кураторский_час_групповое_фото.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-06-boys-flowers',
    sectionId: 6,
    title: 'Праздничное поздравление и традиции взаимоуважения',
    subtitle: 'Воспитательное мероприятие в учебной аудитории',
    description:
      'Студенты группы 4ПВТ-23-2 с цветами и подарками во время праздничной программы, направленной на укрепление дружеской атмосферы в коллективе.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec06_boys_flowers.jpg',
    fileName: 'Кураторский_час_поздравление.jpg',
    aspect: 'portrait',
  },
  {
    id: 'builtin-06-class-laptops',
    sectionId: 6,
    title: 'Тематический кураторский час с интерактивными презентациями',
    subtitle: 'Работа с ноутбуками и обсуждение профессиональных целей',
    description:
      'Открытый кураторский час в компьютерной аудитории с участием студентов и куратора.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec06_class_laptops.jpg',
    fileName: 'Кураторский_час_аудитория.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-06-class-hats',
    sectionId: 6,
    title: 'Интерактивный тренинг и командная деловая игра',
    subtitle: 'Развитие коммуникации и лидерства в группе',
    description:
      'Практическое занятие в игровом формате, помогающее студентам развивать навыки командной работы и самопрезентации.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec06_class_game_hats.jpg',
    fileName: 'Кураторский_час_деловая_игра.jpg',
    aspect: 'landscape',
  },

  // Section 07: Кураторская документация, воспитание и работа с родителями
  {
    id: 'builtin-07-journal',
    sectionId: 7,
    title: 'Журнал куратора и разработки воспитательных мероприятий',
    subtitle: 'Систематизированная документация («Таза Қазақстан», «Мен өз елімнің азаматымын»)',
    description:
      'Журнал классного руководителя/куратора, планы воспитательной работы и методические сценарии проведённых кураторских часов.',
    dateLabel: '2024–2026',
    category: 'photo',
    src: '/assets/portfolio/sec07_curator_journal_docs.jpg',
    fileName: 'Журнал_куратора_и_разработки.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-07-parents-meeting',
    sectionId: 7,
    title: 'Родительское собрание группы 4ПВТ-23-2',
    subtitle: 'Диалог с родителями об успеваемости, дисциплине и воспитании',
    description:
      'Плановая встреча куратора Иманбековой Н.Б. с родителями студентов в учебной аудитории колледжа.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec07_parents_meeting.jpg',
    fileName: 'Родительское_собрание_4ПВТ_23_2.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-07-home-visit',
    sectionId: 7,
    title: 'Индивидуальная работа с семьёй и посещение на дому',
    subtitle: 'Поддержка студентов и адресная педагогическая помощь',
    description:
      'Индивидуальная беседа куратора со студентом и родителями в домашней обстановке для укрепления партнёрства семьи и колледжа.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec07_home_visit_parents.jpg',
    fileName: 'Работа_с_родителями_индивидуальная_встреча.jpg',
    aspect: 'landscape',
  },

  // Section 08: Моя группа — моя гордость
  {
    id: 'builtin-08-pride-photo',
    sectionId: 8,
    title: 'Студенты группы 4ПВТ-23-2 с благодарственными письмами',
    subtitle: 'Актив группы в инновационном IT-центре колледжа',
    description:
      'Награждение активных студентов группы 4ПВТ-23-2 благодарственными письмами за вклад в общественную, научную и творческую жизнь колледжа.',
    dateLabel: '2025–2026',
    category: 'photo',
    src: '/assets/portfolio/sec08_group_pride_awards.jpg',
    fileName: 'Моя_группа_4ПВТ_23_2_награждение.jpg',
    aspect: 'portrait',
  },

  // Section 09: Достижения студентов группы
  {
    id: 'builtin-09-sara-1',
    sectionId: 9,
    title: 'Абдиева Сара — Благодарственное письмо (золотая рамка)',
    subtitle: 'Медиакоммуникации и журналистика · 77 TV',
    description: 'Алғыс хат за профессиональную работу в сфере журналистики и освещение значимых событий Жамбылской области.',
    dateLabel: '2025',
    category: 'student',
    src: '/assets/portfolio/sec09_sara_award1.jpg',
    fileName: 'Абдиева_Сара_Алғыс_хат_1.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-09-sara-2',
    sectionId: 9,
    title: 'Абдиева Сара — Алғыс хат телеканала «77 TV»',
    subtitle: 'Телеканал «77 TV» Жамбылской области',
    description: 'Благодарственное письмо руководства телеканала «77» за инициативность и медиапроекты.',
    dateLabel: '2025',
    category: 'student',
    src: '/assets/portfolio/sec09_sara_award2.jpg',
    fileName: 'Абдиева_Сара_77TV.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-09-sara-3',
    sectionId: 9,
    title: 'Абдиева Сара — Благодарность телерадиокомпании «Оңтүстік»',
    subtitle: 'Республиканский и региональный медиа-вклад',
    description: 'Алғыс хат за активное освещение информационных и молодёжных программ.',
    dateLabel: '2025',
    category: 'student',
    src: '/assets/portfolio/sec09_sara_award3.jpg',
    fileName: 'Абдиева_Сара_Оңтүстік.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-09-sara-4',
    sectionId: 9,
    title: 'Абдиева Сара — Алғыс хат Департамента по ЧС Жамбылской области',
    subtitle: 'Социально-значимая журналистская деятельность',
    description: 'Благодарственное письмо к 30-летию ведомства за качественное информационное сопровождение и сотрудничество.',
    dateLabel: '2025',
    category: 'student',
    src: '/assets/portfolio/sec09_sara_award4.jpg',
    fileName: 'Абдиева_Сара_ДЧС.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-09-bogdan-top100',
    sectionId: 9,
    title: 'Иманкулов Богдан — II место «ТОП-100 студентов РК»',
    subtitle: 'Республиканский этап конкурса «Үздік 100 студенті»',
    description:
      'Иманкулов Богдан Ревович — призёр республиканского конкурса «ТОП-100 студентов колледжей Республики Казахстан», вошедший в тройку лучших (II место).',
    dateLabel: '2025–2026',
    issuer: 'Министерство просвещения РК · ТОП-100',
    category: 'student',
    src: '/assets/portfolio/sec09_bogdan_top100.jpg',
    fileName: 'Иманкулов_Богдан_ТОП100.jpg',
    aspect: 'portrait',
  },
  {
    id: 'builtin-09-china-gold',
    sectionId: 9,
    title: 'Иманкулов Богдан и Шрейдер Марк — Золотые медали в КНР',
    subtitle: 'Международный конкурс World Vocational College Skills Competition (г. Сиань, КНР)',
    description:
      'Студенты Жамбылского политехнического высшего колледжа Иманкулов Богдан и Шрейдер Марк завоевали золотые медали на международном конкурсе профессионального мастерства в Китае.',
    dateLabel: '2026',
    issuer: 'World Vocational College Skills Competition · Сиань, КНР',
    category: 'student',
    src: '/assets/portfolio/sec09_china_gold_medals.jpg',
    fileName: 'Иманкулов_Шрейдер_Золото_КНР.jpg',
    aspect: 'portrait',
  },
  {
    id: 'builtin-09-adema-podium',
    sectionId: 9,
    title: 'Иса Адема — Победитель и призёр соревнований по пятиборью',
    subtitle: 'Кандидат в мастера спорта (КМС) по современному пятиборью',
    description:
      'Церемония награждения и выступление на пьедестале почёта соревнований по современному пятиборью.',
    dateLabel: '2025–2026',
    category: 'student',
    src: '/assets/portfolio/sec09_adema_podium.jpg',
    fileName: 'Иса_Адема_пьедестал.jpg',
    aspect: 'landscape',
  },
  {
    id: 'builtin-09-adema-medals',
    sectionId: 9,
    title: 'Иса Адема — Дипломы и медали спортивных турниров',
    subtitle: 'Подтверждённые награды КМС',
    description:
      'Коллекция дипломов I, II и III степени и медалей по современному пятиборью.',
    dateLabel: '2025–2026',
    category: 'student',
    src: '/assets/portfolio/sec09_adema_medals.jpg',
    fileName: 'Иса_Адема_дипломы_и_медали.jpg',
    aspect: 'portrait',
  },

  // Section 10: Заключение
  {
    id: 'builtin-10-conclusion-photo',
    sectionId: 10,
    title: 'Итоговая встреча со студентами группы 4ПВТ-23-2 и педагогами',
    subtitle: 'Единство куратора, наставников и студенческого коллектива',
    description:
      'Памятная общая фотография студентов группы 4ПВТ-23-2, куратора Иманбековой Назипы Бекболатовны и преподавателей колледжа.',
    dateLabel: '2026',
    category: 'photo',
    src: '/assets/portfolio/sec10_conclusion_group.jpg',
    fileName: 'Заключение_общее_фото_группы.jpg',
    aspect: 'landscape',
  },
];

// Section 03 narrative blocks
export const METHOD_ACTIVITY_BLOCKS: MethodBlock[] = [
  {
    number: '01',
    title: 'Методическая деятельность',
    text: 'Разработка авторских методических материалов, учебных пособий и образовательных ресурсов. Подготовка презентаций, интерактивных заданий и разработок открытых занятий. Совершенствование содержания и методов обучения с учётом современных требований образования.',
  },
  {
    number: '02',
    title: 'Инновационная деятельность и профессиональная позиция',
    text: 'Постоянно совершенствую педагогическое мастерство, внедряя современные IT-технологии и искусственный интеллект в образовательный процесс. Создаю цифровые ресурсы и интерактивные проекты, активно делюсь опытом на семинарах и конференциях. Моя главная цель — сделать обучение современным и эффективным, раскрывая способности каждого студента для его успешного профессионального будущего.',
  },
];

// Section 05 group passport data
export const GROUP_PASSPORT_META = {
  college: 'Жамбылский политехнический высший колледж',
  title: 'Паспорт учебной группы 4ПВТ-23-2',
  motto: '23 личности. Одна команда. Общее будущее.',
  stats: [
    { label: 'Всего студентов', value: '23', sub: '14 юношей · 9 девушек' },
    { label: 'Курс обучения', value: '4 курс', sub: 'Поступление: 2023 г.' },
    { label: 'Учебный год', value: '2026–2027', sub: 'Язык: Русский' },
  ],
  fields: [
    { label: 'Специальность', value: '06130100 — Программное обеспечение (по видам)', highlight: true },
    { label: 'Квалификация', value: '4S06130103 — Разработчик программного обеспечения' },
    { label: 'Курс / Год поступления', value: '4 курс · 2023 год' },
    { label: 'Учебный год', value: '2026–2027' },
    { label: 'Куратор группы', value: 'Иманбекова Назипа Бекболатовна', highlight: true },
    { label: 'Количество студентов', value: '23 (юношей — 14, девушек — 9)' },
    { label: 'Староста группы', value: 'Вашкевич Ксения' },
    { label: 'Заместитель старосты', value: 'Джордин Самир' },
    { label: 'Язык обучения', value: 'Русский' },
  ] as GroupPassportField[],
  directions: [
    'Формирование дружного и сплочённого коллектива.',
    'Развитие ответственности, самостоятельности и дисциплины.',
    'Поддержка учебной, творческой и общественной активности.',
    'Воспитание гражданских, нравственных и профессиональных качеств.',
    'Развитие студенческого самоуправления и командного взаимодействия.',
  ],
};

// Section 07 documentation & upbringing structured checklists
export const DOCUMENTATION_CHECKLISTS: DocumentationChecklistGroup[] = [
  {
    title: 'Документация куратора',
    badge: 'Обязательная база',
    accent: 'cobalt',
    items: [
      'Приказ о назначении куратором',
      'Цели и задачи воспитательной работы',
      'Годовой план воспитательной работы',
      'План индивидуальной работы со студентами',
      'Журнал куратора',
    ],
  },
  {
    title: 'Воспитательная деятельность: Методика и направления',
    badge: 'Методика',
    accent: 'gold',
    items: [
      'Разработки кураторских часов',
      'Сценарии воспитательных мероприятий',
      'Презентации',
      'Фотографии и видеоматериалы проведённых мероприятий',
      'Материалы профилактической работы',
      'Участие в общеколледжных мероприятиях',
      'Гражданско-патриотическое воспитание',
      'Духовно-нравственное воспитание',
    ],
  },
  {
    title: 'Воспитательная деятельность: Активность и развитие',
    badge: 'Активность',
    accent: 'navy',
    items: [
      'Правовое воспитание',
      'Волонтёрская деятельность',
      'Благотворительные акции',
      'Экологические акции',
      'Спортивные мероприятия',
      'Экскурсии и культурные мероприятия',
      'Профессиональная ориентация студентов',
      'Публикации в социальных сетях колледжа',
    ],
  },
];

// Section 08 pride cards
export const PRIDE_HIGHLIGHTS: PrideHighlightCard[] = [
  {
    title: 'Индивидуальные победы',
    description: 'Призёры олимпиад, IT-хакатонов, конкурсов и спортивных турниров.',
    tone: 'navy',
    icon: 'trophy',
  },
  {
    title: 'Командный дух и традиции',
    description: 'Волонтёрство, творческие проекты и активное самоуправление.',
    tone: 'light',
    icon: 'users',
  },
  {
    title: '23 активных студента',
    description: 'Высокое качество знаний, дисциплина и сплочённость 4ПВТ-23-2.',
    tone: 'gold',
    icon: 'chart',
  },
];

// Section 09 student achievements profiles
export const STUDENT_ACHIEVEMENTS: StudentAchievementProfile[] = [
  {
    id: 'student-sara',
    name: 'Абдиева Сара',
    role: 'Журналист телеканала «77 TV»',
    summary:
      'Журналист телеканала «77 TV» Жамбылской области, успешно реализующая себя в сфере журналистики и медиакоммуникаций.',
    portraits: [
      {
        src: '/assets/portfolio/sec09_sara_portrait.jpg',
        alt: 'Абдиева Сара',
        circular: true,
      },
    ],
    evidenceIds: [
      'builtin-09-sara-1',
      'builtin-09-sara-2',
      'builtin-09-sara-3',
      'builtin-09-sara-4',
    ],
  },
  {
    id: 'student-bogdan-mark',
    name: 'Иманкулов Богдан и Шрейдер Марк',
    role: '«ТОП-100 студентов» и золото в КНР',
    summary:
      'Иманкулов Богдан — обладатель II места в республиканском конкурсе «ТОП-100 студентов». Иманкулов Богдан и Шрейдер Марк — обладатели золотых медалей международного конкурса, проходившего в КНР.',
    portraits: [
      {
        src: '/assets/portfolio/sec09_bogdan_portrait.jpg',
        alt: 'Иманкулов Богдан',
      },
      {
        src: '/assets/portfolio/sec09_mark_portrait.jpg',
        alt: 'Шрейдер Марк',
      },
    ],
    evidenceIds: ['builtin-09-bogdan-top100', 'builtin-09-china-gold'],
  },
  {
    id: 'student-adema',
    name: 'Иса Адема',
    role: 'Кандидат в мастера спорта (КМС)',
    summary:
      'Кандидат в мастера спорта (КМС) по современному пятиборью, многократный победитель и призёр соревнований.',
    portraits: [
      {
        src: '/assets/portfolio/sec09_adema_portrait.jpg',
        alt: 'Иса Адема',
        circular: true,
      },
    ],
    evidenceIds: ['builtin-09-adema-podium', 'builtin-09-adema-medals'],
  },
];

// Section 10 conclusion paragraphs & creed
export const CONCLUSION_CONTENT = {
  paragraphs: [
    'Педагогическая деятельность — это непрерывный процесс обучения, воспитания и личностного развития. За каждым достижением студента стоит труд педагога, его поддержка, внимание и вера в возможности обучающихся.',
    'В своей работе я стремлюсь не только давать знания, но и помогать студентам находить свой путь, развивать способности, раскрывать таланты и становиться ответственными, самостоятельными личностями.',
  ],
  creedLabel: 'Педагогическое кредо',
  creed:
    'Для меня быть куратором — значит быть наставником, другом и надёжной опорой для каждого студента.',
};

export function getBuiltInMediaForSection(sectionId: number): BuiltInMediaItem[] {
  return BUILTIN_MEDIA_ITEMS.filter((item) => item.sectionId === sectionId);
}

export function getBuiltInCountForSection(sectionId: number): number {
  if (sectionId === 1) return 1;
  if (sectionId === 5) return 1; // Structured group passport
  return BUILTIN_MEDIA_ITEMS.filter((item) => item.sectionId === sectionId).length;
}
