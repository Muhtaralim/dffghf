import type { LucideIcon } from 'lucide-react';
import {
  Award,
  BookOpenText,
  ClipboardList,
  Clock,
  Feather,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Trophy,
  UserRound,
} from 'lucide-react';

export interface PortfolioSectionMeta {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  icon: LucideIcon;
  uploadHint: string;
  acceptedExamples: string;
}

export const PORTFOLIO_SECTIONS: PortfolioSectionMeta[] = [
  {
    id: 1,
    slug: 'general',
    title: 'Общие сведения о педагоге',
    shortTitle: 'О педагоге',
    icon: UserRound,
    uploadHint:
      'Здесь отображаются основные сведения с вашего слайда. Вы также можете прикрепить диплом, резюме или дополнительные документы.',
    acceptedExamples: 'Диплом, резюме, автобиография, личные фото (PDF, JPG, PNG, DOCX)',
  },
  {
    id: 2,
    slug: 'development',
    title: 'Профессиональные достижения педагога',
    shortTitle: 'Достижения педагога',
    icon: Award,
    uploadHint:
      'Загрузите грамоты, дипломы, благодарственные письма и награды за профессиональную и кураторскую деятельность.',
    acceptedExamples: 'Грамоты, дипломы, благодарности, сканы наград (PDF, JPG, PNG)',
  },
  {
    id: 3,
    slug: 'methodology',
    title: 'Методическая и инновационная деятельность',
    shortTitle: 'Методика и инновации',
    icon: BookOpenText,
    uploadHint:
      'Загрузите методические разработки, планы открытых уроков, статьи, презентации и творческие проекты.',
    acceptedExamples: 'Методические пособия, презентации, статьи, фото уроков (PDF, PPTX, DOCX, JPG)',
  },
  {
    id: 4,
    slug: 'qualification',
    title: 'Повышение квалификации',
    shortTitle: 'Квалификация',
    icon: GraduationCap,
    uploadHint:
      'Загрузите сертификаты, свидетельства и удостоверения о прохождении курсов повышения квалификации и семинаров.',
    acceptedExamples: 'Сертификаты, удостоверения, программы курсов (PDF, JPG, PNG)',
  },
  {
    id: 5,
    slug: 'group-passport',
    title: 'Паспорт курируемой группы',
    shortTitle: 'Паспорт группы',
    icon: IdCard,
    uploadHint:
      'Загрузите паспорт группы 4ПВТ-23-2, список актива, ведомости успеваемости, диаграммы или характеристику группы.',
    acceptedExamples: 'Паспорт группы, таблицы, отчёты, схемы актива (PDF, DOCX, XLSX, JPG)',
  },
  {
    id: 6,
    slug: 'educational-work',
    title: 'Воспитательная работа',
    shortTitle: 'Воспитательная работа',
    icon: Clock,
    uploadHint:
      'Загрузите годовой план, тематический план, журнал куратора, краткосрочные планы (КСП), презентационные материалы и фотоотчёты кураторских часов.',
    acceptedExamples: 'Планы, журналы, презентации, сценарии, фотоотчёты (PDF, PPTX, DOCX, DOC, PPT, JPG, PNG)',
  },
  {
    id: 7,
    slug: 'students-and-parents',
    title: 'Работа со студентами и родителями',
    shortTitle: 'Студенты и родители',
    icon: ClipboardList,
    uploadHint:
      'Загрузите материалы успеваемости SmartNation, профилактической работы и взаимодействия с родителями (протоколы собраний, фотоотчёты).',
    acceptedExamples: 'Документы SmartNation, протоколы родительских собраний, фотоотчёты (PDF, DOCX, XLSX, JPG, PNG)',
  },
  {
    id: 8,
    slug: 'group-pride',
    title: 'Моя группа — моя гордость',
    shortTitle: 'Моя группа',
    icon: HeartHandshake,
    uploadHint:
      'Загрузите портреты студентов, дипломы, международные победы, летопись группы и копилку достижений.',
    acceptedExamples: 'Портреты, дипломы, фотогалерея, видео (PDF, JPG, PNG, MP4)',
  },
];

export interface CuratorProfileData {
  fullName: string;
  contestTitle: string;
  groupName: string;
  education: string;
  teachingExperience: string;
  curatorialExperience: string;
  values: string[];
}

export const DEFAULT_CURATOR_PROFILE: CuratorProfileData = {
  fullName: 'Иманбекова Назипа Бекболатовна',
  contestTitle: '«Лучший куратор — 2026»',
  groupName: '4ПВТ-23-2',
  education:
    'Имеет высшее образование, окончила Университет «Аулие-Ата» по специальности «Информационные системы (в экономике)»',
  teachingExperience: '16 лет',
  curatorialExperience: '4 года',
  values: [
    'Доверие',
    'Уважение',
    'Ответственность',
    'Профессионализм',
    'Развитие',
    'Инновации',
  ],
};

export const CURATOR_PROFILE_FALLBACK =
  'Иманбекова Назипа Бекболатовна · Группа 4ПВТ-23-2 · «Лучший куратор — 2026»';
