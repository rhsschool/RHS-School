import { CurriculumLesson } from './curriculumTypes';
import {
  SaudiChapter,
  SaudiGrade,
  SaudiGradeId,
  SaudiLesson,
  SaudiTerm,
} from './saudiCurriculumTypes';
import { SAUDI_GRADE_1, SAUDI_GRADE_2, SAUDI_GRADE_3 } from './saudiGrades1to3';
import { SAUDI_GRADE_4, SAUDI_GRADE_5, SAUDI_GRADE_6 } from './saudiGrades4to6';

export type {
  SaudiGradeId,
  SaudiTermId,
  SaudiLesson,
  SaudiChapter,
  SaudiTerm,
  SaudiGrade,
} from './saudiCurriculumTypes';

export const SAUDI_CURRICULUM_REGISTRY: Record<SaudiGradeId, SaudiGrade> = {
  saudi1: SAUDI_GRADE_1,
  saudi2: SAUDI_GRADE_2,
  saudi3: SAUDI_GRADE_3,
  saudi4: SAUDI_GRADE_4,
  saudi5: SAUDI_GRADE_5,
  saudi6: SAUDI_GRADE_6,
};

export const SAUDI_GRADE_ORDER: SaudiGradeId[] = [
  'saudi1',
  'saudi2',
  'saudi3',
  'saudi4',
  'saudi5',
  'saudi6',
];

/**
 * Adapts a SaudiLesson into the CurriculumLesson shape expected by LessonPracticeQuiz
 */
export function saudiLessonToCurriculumLesson(
  grade: SaudiGrade,
  term: SaudiTerm,
  chapter: SaudiChapter,
  lesson: SaudiLesson
): CurriculumLesson {
  return {
    id: lesson.id,
    lessonRangeAr: `${grade.titleAr} · ${chapter.numberLabelAr}`,
    lessonRangeEn: `${grade.titleEn} · ${term.titleEn}`,
    titleAr: lesson.titleAr,
    titleEn: lesson.titleAr,
    descAr: lesson.explanationAr,
    descEn: lesson.explanationAr,
    icon: lesson.icon,
    labEngine: lesson.labEngine,
    config: lesson.config,
  };
}
