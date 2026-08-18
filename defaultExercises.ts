import { Exercise } from '../types';

export const DEFAULT_EXERCISES: Exercise[] = [
  // CHEST
  {
    id: 'def_bench_press',
    nameEn: 'Barbell Bench Press',
    nameAr: 'بنش بريس بار مستوي',
    muscleGroup: 'chest',
    equipment: 'barbell',
    notes: 'القبضة أوسع من الكتف قليلاً، تقويس خفيف لأسفل الظهر، ضم لوحي الكتف'
  },
  {
    id: 'def_incline_db_press',
    nameEn: 'Incline Dumbbell Press',
    nameAr: 'تجميع دمبل بنش عالي (صدر علوي)',
    muscleGroup: 'chest',
    equipment: 'dumbbell',
    notes: 'زاوية الدكة بين 30 إلى 45 درجة'
  },
  {
    id: 'def_cable_crossover',
    nameEn: 'Cable Crossover / Fly',
    nameAr: 'تفتيح كيبل كروس أوفر',
    muscleGroup: 'chest',
    equipment: 'cable',
    notes: 'ثني خفيف للكوعين والتركيز على العصر العضلي بالمنتصف'
  },
  {
    id: 'def_chest_press_machine',
    nameEn: 'Chest Press Machine',
    nameAr: 'دفع صدر بالجهاز (ماشين)',
    muscleGroup: 'chest',
    equipment: 'machine',
    notes: 'تعديل ارتفاع الكرسي ليكون المقبض بمحاذاة منتصف الصدر'
  },
  {
    id: 'def_dips',
    nameEn: 'Chest Dips',
    nameAr: 'متوازي للصدر (Dips)',
    muscleGroup: 'chest',
    equipment: 'bodyweight',
    notes: 'الميل للأمام قليلاً لاستهداف عضلات الصدر السفلية'
  },

  // BACK
  {
    id: 'def_lat_pulldown',
    nameEn: 'Wide-Grip Lat Pulldown',
    nameAr: 'سحب عالي واسع (Lat Pulldown)',
    muscleGroup: 'back',
    equipment: 'cable',
    notes: 'سحب البار حتى أعلى الصدر مع سحب الأكواع لأسفل والخلف'
  },
  {
    id: 'def_barbell_row',
    nameEn: 'Barbell Bent Over Row',
    nameAr: 'سحب بار حر منحني (Bent Over Row)',
    muscleGroup: 'back',
    equipment: 'barbell',
    notes: 'الحفاظ على استقامة الظهر بزاوية 45 درجة والركبتين مثنيتين قليلاً'
  },
  {
    id: 'def_seated_cable_row',
    nameEn: 'Seated Cable Row',
    nameAr: 'سحب أرضي كيبل ضيق (Seated Row)',
    muscleGroup: 'back',
    equipment: 'cable',
    notes: 'عصر لوحي الكتف في نهاية الحركة وعدم المبالغة في التأرجح'
  },
  {
    id: 'def_db_row',
    nameEn: 'Single Arm Dumbbell Row',
    nameAr: 'منشار بالدمبل فردي (Dumbbell Row)',
    muscleGroup: 'back',
    equipment: 'dumbbell',
    notes: 'سحب الكوع باتجاه الحوض للحصول على أقصى انقباض لعضلة الظهر'
  },
  {
    id: 'def_deadlift',
    nameEn: 'Conventional Deadlift',
    nameAr: 'ديدليفت كلاسيكي بالبار',
    muscleGroup: 'back',
    equipment: 'barbell',
    notes: 'الحفاظ على البار قريباً من الساقين ودفع الأرض بالقدمين'
  },
  {
    id: 'def_pullups',
    nameEn: 'Pull-ups / Chin-ups',
    nameAr: 'عقلة قبضة واسعة / ضيقة',
    muscleGroup: 'back',
    equipment: 'bodyweight',
    notes: 'مد الذراعين بالكامل ثم رفع الجسم حتى يتجاوز الذقن العقلة'
  },

  // LEGS
  {
    id: 'def_barbell_squat',
    nameEn: 'Barbell Back Squat',
    nameAr: 'سكوات بالبار (Back Squat)',
    muscleGroup: 'legs',
    equipment: 'barbell',
    notes: 'النزول حتى توازي الفخذين مع الأرض مع ثبات الكعبين'
  },
  {
    id: 'def_leg_press',
    nameEn: '45° Leg Press Machine',
    nameAr: 'جهاز دفع الأرجل (Leg Press)',
    muscleGroup: 'legs',
    equipment: 'machine',
    notes: 'عدم قفل مفصل الركبة بالكامل في أعلى نقطة'
  },
  {
    id: 'def_romanian_deadlift',
    nameEn: 'Romanian Deadlift (RDL)',
    nameAr: 'ديدليفت روماني (هامسترنج ومؤخرة)',
    muscleGroup: 'legs',
    equipment: 'barbell',
    notes: 'دفع المؤخرة للخلف مع ثني خفيف جداً في الركبة'
  },
  {
    id: 'def_leg_extension',
    nameEn: 'Leg Extension Machine',
    nameAr: 'فرد أرجل أمامي بالجهاز',
    muscleGroup: 'legs',
    equipment: 'machine',
    notes: 'عصر العضلة الرباعية ثانية في القمة'
  },
  {
    id: 'def_leg_curl',
    nameEn: 'Lying / Seated Leg Curl',
    nameAr: 'مرجحة أرجل خلفي بالجهاز',
    muscleGroup: 'legs',
    equipment: 'machine',
    notes: 'التحكم في النزول السلبي (Eccentric phase)'
  },
  {
    id: 'def_calf_raise',
    nameEn: 'Standing Calf Raise',
    nameAr: 'سمانة واقف بالجهاز أو البار',
    muscleGroup: 'legs',
    equipment: 'machine',
    notes: 'المد الكامل لأسفل ثم الرفع على أطراف الأصابع'
  },

  // SHOULDERS
  {
    id: 'def_overhead_press',
    nameEn: 'Overhead Barbell Shoulder Press (OHP)',
    nameAr: 'كتف أمامي بار واقف (Overhead Press)',
    muscleGroup: 'shoulders',
    equipment: 'barbell',
    notes: 'شد عضلات البطن والمؤخرة لثبات الجذع أثناء الدفع'
  },
  {
    id: 'def_db_lateral_raise',
    nameEn: 'Dumbbell Lateral Raise',
    nameAr: 'رفرفة جانبي بالدمبل (كتف جانبي)',
    muscleGroup: 'shoulders',
    equipment: 'dumbbell',
    notes: 'رفع الكوع بمحاذاة الكتف مع عدم استخدام عزم التأرجح'
  },
  {
    id: 'def_cable_lateral_raise',
    nameEn: 'Cable Lateral Raise',
    nameAr: 'رفرفة كتف جانبي بالكيبل',
    muscleGroup: 'shoulders',
    equipment: 'cable',
    notes: 'مقاومة مستمرة ممتازة في جميع زوايا الحركة'
  },
  {
    id: 'def_face_pull',
    nameEn: 'Cable Face Pull',
    nameAr: 'فيس بول بالكيبل والحبل (كتف خلفي وترابيس)',
    muscleGroup: 'shoulders',
    equipment: 'cable',
    notes: 'السحب باتجاه العينين مع تدوير خارجي للكتف'
  },
  {
    id: 'def_reverse_pec_deck',
    nameEn: 'Reverse Pec Deck / Rear Delt Fly',
    nameAr: 'فراشة خلفي بالجهاز (كتف خلفي)',
    muscleGroup: 'shoulders',
    equipment: 'machine',
    notes: 'تثبيت الكوع بزاوية خفيفة وعصر لوحي الكتف'
  },
  {
    id: 'def_arnold_press',
    nameEn: 'Arnold Dumbbell Press',
    nameAr: 'أرنولد بريس بالدمبل',
    muscleGroup: 'shoulders',
    equipment: 'dumbbell',
    notes: 'تدوير المعصم بسلاسة من أمام الوجه للأعلى'
  },

  // BICEPS
  {
    id: 'def_ez_bar_curl',
    nameEn: 'EZ Bar Bicep Curl',
    nameAr: 'مرجحة بايسبس بالبار الزجزاج',
    muscleGroup: 'biceps',
    equipment: 'barbell',
    notes: 'تثبيت الأكواع بجانب الجسم وعدم تحريك الكتف'
  },
  {
    id: 'def_incline_db_curl',
    nameEn: 'Incline Dumbbell Curl',
    nameAr: 'مرجحة باي دمبل على بنش مائل',
    muscleGroup: 'biceps',
    equipment: 'dumbbell',
    notes: 'مد كامل للذراع لتحقيق أقصى استطالة لعضلة البايسبس'
  },
  {
    id: 'def_hammer_curl',
    nameEn: 'Dumbbell Hammer Curl',
    nameAr: 'شاكوش دمبل (Hammer Curl)',
    muscleGroup: 'biceps',
    equipment: 'dumbbell',
    notes: 'ممتاز لتقوية عضلة البراكialis والسواعد'
  },
  {
    id: 'def_preacher_curl',
    nameEn: 'Preacher Curl Machine / Bar',
    nameAr: 'تبادل / ارتكاز بريتشر ماشين',
    muscleGroup: 'biceps',
    equipment: 'machine',
    notes: 'تثبيت الذراع بالكامل على الدعامة لعزل البايسبس'
  },

  // TRICEPS
  {
    id: 'def_tricep_rope_pushdown',
    nameEn: 'Tricep Rope Pushdown',
    nameAr: 'ترايسبس بالحبل كيبل لأسفل',
    muscleGroup: 'triceps',
    equipment: 'cable',
    notes: 'فتح الحبل للخارج في نهاية الحركة وعصر الترايسبس'
  },
  {
    id: 'def_skull_crushers',
    nameEn: 'Barbell Skull Crushers',
    nameAr: 'كسارة الجمجمة بالبار (Skull Crushers)',
    muscleGroup: 'triceps',
    equipment: 'barbell',
    notes: 'إنزال البار خلف الرأس قليلاً للحفاظ على الشد'
  },
  {
    id: 'def_overhead_cable_tricep',
    nameEn: 'Overhead Cable Tricep Extension',
    nameAr: 'تراي أوفر هيد بالكيبل والحبل',
    muscleGroup: 'triceps',
    equipment: 'cable',
    notes: 'استهداف مباشر للرأس الطويل للترايسبس (Long Head)'
  },
  {
    id: 'def_close_grip_bench',
    nameEn: 'Close-Grip Bench Press',
    nameAr: 'بنش بريس قبضة ضيقة للتراي',
    muscleGroup: 'triceps',
    equipment: 'barbell',
    notes: 'المسافة بين اليدين بعرض الكتف'
  },

  // FOREARMS & CORE & TRAPS
  {
    id: 'def_hanging_leg_raise',
    nameEn: 'Hanging Leg / Knee Raise',
    nameAr: 'رفع أرجل أو ركب على العقلة (بطن)',
    muscleGroup: 'core',
    equipment: 'bodyweight',
    notes: 'رفع الحوض للأعلى لتفعيل عضلات البطن السفلية وليس فقط مفصل الفخذ'
  },
  {
    id: 'def_cable_crunch',
    nameEn: 'Kneeling Cable Crunch',
    nameAr: 'طحن بطن بالكيبل جاثياً (Cable Crunch)',
    muscleGroup: 'core',
    equipment: 'cable',
    notes: 'تقويس العمود الفقري للداخل وثبات الحوض'
  },
  {
    id: 'def_db_shrugs',
    nameEn: 'Dumbbell Shrugs',
    nameAr: 'هز أكتاف بالدمبل (ترابيس - Shrugs)',
    muscleGroup: 'traps_cardio',
    equipment: 'dumbbell',
    notes: 'رفع الأكتاف عمودياً للأعلى باتجاه الأذنين بدون تدوير المفصل'
  }
];
