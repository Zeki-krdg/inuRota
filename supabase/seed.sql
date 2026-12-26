-- =====================================================================
-- İnüRota - İnönü Üniversitesi Merkez Kampüsü (Malatya) Verileri
-- schema.sql çalıştıktan SONRA çalıştırın.
-- 8 kampüs birimi + 14 İnönü Üniversitesi fakültesi + 16 işlem.
-- Koordinatlar OpenStreetMap / Mapcarta, telefonlar inonu.edu.tr kaynaklıdır.
-- =====================================================================

insert into public.units (id, name_tr, name_en, name_ar, building, floor, latitude, longitude, opens_at, closes_at, phone, is_faculty)
overriding system value values
(1, 'Öğrenci İşleri Daire Başkanlığı', 'Student Affairs Office', 'مكتب شؤون الطلاب', 'Öğrenci İşleri Binası (Merkez Kampüs)', 'Zemin kat', 38.33035, 38.44117, '08:00', '17:00', '0422 377 30 90', false),
(2, 'Kart ve Bilgi İşlem Birimi', 'Card & IT Office (BIDB)', 'وحدة البطاقات والمعلوماتية', 'Bilgi İşlem Daire Başkanlığı (Bilen Sok. No:12)', '1. kat', 38.33030, 38.44173, '08:00', '17:00', '0422 377 34 70', false),
(3, 'Ziraat Bankası İnönü Üniversitesi Şubesi', 'Ziraat Bank Inonu University Branch', 'فرع بنك زراعات - جامعة إينونو', 'Kampüs İçi Şube (Pembe Yol / Battalgazi)', 'Zemin kat', 38.33410, 38.43800, '09:00', '17:30', '0422 341 07 50', false),
(4, 'Fakülte Öğrenci İşleri', 'Faculty Student Office', 'مكتب شؤون الطلاب في الكلية', 'İlgili Fakülte Dekanlık Binası', 'Zemin kat', 38.33215, 38.43837, '08:00', '17:00', '0422 377 30 00', false),
(5, 'Staj Komisyonu (Mühendislik)', 'Internship Committee (Engineering)', 'لجنة التدريب العملي (كلية الهندسة)', 'Mühendislik Fakültesi E Blok', '2. kat', 38.32870, 38.44762, '09:00', '16:30', '0422 377 47 70', false),
(6, 'SKS Daire Başkanlığı (Burs ve Yemekhane)', 'Health, Culture & Sports Dept. (SKS)', 'دائرة الصحة والثقافة والرياضة (المنح والمطعم)', 'Mediko Sosyal Tesisleri / SKS (Bilen Sok. No:20)', '1. kat', 38.33105, 38.43900, '08:00', '17:00', '0422 377 34 00', false),
(7, 'Uluslararası Öğrenci Ofisi (Dış İlişkiler)', 'International Student Office', 'مكتب الطلاب الدوليين (العلاقات الخارجية)', 'Dış İlişkiler Birimi (Merkez Kampüs)', 'Zemin kat', 38.33029, 38.44163, '08:30', '17:00', '0422 377 31 92', false),
(8, 'Merkez Kütüphane ve Dokümantasyon', 'Central Library & Documentation', 'المكتبة المركزية والتوثيق', 'İnönü Üniversitesi Merkez Kütüphanesi', 'Zemin kat', 38.33329, 38.43951, '08:00', '17:00', '0422 377 37 40', false),
-- İnönü Üniversitesi'ne ait tüm 14 fakültenin öğrenci işleri birimleri
(101, 'Diş Hekimliği Fakültesi', 'Faculty of Dentistry', 'كلية طب الأسنان', 'Diş Hekimliği Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33525, 38.42659, '08:00', '17:00', '0422 377 60 19', true),
(102, 'Eczacılık Fakültesi', 'Faculty of Pharmacy', 'كلية الصيدلة', 'Eczacılık Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33430, 38.42703, '08:00', '17:00', '0422 341 12 16', true),
(103, 'Eğitim Fakültesi', 'Faculty of Education', 'كلية التربية', 'Eğitim Fakültesi Dekanlık Binası (Öğrenci İşleri)', 'Zemin kat', 38.33034, 38.44201, '08:00', '17:00', '0422 377 44 33', true),
(104, 'Fen-Edebiyat Fakültesi', 'Faculty of Arts and Sciences', 'كلية الآداب والعلوم', 'Fen-Edebiyat Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.32976, 38.42999, '08:00', '17:00', '0422 377 40 87', true),
(105, 'Güzel Sanatlar ve Tasarım Fakültesi', 'Faculty of Fine Arts and Design', 'كلية الفنون الجميلة والتصميم', 'Güzel Sanatlar ve Tasarım Fakültesi (Öğrenci İşleri)', 'Zemin kat', 38.32796, 38.43406, '08:00', '17:00', '0422 377 31 00', true),
(106, 'Hemşirelik Fakültesi', 'Faculty of Nursing', 'كلية التمريض', 'Hemşirelik Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33405, 38.43072, '08:00', '17:00', '0422 377 38 25', true),
(107, 'Hukuk Fakültesi', 'Faculty of Law', 'كلية الحقوق', 'Hukuk Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33348, 38.44299, '08:00', '17:00', '0422 377 46 10', true),
(108, 'İktisadi ve İdari Bilimler Fakültesi', 'Faculty of Economics and Administrative Sciences', 'كلية الاقتصاد والعلوم الإدارية', 'İİBF Dekanlık Binası (Öğrenci İşleri)', 'Zemin kat', 38.33259, 38.44304, '08:00', '17:00', '0422 377 44 80', true),
(109, 'İlahiyat Fakültesi', 'Faculty of Theology', 'كلية الإلهيات', 'İlahiyat Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33081, 38.43393, '08:00', '17:00', '0422 377 39 70', true),
(110, 'İletişim Fakültesi', 'Faculty of Communication', 'كلية الإعلام والاتصال', 'İletişim Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33012, 38.44428, '08:00', '17:00', '0422 377 47 56', true),
(111, 'Mühendislik Fakültesi', 'Faculty of Engineering', 'كلية الهندسة', 'Mühendislik Fakültesi Dekanlık Binası (Öğrenci İşleri)', 'Zemin kat', 38.33008, 38.44781, '08:00', '17:00', '0422 377 47 70', true),
(112, 'Sağlık Bilimleri Fakültesi', 'Faculty of Health Sciences', 'كلية العلوم الصحية', 'Sağlık Bilimleri Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.33348, 38.43072, '08:00', '17:00', '0422 377 37 65', true),
(113, 'Spor Bilimleri Fakültesi', 'Faculty of Sports Sciences', 'كلية علوم الرياضة', 'Spor Bilimleri Fakültesi Binası (Öğrenci İşleri)', 'Zemin kat', 38.32725, 38.43330, '08:00', '17:00', '0422 377 49 71', true),
(114, 'Tıp Fakültesi', 'Faculty of Medicine', 'كلية الطب', 'Tıp Fakültesi Dekanlık / TÖTM (Öğrenci İşleri)', 'Zemin kat', 38.33768, 38.43176, '08:00', '17:00', '0422 341 06 60', true);

select setval(pg_get_serial_sequence('public.units', 'id'), (select max(id) from public.units));

insert into public.procedures (id, title_tr, title_en, title_ar, description_tr, description_en, description_ar, category, keywords, estimated_time, fee, source, is_popular)
overriding system value values
(1, 'Öğrenci kartım kayboldu', 'I lost my student card', 'فقدت بطاقتي الطلابية',
 'Kayıp öğrenci kimlik kartını iptal ettirip yenisini çıkarma.',
 'Cancel your lost student ID card and get a replacement.',
 'إلغاء البطاقة الطلابية المفقودة واستخراج بطاقة جديدة.',
 'kart', array['kart','kayıp','kayboldu','kaybettim','çalındı','kimlik','öğrenci kartı','yeni kart','card','lost','id','بطاقة','مفقودة'],
 '2-3 iş günü', 'Güncel kart ücreti (SKS / Öğrenci İşleri)', 'İnönü Üniversitesi Öğrenci İşleri', true),

(2, 'Öğrenci belgesi almak', 'Getting a student certificate', 'الحصول على وثيقة طالب',
 'e-Devlet''ten veya (e-Devlet''i olmayan / yabancı uyruklu öğrenciler için) OBS, Öğrenci İşleri ya da Fakülte üzerinden öğrenci belgesi alma.',
 'Get a student certificate via e-Devlet, or (for international students without e-Devlet) via OBS, Student Affairs, or your Faculty office.',
 'الحصول على وثيقة طالب عبر e-Devlet، أو (للطلاب الدوليين بدون e-Devlet) عبر نظام OBS أو مكتب شؤون الطلاب أو الكلية.',
 'belgeler', array['öğrenci belgesi','belge','kağıt','evrak','e-devlet','e devlet yok','yabancı','uluslararası','obs','pasaport','okuduğunu gösterir','certificate','document','no edevlet','international','وثيقة','شهادة','دولي'],
 'Aynı gün', 'Ücretsiz', 'İnönü Üniversitesi Öğrenci İşleri', true),

(3, 'Askerlik tecil belgesi (EK-C2)', 'Military deferment document (EK-C2)', 'وثيقة تأجيل الخدمة العسكرية (EK-C2)',
 'Askerlik şubesi için öğrencilik durum ve erteleme belgesi.',
 'Student status and military deferment document for the military office.',
 'وثيقة حالة الطالب وتأجيل الخدمة العسكرية لشعبة التجنيد.',
 'belgeler', array['askerlik','asker','tecil','erteleme','ek-c2','ekc2','şube','kağıt','military','deferment','عسكرية','تأجيل'],
 '1-2 iş günü', 'Ücretsiz', 'İnönü Üniversitesi Öğrenci İşleri', true),

(4, 'Transkript (not dökümü) almak', 'Getting a transcript', 'الحصول على كشف الدرجات',
 'e-Devlet veya (e-Devlet yoksa / ıslak imzalı belge için) Fakülte Öğrenci İşleri ve OBS üzerinden Türkçe/İngilizce not dökümü alma.',
 'Get an official signed Turkish/English transcript via e-Devlet or directly from your Faculty Student Office / OBS (no e-Devlet needed).',
 'الحصول على كشف درجات رسمي موقّع (بالتركية أو الإنجليزية) عبر e-Devlet أو مباشرة من شؤون الطلاب في كليتك / OBS دون الحاجة إلى e-Devlet.',
 'belgeler', array['transkript','not dökümü','notlar','ortalama','gano','e-devlet','yabancı','uluslararası','pasaport','transcript','grades','international','كشف','درجات'],
 '1-3 iş günü', 'Ücretsiz', 'İlgili Fakülte Öğrenci İşleri', false),

(5, 'Zorunlu staj başvurusu', 'Mandatory internship application', 'طلب التدريب الإلزامي',
 'Staj yeri onayı, SGK girişi ve staj defteri teslim adımları.',
 'Internship approval, SGK insurance registration, and logbook submission.',
 'الموافقة على مكان التدريب والتسجيل في التأمين (SGK) وتسليم دفتر التدريب.',
 'staj', array['staj','sgk','sigorta','staj defteri','staj formu','internship','insurance','تدريب','تأمين'],
 '2-4 hafta', 'Ücretsiz', 'Fakülte Staj Komisyonu', true),

(6, 'Ders kaydı ve danışman onayı', 'Course registration and advisor approval', 'تسجيل المواد وموافقة المرشد',
 'OBS üzerinden ders seçimi, harç kontrolü ve akademik danışman onayı.',
 'Select courses on OBS, check tuition if applicable, and get advisor approval.',
 'اختيار المواد عبر نظام OBS والتحقق من الرسوم والحصول على موافقة المرشد.',
 'ders_kaydi', array['ders kaydı','kayıt','ders seçimi','obs','danışman','onay','kayıt yenileme','ekle sil','registration','course','advisor','تسجيل','مواد'],
 'Kayıt haftası', 'Ücretsiz (Normal öğrenim)', 'İnönü Akademik Takvim / OBS', true),

(7, 'Burs ve kısmi zamanlı çalışma başvurusu', 'Scholarship & part-time work application', 'طلب منحة أو عمل جزئي',
 'Üniversite yemek bursu, SKS bursları ve kısmi zamanlı öğrenci başvurusu.',
 'University meal scholarship, SKS grants, and part-time student job application.',
 'التقديم على منحة الطعام ومنح SKS والعمل الجزئي للطلاب.',
 'burs', array['burs','yemek bursu','kısmi zamanlı','gelir belgesi','sks','scholarship','grant','part time','منحة','عمل جزئي'],
 '2-3 hafta', 'Ücretsiz', 'İnönü Üniversitesi SKS', false),

(8, 'İkamet izni için belge (uluslararası öğrenci)', 'Documents for residence permit (international students)', 'وثائق تصريح الإقامة (الطلاب الدوليون)',
 'Göç İdaresi ikamet izni başvurusu için gerekli okul belgeleri (e-Devlet gerekmez).',
 'University documents required for the migration office residence permit (no e-Devlet needed).',
 'وثائق الجامعة المطلوبة لطلب تصريح الإقامة لدى دائرة الهجرة (لا يتطلب e-Devlet).',
 'belgeler', array['ikamet','oturum izni','yabancı','uluslararası','pasaport','göç','residence','permit','international','passport','إقامة','جواز','دولي'],
 '3-5 iş günü', 'Ücretsiz (Okul belgeleri)', 'İnönü Uluslararası Öğrenci Ofisi', true),

(9, 'Yemekhane ve akıllı kart tanımlama (SKS)', 'Cafeteria & smart card activation (SKS)', 'تفعيل البطاقة الذكية والمطعم (SKS)',
 'Öğrenci kimlik kartının yemekhane turnikelerinde çalışması için SKS aktivasyonu ve bakiye yükleme.',
 'Activate your student smart card at SKS for campus cafeteria access and load meal balance.',
 'تفعيل بطاقتك الطلابية الذكية في SKS لاستخدام المطعم الجامعي وشحن الرصيد.',
 'kart', array['yemekhane','yemek','akıllı kart','kart tanımlama','bakiye','rezervasyon','turnike','sks','cafeteria','meal','smart card','مطعم','بطاقة ذكية','طعام'],
 'Aynı gün', 'Yemek ücreti (bakiye)', 'İnönü Üniversitesi SKS', true),

(10, 'Kayıt dondurma başvurusu', 'Semester freeze (leave of absence)', 'طلب تجميد القيد الدراسي',
 'Sağlık, maddi veya özel mazeret nedeniyle dönemi dondurma adımları.',
 'Freeze your enrollment for a semester due to medical, financial, or valid reasons.',
 'خطوات تجميد القيد لفصل دراسي بسبب عذر صحي أو مادي أو خاص.',
 'ders_kaydi', array['kayıt dondurma','dondurma','izinli sayılma','ara verme','mazeret','freeze','leave of absence','defer','تجميد','إيقاف القيد'],
 '1-2 hafta', 'Ücretsiz', 'İlgili Fakülte Dekanlığı', false),

(11, 'Mazeret sınavı ve sağlık raporu teslimi', 'Make-up exam & medical report submission', 'اختبار العذر وتسليم التقرير الطبي',
 'Sınava giremediğinizde sağlık raporu ve dilekçe ile mazeret sınavına başvuru.',
 'Apply for a make-up exam by submitting your medical report and petition to your faculty.',
 'التقديم لاختبار بديل عبر تسليم التقرير الطبي والعريضة إلى كليتك.',
 'belgeler', array['mazeret','mazeret sınavı','sağlık raporu','rapor','vize','sınav kaçırdım','hasta','make-up','medical report','exam','تقرير طبي','اختبار بديل','عذر'],
 'Rapor sonrası 3-5 iş günü', 'Ücretsiz', 'İlgili Fakülte Öğrenci İşleri', true),

(12, 'Yatay geçiş, ÇAP ve yan dal başvurusu', 'Transfer, double major & minor application', 'التحويل الجامعي والتخصص المزدوج والفرعي',
 'Kurum içi/kurumlar arası yatay geçiş, çift anadal (ÇAP) ve yan dal başvuru süreci.',
 'Internal/external transfer, double major, and minor program application steps.',
 'خطوات التقديم للتحويل الداخلي أو الخارجي والتخصص المزدوج والفرعي.',
 'ders_kaydi', array['yatay geçiş','çap','çift anadal','yan dal','bölüm değiştirme','transfer','double major','minor','تحويل','تخصص مزدوج','فرعي'],
 'Akademik takvim dönemi', 'Ücretsiz', 'İnönü Öğrenci İşleri / Fakülte', false),

(13, 'Kütüphane üyeliği ve kitap ödünç alma', 'Library membership & book borrowing', 'عضوية المكتبة واستعارة الكتب',
 'İnönü Üniversitesi Merkez Kütüphanesi üyelik açma, kitap ödünç alma ve süre uzatma.',
 'Activate your Central Library membership, borrow books, and renew due dates.',
 'تفعيل عضوية المكتبة المركزية واستعارة الكتب وتمديد مدة الاستعارة.',
 'belgeler', array['kütüphane','kitap','ödünç','üyelik','okuma salonu','library','book','borrow','مكتبة','كتاب','استعارة'],
 'Aynı gün', 'Ücretsiz', 'İnönü Merkez Kütüphanesi', false),

(14, 'Mezuniyet ve ilişik kesme işlemleri', 'Graduation & clearance procedures', 'إجراءات التخرج وبراءة الذمة',
 'Dersleri tamamlayan öğrencilerin kütüphane/birim ilişik kesme ve diploma teslim adımları.',
 'Library clearance, student card return, and diploma pickup steps for graduating students.',
 'خطوات براءة الذمة من المكتبة وتسليم البطاقة واستلام شهادة التخرج.',
 'belgeler', array['mezuniyet','diploma','ilişik kesme','geçici mezuniyet','mezun','graduation','clearance','diploma','تخرج','شهادة التخرج','براءة ذمة'],
 '3-7 iş günü', 'Ücretsiz', 'Öğrenci İşleri / Fakülte / Kütüphane', false),

(15, 'KYK yurt ve MOTAŞ öğrenci ulaşım kartı', 'KYK dorm & MOTAŞ student transit card', 'سكن KYK وبطاقة المواصلات الطلابية MOTAŞ',
 'Malatya şehir içi öğrenci ulaşım kartı (MOTAŞ) ve KYK yurt kayıt belgeleri.',
 'Get your Malatya student transit card (MOTAŞ) and prepare KYK dormitory documents.',
 'استخراج بطاقة المواصلات الطلابية في ملاطيا (MOTAŞ) وتجهيز وثائق السكن الجامعي.',
 'kart', array['kyk','yurt','motaş','motas','otobüs kartı','trambüs','ulaşım kartı','malatya kart','dorm','bus card','transit','سكن','مواصلات','بطاقة باص'],
 '1-2 iş günü', 'Kart basım ücreti (MOTAŞ)', 'MOTAŞ / Öğrenci İşleri', true),

(16, 'Uluslararası öğrenci: İnönü''de ilk 7 gün rehberi', 'International student: First 7 days at İnönü', 'دليل الطالب الدولي: أول 7 أيام في إينونو',
 'Yeni gelen yabancı uyruklu öğrenciler için e-Devlet gerektirmeyen adım adım kampüs başlangıç rehberi.',
 'Step-by-step campus onboarding guide for new international students (no e-Devlet required).',
 'دليل شامل خطوة بخطوة للطلاب الدوليين الجدد في جامعة إينونو (لا يتطلب e-Devlet).',
 'belgeler', array['yabancı','uluslararası','yeni gelen','ilk hafta','ilk gün','rehber','vergi numarası','ikamet','pasaport','international','onboarding','first week','new student','دولي','جديد','أول أسبوع','إقامة','دليل'],
 '1 hafta', 'Ücretsiz (Okul işlemleri)', 'İnönü Uluslararası Öğrenci Ofisi', true);

select setval(pg_get_serial_sequence('public.procedures', 'id'), (select max(id) from public.procedures));

insert into public.steps (procedure_id, step_order, title_tr, title_en, title_ar, documents_tr, documents_en, documents_ar, unit_id) values
-- 1) Kart kaybi
(1, 1, 'Kartı iptal ettir', 'Have the card cancelled', 'قم بإلغاء البطاقة', 'Kimlik kartı / Pasaport (veya İkamet izni)', 'ID card / Passport (or Residence permit)', 'بطاقة الهوية / جواز السفر (أو بطاقة الإقامة)', 2),
(1, 2, 'Gerekiyorsa ücreti yatır', 'Pay the fee if required', 'ادفع الرسوم إذا لزم الأمر', 'Öğrenci numarası', 'Student number', 'الرقم الجامعي', 3),
(1, 3, 'Dekontla birime başvur', 'Apply to the office with the receipt', 'قدّم الطلب للمكتب مع الإيصال', 'Dekont, Vesikalık fotoğraf', 'Receipt, Passport photo', 'الإيصال، صورة شخصية', 2),
(1, 4, 'Yeni kartını teslim al', 'Pick up your new card', 'استلم بطاقتك الجديدة', 'Kimlik kartı / Pasaport (veya İkamet izni)', 'ID card / Passport (or Residence permit)', 'بطاقة الهوية / جواز السفر (أو بطاقة الإقامة)', 2),
-- 2) Ogrenci belgesi
(2, 1, 'e-Devlet''ten indir — e-Devlet''in yoksa OBS''den talep et veya doğrudan Öğrenci İşleri''ne başvur', 'Download from e-Devlet — or without e-Devlet, request via OBS or apply directly to Student Affairs', 'حمّلها من e-Devlet — أو بدون e-Devlet اطلبها عبر OBS أو راجع شؤون الطلاب مباشرة', 'Kimlik kartı veya Pasaport / İkamet izni kartı', 'ID card or Passport / Residence permit card', 'بطاقة الهوية أو جواز السفر / بطاقة الإقامة', 1),
(2, 2, 'Islak imza gerekiyorsa ya da yabancı uyruklu öğrenciysen Fakülte Öğrenci İşleri''nden belgeni al/onaylat', 'Get or sign your certificate at your Faculty Student Office (no e-Devlet required)', 'احصل على الوثيقة أو صدّقها من شؤون الطلاب في كليتك (لا يتطلب e-Devlet)', 'Pasaport / Kimlik kartı, Öğrenci numarası', 'Passport / ID card, Student number', 'جواز السفر / بطاقة الهوية، الرقم الجامعي', 4),
-- 3) Askerlik
(3, 1, 'Öğrenci İşleri''ne dilekçe ver', 'Submit a petition to Student Affairs', 'قدّم عريضة لشؤون الطلاب', 'Kimlik kartı, Dilekçe', 'ID card, Petition', 'بطاقة الهوية، عريضة', 1),
(3, 2, 'Hazırlanan EK-C2 belgesini teslim al', 'Pick up the prepared EK-C2 document', 'استلم وثيقة EK-C2 الجاهزة', 'Kimlik kartı', 'ID card', 'بطاقة الهوية', 1),
-- 4) Transkript
(4, 1, 'e-Devlet''ten al veya (e-Devlet yoksa / ıslak imzalı belge için) Fakülte Öğrenci İşleri''ne başvur', 'Get via e-Devlet or (without e-Devlet / for signed copy) apply at your Faculty Student Office', 'احصل عليه عبر e-Devlet أو (بدون e-Devlet / لنسخة موقّعة) قدّم طلبًا لشؤون الطلاب في كليتك', 'Kimlik kartı / Pasaport (veya İkamet izni), Dilekçe', 'ID card / Passport (or Residence permit), Petition', 'بطاقة الهوية / جواز السفر (أو الإقامة)، عريضة', 4),
(4, 2, 'İmzalı transkripti teslim al', 'Pick up the signed transcript', 'استلم كشف الدرجات الموقّع', 'Kimlik kartı / Pasaport (veya İkamet izni)', 'ID card / Passport (or Residence permit)', 'بطاقة الهوية / جواز السفر (أو الإقامة)', 4),
-- 5) Staj
(5, 1, 'Staj formunu komisyona onaylat', 'Get the internship form approved by the committee', 'احصل على موافقة اللجنة على نموذج التدريب', 'Staj başvuru formu, Kabul yazısı', 'Application form, Acceptance letter', 'نموذج الطلب، خطاب القبول', 5),
(5, 2, 'SGK girişi için fakülteye teslim et', 'Submit to the faculty for insurance entry', 'سلّم الأوراق للكلية لتسجيل التأمين', 'SGK formu, Kimlik veya Pasaport / İkamet fotokopisi', 'Insurance form, ID or Passport / Residence copy', 'نموذج التأمين، نسخة الهوية أو الجواز / الإقامة', 4),
(5, 3, 'Staj bitince defteri teslim et', 'Submit the logbook after the internship', 'سلّم دفتر التدريب بعد الانتهاء', 'Staj defteri, Değerlendirme formu', 'Logbook, Evaluation form', 'دفتر التدريب، نموذج التقييم', 5),
-- 6) Ders kaydi
(6, 1, 'OBS''den derslerini seç', 'Choose your courses on the portal', 'اختر موادك عبر نظام الطلاب', 'OBS şifresi', 'Portal password', 'كلمة مرور النظام', null),
(6, 2, 'Danışman onayını al', 'Get advisor approval', 'احصل على موافقة المرشد', 'Ders listesi', 'Course list', 'قائمة المواد', 4),
(6, 3, 'Sorun varsa Öğrenci İşleri''ne başvur', 'If there is a problem, contact Student Affairs', 'في حال وجود مشكلة راجع شؤون الطلاب', 'Kimlik kartı / Pasaport (veya İkamet izni)', 'ID card / Passport (or Residence permit)', 'بطاقة الهوية / جواز السفر (أو الإقامة)', 1),
-- 7) Burs
(7, 1, 'Başvuru formunu doldurup teslim et', 'Fill in and submit the application form', 'املأ نموذج الطلب وسلّمه', 'Başvuru formu, Gelir belgesi, Öğrenci belgesi', 'Application form, Income document, Student certificate', 'نموذج الطلب، وثيقة الدخل، وثيقة طالب', 6),
(7, 2, 'Mülakata katıl ve sonucu takip et', 'Attend the interview and follow the result', 'احضر المقابلة وتابع النتيجة', 'Kimlik kartı / Pasaport (veya İkamet izni)', 'ID card / Passport (or Residence permit)', 'بطاقة الهوية / جواز السفر (أو الإقامة)', 6),
-- 8) Ikamet
(8, 1, 'Uluslararası Ofis''e başvur (e-Devlet gerekmez)', 'Apply to the International Office (no e-Devlet required)', 'قدّم طلبًا لمكتب الطلاب الدوليين (لا يتطلب e-Devlet)', 'Pasaport, Vesikalık fotoğraf', 'Passport, Passport photo', 'جواز السفر، صورة شخصية', 7),
(8, 2, 'Öğrenci İşleri''nden pasaportunla ıslak imzalı öğrenci belgeni al (e-Devlet gerekmez)', 'Get your signed student certificate from Student Affairs with your passport (no e-Devlet needed)', 'احصل على وثيقة الطالب الموقّعة من شؤون الطلاب بجواز سفرك (لا يتطلب e-Devlet)', 'Pasaport, Öğrenci numarası', 'Passport, Student number', 'جواز السفر، الرقم الجامعي', 1),
(8, 3, 'Belgelerle göç idaresi randevusuna git', 'Go to the migration office appointment with the documents', 'اذهب إلى موعد دائرة الهجرة مع الوثائق', 'Pasaport, Öğrenci belgesi, Sağlık sigortası', 'Passport, Student certificate, Health insurance', 'جواز السفر، وثيقة طالب، تأمين صحي', null),
-- 9) Yemekhane / Akilli kart (SKS)
(9, 1, 'Öğrenci kimlik kartını fakültenden teslim al', 'Pick up your student ID card from your faculty', 'استلم بطاقتك الطلابية من كليتك', 'Kimlik kartı / Pasaport', 'ID card / Passport', 'بطاقة الهوية / جواز السفر', 4),
(9, 2, 'SKS Daire Başkanlığı''nda yemekhane tanımlaması yaptır', 'Activate cafeteria access on your card at SKS', 'قم بتفعيل خدمة المطعم على بطاقتك لدى SKS', 'Öğrenci kimlik kartı', 'Student ID card', 'البطاقة الطلابية', 6),
(9, 3, 'Kartına bakiye yükle ve günlük yemek rezervasyonunu kontrol et', 'Load meal balance and check daily meal booking', 'اشحن رصيد البطاقة وتحقق من حجز الوجبة اليومية', 'Öğrenci kimlik kartı / Banka kartı', 'Student ID card / Bank card', 'البطاقة الطلابية / بطاقة بنكية', 6),
-- 10) Kayit dondurma
(10, 1, 'Mazeretini kanıtlayan belgeleri hazırla (sağlık raporu, gelir belgesi vb.)', 'Prepare documents proving your valid excuse (medical report, etc.)', 'جهّز الوثائق المثبتة للعذر (تقرير طبي أو غيره)', 'Mazeret belgesi, Kimlik / Pasaport', 'Excuse document, ID / Passport', 'وثيقة العذر، الهوية / الجواز', null),
(10, 2, 'Kayıt dondurma dilekçesini Fakülte Öğrenci İşleri''ne teslim et', 'Submit your leave-of-absence petition to your Faculty Student Office', 'سلّم عريضة تجميد القيد إلى شؤون الطلاب في كليتك', 'Kayıt dondurma dilekçesi, Mazeret belgesi', 'Leave petition, Supporting document', 'عريضة التجميد، وثيقة العذر', 4),
(10, 3, 'Fakülte Yönetim Kurulu kararını OBS üzerinden takip et', 'Track the Faculty Board approval decision on OBS', 'تابع قرار مجلس الكلية عبر نظام OBS', 'OBS şifresi', 'OBS login', 'حساب OBS', null),
-- 11) Mazeret sinavi / Saglik raporu
(11, 1, 'Tam teşekküllü hastane veya aile hekiminden resmi sağlık raporunu al', 'Obtain an official medical report from a hospital or clinic', 'احصل على تقرير طبي رسمي من المستشفى أو الطبيب', 'Kimlik / Pasaport', 'ID / Passport', 'الهوية / جواز السفر', null),
(11, 2, 'Rapor bitiminden itibaren iş günü süresi içinde dilekçe ile Fakülte Öğrenci İşleri''ne teslim et', 'Submit the report and petition to your Faculty Student Office within the deadline', 'سلّم التقرير والعريضة إلى شؤون الطلاب في كليتك ضمن المهلة المحددة', 'Sağlık raporu aslı, Mazeret sınavı dilekçesi', 'Original medical report, Make-up exam petition', 'أصل التقرير الطبي، عريضة اختبار العذر', 4),
(11, 3, 'Kabul edilen mazeret sınavı tarihlerini fakülte web sayfasından takip et', 'Check the approved make-up exam schedule on your faculty website', 'تابع مواعيد الاختبارات البديلة على موقع كليتك', 'Öğrenci numarası', 'Student number', 'الرقم الجامعي', null),
-- 12) Yatay gecis / CAP / Yan dal
(12, 1, 'Akademik takvimden başvuru tarihlerini ve kontenjanları kontrol et', 'Check application dates and quotas on the academic calendar', 'تحقق من مواعيد التقديم والمقاعد في التقويم الأكاديمي', 'Akademik takvim', 'Academic calendar', 'التقويم الأكاديمي', null),
(12, 2, 'Transkript, ders içerikleri ve disiplin belgeni hazırla', 'Prepare your transcript, course syllabus, and disciplinary record', 'جهّز كشف الدرجات ومحتوى المواد ووثيقة عدم العقوبة', 'Transkript, Ders içerikleri, Öğrenci belgesi', 'Transcript, Course descriptions, Student certificate', 'كشف الدرجات، توصيف المواد، وثيقة طالب', 4),
(12, 3, 'Başvurunu çevrim içi veya Öğrenci İşleri üzerinden tamamla', 'Complete your application online or via Student Affairs', 'أكمل طلبك عبر الإنترنت أو لدى مكتب شؤون الطلاب', 'Başvuru formu, Hazırlanan belgeler', 'Application form, Prepared documents', 'نموذج الطلب، الوثائق المطلوبة', 1),
-- 13) Kutuphane uyeligi
(13, 1, 'Öğrenci kimlik kartınla Merkez Kütüphane danışma bankosuna git', 'Visit the Central Library circulation desk with your student ID', 'توجّه إلى مكتب الاستقبال في المكتبة المركزية ببطاقتك الطلابية', 'Öğrenci kimlik kartı / Pasaport', 'Student ID card / Passport', 'البطاقة الطلابية / جواز السفر', 8),
(13, 2, 'Kütüphane hesabını aktif ettir ve ödünç kurallarını öğren', 'Activate your library account and learn borrowing rules', 'فعّل حساب المكتبة وتعرّف على شروط الاستعارة', 'Öğrenci numarası, E-posta', 'Student number, Email', 'الرقم الجامعي، البريد الإلكتروني', 8),
(13, 3, 'Kitapları ödünç al ve teslim tarihini kaçırmadan uzat/iade et', 'Borrow books and renew or return them before the due date', 'استعر الكتب وجدّدها أو أعدها قبل انتهاء المدة', 'Öğrenci kimlik kartı', 'Student ID card', 'البطاقة الطلابية', 8),
-- 14) Mezuniyet / Ilisik kesme
(14, 1, 'Merkez Kütüphane''den kitap/borç kaydın olmadığını onaylat', 'Confirm you have no overdue books or fines at the Central Library', 'تأكد من عدم وجود كتب أو غرامات في المكتبة المركزية', 'Öğrenci kimlik kartı', 'Student ID card', 'البطاقة الطلابية', 8),
(14, 2, 'Fakülte Öğrenci İşleri''ne ilişik kesme formunu ve öğrenci kartını teslim et', 'Submit the clearance form and student card to your Faculty Student Office', 'سلّم نموذج براءة الذمة وبطاقتك الطلابية لشؤون الطلاب في كليتك', 'İlişik kesme formu, Öğrenci kimlik kartı', 'Clearance form, Student ID card', 'نموذج براءة الذمة، البطاقة الطلابية', 4),
(14, 3, 'Geçici mezuniyet belgeni veya diplomanı Öğrenci İşleri''nden teslim al', 'Pick up your temporary graduation certificate or diploma from Student Affairs', 'استلم شهادة التخرج المؤقتة أو الدبلوم من مكتب شؤون الطلاب', 'Kimlik kartı / Pasaport', 'ID card / Passport', 'بطاقة الهوية / جواز السفر', 1),
-- 15) KYK & MOTAS ulasim karti
(15, 1, 'e-Devlet''ten veya Öğrenci İşleri''nden güncel öğrenci belgeni al', 'Get a current student certificate from e-Devlet or Student Affairs', 'احصل على وثيقة طالب حديثة من e-Devlet أو من شؤون الطلاب', 'Kimlik kartı veya Pasaport / İkamet izni', 'ID card or Passport / Residence permit', 'بطاقة الهوية أو جواز السفر / الإقامة', 1),
(15, 2, 'MOTAŞ öğrenci kartı için 1 vesikalık fotoğraf ve öğrenci belgesiyle başvuru noktasına git', 'Visit a MOTAŞ card center with 1 photo and student certificate for your transit card', 'توجّه إلى مركز MOTAŞ مع صورة شخصية ووثيقة طالب لاستخراج بطاقة المواصلات', 'Öğrenci belgesi, 1 vesikalık fotoğraf, Kimlik / Pasaport', 'Student certificate, 1 photo, ID / Passport', 'وثيقة طالب، صورة شخصية، الهوية / الجواز', null),
(15, 3, 'KYK yurt kaydı için gerekli ödeme ve belgeleri yurt müdürlüğüne teslim et', 'Submit required payment receipt and documents to the KYK dorm office', 'سلّم إيصال الدفع والوثائق المطلوبة لإدارة السكن الجامعي', 'Öğrenci belgesi, Sağlık raporu, Vesikalık fotoğraf', 'Student certificate, Health report, Photos', 'وثيقة طالب، تقرير طبي، صور شخصية', 3),
-- 16) Uluslararasi ogrenci ilk 7 gun
(16, 1, 'Uluslararası Öğrenci Ofisi''ne uğrayıp kaydını ve danışman bilgilerini doğrula', 'Visit the International Student Office to confirm registration and advisor details', 'راجع مكتب الطلاب الدوليين لتأكيد تسجيلك ومعلومات المرشد الأكاديمي', 'Pasaport, Kabul mektubu, Vesikalık fotoğraf', 'Passport, Acceptance letter, Passport photos', 'جواز السفر، خطاب القبول، صور شخصية', 7),
(16, 2, 'Öğrenci İşleri''nden pasaportunla ıslak imzalı öğrenci belgeni al (e-Devlet gerekmez)', 'Get a signed student certificate from Student Affairs with your passport (no e-Devlet needed)', 'احصل على وثيقة طالب موقّعة من شؤون الطلاب بجواز سفرك (لا يتطلب e-Devlet)', 'Pasaport, Öğrenci numarası', 'Passport, Student number', 'جواز السفر، الرقم الجامعي', 1),
(16, 3, 'Fakültenden öğrenci kimlik kartını al ve SKS''de yemekhane kartını aktif ettir', 'Pick up your student ID at your faculty and activate cafeteria access at SKS', 'استلم بطاقتك الطلابية من كليتك وفعّل خدمة المطعم لدى SKS', 'Pasaport, Öğrenci kimlik kartı', 'Passport, Student ID card', 'جواز السفر، البطاقة الطلابية', 6),
(16, 4, 'Kampüs Ziraat Bankası şubesinde hesap açma / harç işlemlerini kontrol et', 'Check bank account opening or tuition payment at the campus Ziraat Bank branch', 'تحقق من فتح حساب بنكي أو دفع الرسوم في فرع بنك زراعات بالحرم الجامعي', 'Pasaport, Öğrenci belgesi, Vergi numarası', 'Passport, Student certificate, Tax number', 'جواز السفر، وثيقة طالب، الرقم الضريبي', 3),
(16, 5, 'İkamet izni randevun için belgelerini tamamla ve Uluslararası Ofis''e kontrol ettir', 'Prepare your residence permit documents and have them reviewed at the International Office', 'أكمل وثائق تصريح الإقامة وراجعها لدى مكتب الطلاب الدوليين', 'Pasaport, Öğrenci belgesi, Sağlık sigortası, 4 fotoğraf', 'Passport, Student certificate, Health insurance, 4 photos', 'جواز السفر، وثيقة طالب، تأمين صحي، 4 صور', 7);
