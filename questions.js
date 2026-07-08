const CATEGORIES = {
  life: { id: 'life', name: 'الحياة', nameEn: 'Life', color: '#C9A84C', icon: '🌿' },
  religion: { id: 'religion', name: 'الدين', nameEn: 'Religion', color: '#8B7355', icon: '🕌' },
  success: { id: 'success', name: 'النجاح', nameEn: 'Success', color: '#FFD700', icon: '⭐' },
  relationships: { id: 'relationships', name: 'العلاقات', nameEn: 'Relationships', color: '#E8B4B8', icon: '💕' },
  children: { id: 'children', name: 'الأطفال', nameEn: 'Children', color: '#87CEEB', icon: '👶' },
  elderly: { id: 'elderly', name: 'كبار السن', nameEn: 'Elderly', color: '#B8860B', icon: '🧓' },
  funny: { id: 'funny', name: 'مضحك', nameEn: 'Funny', color: '#FF6B6B', icon: '😄' },
  deep: { id: 'deep', name: 'عميق', nameEn: 'Deep', color: '#6B5B95', icon: '🌊' }
};

const QUESTIONS = [
  // Life (8)
  { id: 1, category: 'life', text: 'إيه أكتر حاجة بتخليك تحس إنك عايش فعلاً؟' },
  { id: 2, category: 'life', text: 'لو تقدر ترجع ليوم واحد في حياتك، هتختار إيه؟' },
  { id: 3, category: 'life', text: 'إيه الدرس الأهم اللي الحياة علمتك إياه؟' },
  { id: 4, category: 'life', text: 'إيه الحاجة اللي مستعد تضحي بيها عشان سعادتك؟' },
  { id: 5, category: 'life', text: 'إزاي بتحب تقضي يومك المثالي؟' },
  { id: 6, category: 'life', text: 'إيه أكتر خوف بيواجهك في الحياة؟' },
  { id: 7, category: 'life', text: 'لو حياتك كتاب، إيه عنوان الفصل الحالي؟' },
  { id: 8, category: 'life', text: 'إيه الحاجة اللي نفسك تعملها قبل ما تكبر؟' },

  // Religion (7)
  { id: 9, category: 'religion', text: 'إزاي الإيمان بيأثر على قراراتك اليومية؟' },
  { id: 10, category: 'religion', text: 'إيه أكتر آية أو حديث لمس قلبك؟' },
  { id: 11, category: 'religion', text: 'إزاي بتحافظ على صلاتك في يومك المزدحم؟' },
  { id: 12, category: 'religion', text: 'إيه اللي بيخليك تحس بقربك من ربنا؟' },
  { id: 13, category: 'religion', text: 'إزاي بتعلّم أولادك قيم الدين؟' },
  { id: 14, category: 'religion', text: 'إيه أكتر موقف حسيت فيه إن ربنا سمع دعاءك؟' },
  { id: 15, category: 'religion', text: 'إزاي الصبر بيساعدك في تحديات الحياة؟' },

  // Success (7)
  { id: 16, category: 'success', text: 'إيه تعريفك للنجاح؟' },
  { id: 17, category: 'success', text: 'مين أكتر شخص ألهمك في رحلة نجاحك؟' },
  { id: 18, category: 'success', text: 'إيه أكبر فشل ساعدك تنجح بعده؟' },
  { id: 19, category: 'success', text: 'إزاي بتحافظ على تحفيزك لما الأمور تبقى صعبة؟' },
  { id: 20, category: 'success', text: 'إيه الهدف اللي شغال عليه دلوقتي؟' },
  { id: 21, category: 'success', text: 'إيه العادة اللي غيّرت حياتك للأحسن؟' },
  { id: 22, category: 'success', text: 'لو تقدر تنصح نفسك قبل 10 سنين، هتقول إيه؟' },

  // Relationships (7)
  { id: 23, category: 'relationships', text: 'إيه أكتر حاجة بتحبها في شريك حياتك؟' },
  { id: 24, category: 'relationships', text: 'إزاي بتحل الخلافات مع اللي بتحبهم؟' },
  { id: 25, category: 'relationships', text: 'إيه اللي بيخلي الصداقة تدوم؟' },
  { id: 26, category: 'relationships', text: 'مين الشخص اللي مستحيل تنسى تأثيره عليك؟' },
  { id: 27, category: 'relationships', text: 'إزاي بتعبر عن حبك للناس المقربين؟' },
  { id: 28, category: 'relationships', text: 'إيه أهم صفة بتدور عليها في الصديق؟' },
  { id: 29, category: 'relationships', text: 'إزاي بتحافظ على علاقتك بأهلك؟' },

  // Children (6)
  { id: 30, category: 'children', text: 'إيه أكتر حاجة بتحبها في الأطفال؟' },
  { id: 31, category: 'children', text: 'لو عندك طفل، إيه أهم قيمة هتعلمه إياها؟' },
  { id: 32, category: 'children', text: 'إيه ذكريات طفولتك المفضلة؟' },
  { id: 33, category: 'children', text: 'إزاي بتتعامل مع أطفال العيلة؟' },
  { id: 34, category: 'children', text: 'إيه الحلم اللي كان عندك وإنت طفل؟' },
  { id: 35, category: 'children', text: 'إيه اللي نفسك الأطفال يتعلموه من جيلنا؟' },

  // Elderly (6)
  { id: 36, category: 'elderly', text: 'إيه أكتر حكمة سمعتها من كبار السن؟' },
  { id: 37, category: 'elderly', text: 'إزاي بتحترم وتقدّر كبار السن في حياتك؟' },
  { id: 38, category: 'elderly', text: 'إيه اللي نفسك تسأله لجدّك أو جدّتك؟' },
  { id: 39, category: 'elderly', text: 'إيه الدرس اللي اتعلمته من جيل أكبر منك؟' },
  { id: 40, category: 'elderly', text: 'إزاي بتتخيل حياتك وإنت كبير في السن؟' },
  { id: 41, category: 'elderly', text: 'إيه أكتر حاجة بتقدرها في أهلك الكبار؟' },

  // Funny (5)
  { id: 42, category: 'funny', text: 'إيه أكتر موقف مضحك حصلك في مقابلة؟' },
  { id: 43, category: 'funny', text: 'لو تبقى حيوان ليوم واحد، هتختار إيه وليه؟' },
  { id: 44, category: 'funny', text: 'إيه أكتر حاجة عملتيها وندمت عليها بعدها ضحكت؟' },
  { id: 45, category: 'funny', text: 'إيه أسوأ عذر استخدمته عشان تتأخر؟' },
  { id: 46, category: 'funny', text: 'لو تقدر تتكلم مع بيتزا، هتقولها إيه؟' },

  // Deep (6)
  { id: 47, category: 'deep', text: 'إيه معنى السعادة بالنسبة لك؟' },
  { id: 48, category: 'deep', text: 'لو تعرف إنك هتموت بكرة، هتعمل إيه النهاردة؟' },
  { id: 49, category: 'deep', text: 'إيه اللي بيخلي الحياة تستاهل تعيشها؟' },
  { id: 50, category: 'deep', text: 'إيه أكتر سؤال بيفكرك فيه قبل ما تنام؟' },
  { id: 51, category: 'deep', text: 'إزاي بتتعامل مع فكرة الموت؟' },
  { id: 52, category: 'deep', text: 'إيه اللي بتتمناه الناس تفتكرك بيه بعد ما تموت؟' },

  // Bonus questions (8 more for buffer)
  { id: 53, category: 'life', text: 'إيه الحاجة اللي بتشكر ربنا عليها كل يوم؟' },
  { id: 54, category: 'success', text: 'إيه المهارة اللي نفسك تتعلمها السنة دي؟' },
  { id: 55, category: 'relationships', text: 'إيه أكتر هدية معبرة استلمتها؟' },
  { id: 56, category: 'funny', text: 'إيه أكتر كذبة بيضاء قولتها؟' },
  { id: 57, category: 'deep', text: 'إيه اللي بيخليك تحس إنك مش لوحدك؟' },
  { id: 58, category: 'religion', text: 'إيه أكتر شيء بتشكر ربنا عليه؟' },
  { id: 59, category: 'children', text: 'إيه نصيحتك لأي حد هيبقى أب أو أم؟' },
  { id: 60, category: 'elderly', text: 'إيه القصة اللي نفسك تحكيها لأحفادك؟' }
];
