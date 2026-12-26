-- =====================================================================
-- İnüRota v2 Güncelleme Betiği (Mevcut Supabase Veritabanı İçin)
-- Tek seferde güvenle çalıştırılabilir (tekrarlı kayıt hatası vermez):
-- 1) units.phone ve units.is_faculty sütunlarını ekler
-- 2) procedure_votes (Yararlı oldu mu?) tablosu + RLS kurallarını ekler
-- 3) 8 İnönü kampüs birimi + 14 fakülte + 16 işlem ve adımlarını günceller
-- =====================================================================

alter table public.units
  add column if not exists phone text,
  add column if not exists is_faculty boolean not null default false;

create table if not exists public.procedure_votes (
  procedure_id bigint not null references public.procedures (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  is_helpful boolean not null,
  updated_at timestamptz not null default now(),
  primary key (procedure_id, user_id)
);
alter table public.procedure_votes enable row level security;

grant usage on schema public to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.units, public.procedures, public.steps, public.reports, public.procedure_votes to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Oylamalar okunabilir" on public.procedure_votes;
create policy "Oylamalar okunabilir"
  on public.procedure_votes for select to authenticated using ( true );

drop policy if exists "Kendi oyunu verir" on public.procedure_votes;
create policy "Kendi oyunu verir"
  on public.procedure_votes for insert to authenticated
  with check ( (select auth.uid()) = user_id );

drop policy if exists "Kendi oyunu gunceller" on public.procedure_votes;
create policy "Kendi oyunu gunceller"
  on public.procedure_votes for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

drop policy if exists "Kendi oyunu siler" on public.procedure_votes;
create policy "Kendi oyunu siler"
  on public.procedure_votes for delete to authenticated
  using ( (select auth.uid()) = user_id );

-- Birimler (8 merkez birim + 14 İnönü Üniversitesi fakültesi)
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
(114, 'Tıp Fakültesi', 'Faculty of Medicine', 'كلية الطب', 'Tıp Fakültesi Dekanlık / TÖTM (Öğrenci İşleri)', 'Zemin kat', 38.33768, 38.43176, '08:00', '17:00', '0422 341 06 60', true)
on conflict (id) do update set
  name_tr = excluded.name_tr,
  name_en = excluded.name_en,
  name_ar = excluded.name_ar,
  building = excluded.building,
  floor = excluded.floor,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  opens_at = excluded.opens_at,
  closes_at = excluded.closes_at,
  phone = excluded.phone,
  is_faculty = excluded.is_faculty;

select setval(pg_get_serial_sequence('public.units', 'id'), (select max(id) from public.units));

-- 16 işlem (mevcut 1-8 güncellenir, 9-16 eklenir)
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
 '1 hafta', 'Ücretsiz (Okul işlemleri)', 'İnönü Uluslararası Öğrenci Ofisi', true)
on conflict (id) do update set
  title_tr = excluded.title_tr,
  title_en = excluded.title_en,
  title_ar = excluded.title_ar,
  description_tr = excluded.description_tr,
  description_en = excluded.description_en,
  description_ar = excluded.description_ar,
  category = excluded.category,
  keywords = excluded.keywords,
  estimated_time = excluded.estimated_time,
  fee = excluded.fee,
  source = excluded.source,
  is_popular = excluded.is_popular;

select setval(pg_get_serial_sequence('public.procedures', 'id'), (select max(id) from public.procedures));

-- 9..16 işlemlerinin adımlarını temizce yenile (tekrarlı çalışırsa çakışmasın)
delete from public.steps where procedure_id between 9 and 16;

insert into public.steps (procedure_id, step_order, title_tr, title_en, title_ar, documents_tr, documents_en, documents_ar, unit_id) values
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

-- 1..8 işlemlerinin güncellenmiş uluslararası/pasaport adımları
update public.steps set
  title_tr = 'e-Devlet''ten indir — e-Devlet''in yoksa OBS''den talep et veya doğrudan Öğrenci İşleri''ne başvur',
  title_en = 'Download from e-Devlet — or without e-Devlet, request via OBS or apply directly to Student Affairs',
  title_ar = 'حمّلها من e-Devlet — أو بدون e-Devlet اطلبها عبر OBS أو راجع شؤون الطلاب مباشرة',
  documents_tr = 'Kimlik kartı veya Pasaport / İkamet izni kartı',
  documents_en = 'ID card or Passport / Residence permit card',
  documents_ar = 'بطاقة الهوية أو جواز السفر / بطاقة الإقامة'
where procedure_id = 2 and step_order = 1;

update public.steps set
  title_tr = 'Islak imza gerekiyorsa ya da yabancı uyruklu öğrenciysen Fakülte Öğrenci İşleri''nden belgeni al/onaylat',
  title_en = 'Get or sign your certificate at your Faculty Student Office (no e-Devlet required)',
  title_ar = 'احصل على الوثيقة أو صدّقها من شؤون الطلاب في كليتك (لا يتطلب e-Devlet)',
  documents_tr = 'Pasaport / Kimlik kartı, Öğrenci numarası',
  documents_en = 'Passport / ID card, Student number',
  documents_ar = 'جواز السفر / بطاقة الهوية، الرقم الجامعي'
where procedure_id = 2 and step_order = 2;

update public.steps set
  title_tr = 'e-Devlet''ten al veya (e-Devlet yoksa / ıslak imzalı belge için) Fakülte Öğrenci İşleri''ne başvur',
  title_en = 'Get via e-Devlet or (without e-Devlet / for signed copy) apply at your Faculty Student Office',
  title_ar = 'احصل عليه عبر e-Devlet أو (بدون e-Devlet / لنسخة موقّعة) قدّم طلبًا لشؤون الطلاب في كليتك',
  documents_tr = 'Kimlik kartı / Pasaport (veya İkamet izni), Dilekçe',
  documents_en = 'ID card / Passport (or Residence permit), Petition',
  documents_ar = 'بطاقة الهوية / جواز السفر (أو الإقامة)، عريضة'
where procedure_id = 4 and step_order = 1;

update public.steps set
  documents_tr = 'Kimlik kartı / Pasaport (veya İkamet izni)',
  documents_en = 'ID card / Passport (or Residence permit)',
  documents_ar = 'بطاقة الهوية / جواز السفر (أو الإقامة)'
where (procedure_id = 1 and step_order in (1, 4))
   or (procedure_id = 4 and step_order = 2)
   or (procedure_id = 6 and step_order = 3)
   or (procedure_id = 7 and step_order = 2);
