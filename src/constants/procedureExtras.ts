import { Lang } from '@/i18n/translations';

export interface QuickLink {
  label_tr: string;
  label_en: string;
  label_ar: string;
  url: string;
}

export interface LocalizedText {
  tr: string;
  en: string;
  ar: string;
}

export interface ProcedureExtra {
  links?: QuickLink[];
  tip?: LocalizedText;
  petition?: LocalizedText;
}

const LINK_OBS: QuickLink = {
  label_tr: 'İnönü OBS',
  label_en: 'İnönü OBS Portal',
  label_ar: 'بوابة OBS إينونو',
  url: 'https://obs.inonu.edu.tr/',
};

const LINK_CALENDAR: QuickLink = {
  label_tr: 'Akademik Takvim',
  label_en: 'Academic Calendar',
  label_ar: 'التقويم الأكاديمي',
  url: 'https://www.inonu.edu.tr/ogrenci/akademik-takvim',
};

const LINK_MAP: QuickLink = {
  label_tr: 'Kampüs Haritası',
  label_en: 'Campus Map',
  label_ar: 'خريطة الحرم الجامعي',
  url: 'https://harita.inonu.edu.tr/',
};

const LINK_MEAL: QuickLink = {
  label_tr: 'Günün Yemeği (SKS)',
  label_en: 'Daily Menu (SKS)',
  label_ar: 'قائمة الطعام (SKS)',
  url: 'https://www.inonu.edu.tr/gunun-yemegi',
};

const LINK_HOME: QuickLink = {
  label_tr: 'inonu.edu.tr',
  label_en: 'inonu.edu.tr',
  label_ar: 'موقع الجامعة',
  url: 'https://www.inonu.edu.tr/',
};

export const PROCEDURE_EXTRAS: Record<number, ProcedureExtra> = {
  1: {
    links: [LINK_HOME, LINK_MAP],
    tip: {
      tr: 'Kayıp kartın başkası tarafından yemekhanede kullanılmaması için ilk olarak kartı iptal ettir.',
      en: 'Cancel your lost card first so nobody else can use your cafeteria balance.',
      ar: 'قم بإلغاء البطاقة أولًا حتى لا يستخدمها أحد آخر في المطعم الجامعي.',
    },
  },
  2: {
    links: [LINK_OBS, LINK_MAP],
    tip: {
      tr: 'Islak imza gerekmiyorsa OBS veya e-Devlet belgesi çoğu kurumda barkodlu olarak geçerlidir.',
      en: 'If a wet signature is not required, barcode certificates from OBS or e-Devlet are widely accepted.',
      ar: 'إذا لم يكن التوقيع الحي مطلوبًا، فإن الشهادات ذات الباركود من OBS أو e-Devlet مقبولة لدى معظم الجهات.',
    },
  },
  3: {
    links: [LINK_OBS],
    petition: {
      tr: 'İNÖNÜ ÜNİVERSİTESİ ÖĞRENCİ İŞLERİ DAİRE BAŞKANLIĞINA\n\nFakülte / Bölüm: [Fakülte ve Bölümünüz]\nÖğrenci No: [Öğrenci Numaranız]\nAd Soyad: [Adınız Soyadınız]\n\nAskerlik şubesine ibraz etmek üzere öğrencilik durumumu gösterir EK-C2 belgesinin tarafıma verilmesini arz ederim.\n\nTarih: [GG.AA.YYYY]\nİmza: [İmzanız]\nTelefon: [Telefonunuz]',
      en: 'TO INONU UNIVERSITY STUDENT AFFAIRS OFFICE\n\nFaculty / Dept: [Your Faculty & Department]\nStudent ID: [Your Student No]\nFull Name: [Your Name]\n\nI respectfully request an EK-C2 student status document for submission to the military office.\n\nDate: [DD.MM.YYYY]\nSignature: [Signature]\nPhone: [Phone]',
      ar: 'إلى دائرة شؤون الطلاب بجامعة إينونو\n\nالكلية / القسم: [الكليّة والقسم]\nالرقم الجامعي: [رقمك الجامعي]\nالاسم الكامل: [اسمك الكامل]\n\nأرجو تزويدي بوثيقة حالة الطالب (EK-C2) لتقديمها إلى شعبة التجنيد.\n\nالتاريخ: [اليوم.الشهر.السنة]\nالتوقيع: [توقيعك]\nالهاتف: [رقم الهاتف]',
    },
  },
  4: {
    links: [LINK_OBS, LINK_MAP],
    petition: {
      tr: 'İNÖNÜ ÜNİVERSİTESİ [FAKÜLTE ADI] DEKANLIĞINA\n\nBölüm: [Bölümünüz]\nÖğrenci No: [Öğrenci Numaranız]\nAd Soyad: [Adınız Soyadınız]\n\n[Türkçe / İngilizce] ıslak imzalı not dökümü (transkript) belgemin tarafıma verilmesini arz ederim.\n\nTarih: [GG.AA.YYYY]\nİmza: [İmzanız]\nTelefon: [Telefonunuz]',
      en: 'TO THE DEANERY OF [FACULTY NAME], INONU UNIVERSITY\n\nDepartment: [Department]\nStudent ID: [Student No]\nFull Name: [Full Name]\n\nI kindly request an official signed [Turkish / English] transcript.\n\nDate: [DD.MM.YYYY]\nSignature: [Signature]\nPhone: [Phone]',
      ar: 'إلى عمادة كلية [اسم الكلية] بجامعة إينونو\n\nالقسم: [اسم القسم]\nالرقم الجامعي: [رقمك الجامعي]\nالاسم الكامل: [اسمك الكامل]\n\nأرجو تزويدي بكشف درجات رسمي موقّع باللغة [التركية / الإنجليزية].\n\nالتاريخ: [اليوم.الشهر.السنة]\nالتوقيع: [توقيعك]\nالهاتف: [رقم الهاتف]',
    },
  },
  5: {
    links: [LINK_CALENDAR, LINK_HOME],
    tip: {
      tr: 'SGK girişi staj başlangıcından en az 15 gün önce yapılmalıdır; belgelerini son güne bırakma.',
      en: 'SGK insurance entry must be submitted at least 15 days before your internship starts.',
      ar: 'يجب تسليم أوراق التأمين (SGK) قبل بدء التدريب بـ 15 يومًا على الأقل.',
    },
  },
  6: {
    links: [LINK_OBS, LINK_CALENDAR],
    tip: {
      tr: 'Ders seçimini yaptıktan sonra "Kesinleştir" butonuna basıp danışman onayını mutlaka kontrol et.',
      en: 'After picking courses on OBS, finalize your selection and confirm your advisor approved it.',
      ar: 'بعد اختيار المواد في OBS تأكد من الضغط على التأكيد ومتابعة موافقة المرشد الأكاديمي.',
    },
  },
  7: {
    links: [LINK_HOME, LINK_MEAL],
    tip: {
      tr: 'Yemek bursu ve kısmi zamanlı çalışma ilanları her dönem başında inonu.edu.tr duyurularında yayınlanır.',
      en: 'Meal grant and part-time job calls are announced at the start of each term on inonu.edu.tr.',
      ar: 'تُعلن منح الطعام والعمل الجزئي في بداية كل فصل دراسي على موقع inonu.edu.tr.',
    },
  },
  8: {
    links: [LINK_OBS, LINK_MAP],
    tip: {
      tr: 'İkamet izni uzatma başvurularını mevcut kart süren bitmeden en az 60 gün önce başlat.',
      en: 'Start residence permit renewal at least 60 days before your current card expires.',
      ar: 'ابدأ معاملة تجديد الإقامة قبل انتهاء بطاقتك الحالية بـ 60 يومًا على الأقل.',
    },
  },
  9: {
    links: [LINK_MEAL, LINK_MAP],
    tip: {
      tr: 'Öğle yemeği yoğunluğunu yaşamamak için kartına bakiyeyi önceden yükle.',
      en: 'Top up your cafeteria card in advance to avoid lunch-hour queues.',
      ar: 'اشحن رصيد بطاقة المطعم مسبقًا لتجنب الازدحام وقت الغداء.',
    },
  },
  10: {
    links: [LINK_OBS, LINK_CALENDAR],
    tip: {
      tr: 'Kayıt dondurma başvuruları kural olarak dönem başındaki ilk haftalarda (sağlık hariç) yapılır.',
      en: 'Semester freeze requests are normally accepted during the first weeks of the term (except medical cases).',
      ar: 'تُقبل طلبات تجميد القيد عادة في الأسابيع الأولى من الفصل (باستثناء الحالات الصحية الطارئة).',
    },
    petition: {
      tr: 'İNÖNÜ ÜNİVERSİTESİ [FAKÜLTE ADI] DEKANLIĞINA\n\nBölüm: [Bölümünüz]\nÖğrenci No: [Öğrenci Numaranız]\nAd Soyad: [Adınız Soyadınız]\n\nEkte sunduğum mazeret belgem nedeniyle 20..-20.. eğitim-öğretim yılı [Güz / Bahar] yarıyılında kaydımın dondurulmasını arz ederim.\n\nEk: Mazeret Belgesi\nTarih: [GG.AA.YYYY]\nİmza: [İmzanız]\nTelefon: [Telefonunuz]',
      en: 'TO THE DEANERY OF [FACULTY NAME], INONU UNIVERSITY\n\nDepartment: [Department]\nStudent ID: [Student No]\nFull Name: [Full Name]\n\nDue to the attached supporting document, I respectfully request to freeze my enrollment for the [Fall / Spring] semester.\n\nAttachment: Supporting Document\nDate: [DD.MM.YYYY]\nSignature: [Signature]',
      ar: 'إلى عمادة كلية [اسم الكلية] بجامعة إينونو\n\nالقسم: [القسم]\nالرقم الجامعي: [رقمك الجامعي]\nالاسم الكامل: [اسمك الكامل]\n\nبسبب العذر الموضح في الوثيقة المرفقة، أرجو الموافقة على تجميد قيدي للفصل الدراسي [الخريف / الربيع].\n\nالمرفق: وثيقة العذر\nالتاريخ: [اليوم.الشهر.السنة]\nالتوقيع: [توقيعك]',
    },
  },
  11: {
    links: [LINK_CALENDAR, LINK_HOME],
    tip: {
      tr: 'Sağlık raporunu raporun bitiminden itibaren genellikle 3-5 iş günü içinde fakülteye teslim etmen gerekir.',
      en: 'Submit your medical report to your faculty within 3-5 business days after the report ends.',
      ar: 'يجب تسليم التقرير الطبي إلى كليتك خلال 3 إلى 5 أيام عمل من انتهاء مدة التقرير.',
    },
    petition: {
      tr: 'İNÖNÜ ÜNİVERSİTESİ [FAKÜLTE ADI] DEKANLIĞINA\n\nBölüm: [Bölümünüz]\nÖğrenci No: [Öğrenci Numaranız]\nAd Soyad: [Adınız Soyadınız]\n\nEkteki sağlık raporum nedeniyle [Tarih] tarihindeki [Ders Adı] ara sınavına giremedim. Mazeret sınav hakkı tanınmasını arz ederim.\n\nEk: Sağlık Raporu\nTarih: [GG.AA.YYYY]\nİmza: [İmzanız]\nTelefon: [Telefonunuz]',
      en: 'TO THE DEANERY OF [FACULTY NAME], INONU UNIVERSITY\n\nDepartment: [Department]\nStudent ID: [Student No]\nFull Name: [Full Name]\n\nDue to the attached medical report, I could not attend the [Course Name] exam on [Date]. I kindly request permission to take the make-up exam.\n\nAttachment: Medical Report\nDate: [DD.MM.YYYY]\nSignature: [Signature]',
      ar: 'إلى عمادة كلية [اسم الكلية] بجامعة إينونو\n\nالقسم: [القسم]\nالرقم الجامعي: [رقمك الجامعي]\nالاسم الكامل: [اسمك الكامل]\n\nبسبب التقرير الطبي المرفق لم أتمكن من حضور اختبار مادة [اسم المادة] بتاريخ [التاريخ]. أرجو منحي حق دخول الاختبار البديل.\n\nالمرفق: تقرير طبي\nالتاريخ: [اليوم.الشهر.السنة]\nالتوقيع: [توقيعك]',
    },
  },
  12: {
    links: [LINK_CALENDAR, LINK_OBS],
    tip: {
      tr: 'Yatay geçiş ve ÇAP başvuruları yalnızca akademik takvimde ilan edilen tarihlerde açılır.',
      en: 'Transfer and double major applications open strictly during the dates in the academic calendar.',
      ar: 'تُفتح طلبات التحويل والتخصص المزدوج فقط خلال التواريخ المعلنة في التقويم الأكاديمي.',
    },
  },
  13: {
    links: [LINK_HOME, LINK_MAP],
  },
  14: {
    links: [LINK_OBS, LINK_MAP],
    tip: {
      tr: 'İlişik kesmeye gitmeden önce kütüphane kitabın veya borcun kalmadığından emin ol.',
      en: 'Make sure you have returned all library books before starting graduation clearance.',
      ar: 'تأكد من إعادة جميع كتب المكتبة قبل البدء في معاملة براءة الذمة.',
    },
  },
  15: {
    links: [LINK_OBS],
    tip: {
      tr: 'MOTAŞ öğrenci kartı için son 1 ay içinde alınmış öğrenci belgesi ve 1 vesikalık fotoğraf istenir.',
      en: 'For a MOTAŞ student card, bring a recent student certificate (issued within 30 days) and 1 photo.',
      ar: 'لبطاقة مواصلات MOTAŞ الطلابية، أحضر وثيقة طالب حديثة وصورة شخصية واحدة.',
    },
  },
  16: {
    links: [LINK_OBS, LINK_MAP, LINK_MEAL],
    tip: {
      tr: 'Hiçbir okul işlemi için e-Devlet zorunlu değildir; pasaportun ve öğrenci numaranla tüm adımları tamamlayabilirsin.',
      en: 'No university step requires e-Devlet; you can complete everything with your passport and student number.',
      ar: 'لا تتطلب أي معاملة جامعية حساب e-Devlet؛ يمكنك إنجاز جميع الخطوات بجواز سفرك ورقمك الجامعي.',
    },
  },
};

export function pickLocal(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.tr;
}

export function pickLinkLabel(link: QuickLink, lang: Lang): string {
  return lang === 'en' ? link.label_en : lang === 'ar' ? link.label_ar : link.label_tr;
}
