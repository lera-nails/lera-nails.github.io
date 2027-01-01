(function () {
  const KEY = 'lera-lang';
  let lang = 'ru';
  try { lang = localStorage.getItem(KEY) || 'ru'; } catch (e) {}
  const orig = React.createElement;

  const D = {
    // Menü ve genel
    'Записи': 'Randevular', 'Клиенты': 'Müşteriler', 'Материалы': 'Ürünler', 'Финансы': 'Finans', 'Окошки': 'Boş saatler',
    'Прайс': 'Fiyat listesi', 'Уведомления': 'Bildirimler', 'Настройки': 'Ayarlar', 'Загрузка…': 'Yükleniyor…',
    'Закрыть': 'Kapat', 'Сохранить': 'Kaydet', 'Удалить': 'Sil', 'Изменить': 'Düzenle', 'Добавить': 'Ekle', 'Скрыть': 'Gizle',
    'Скопировать': 'Kopyala', 'Скопировано': 'Kopyalandı', 'Не удалось скопировать': 'Kopyalanamadı', 'Сохранено': 'Kaydedildi',
    'Поделиться': 'Paylaş', 'Назад': 'Geri', 'Вперёд': 'İleri', 'Название': 'Ad', 'Описание': 'Açıklama', 'Текст': 'Metin',
    'Введите название': 'Ad gir', 'Убрать': 'Kaldır', 'Убрать фото': 'Fotoğrafı kaldır', 'Фото': 'Fotoğraf', 'Фото не найдено': 'Fotoğraf bulunamadı',
    'Не удалось загрузить фото': 'Fotoğraf yüklenemedi', 'Ошибка сохранения: проверьте память телефона': 'Kaydedilemedi: telefon hafızasını kontrol et',
    'Не удалось открыть хранилище. Закройте приватный режим и попробуйте снова.': 'Veri alanı açılamadı. Gizli modu kapatıp tekrar dene.',
    // Karşılama
    'Пусть день будет лёгким 🌸': 'Günün kolay geçsin 🌸', 'Красота начинается с твоих рук 💕': 'Güzellik senin ellerinde başlıyor 💕',
    'Сегодня всё получится ✨': 'Bugün her şey yolunda gidecek ✨', 'Лера, ты создаёшь красоту 🌷': 'Lera, güzellik yaratıyorsun 🌷',
    'Хорошего дня и приятных клиентов 🌿': 'İyi günler, güzel müşteriler 🌿', 'Не забудь про чай и отдых ☕': 'Çay ve mola vermeyi unutma ☕',
    'Улыбнись — ты умница 💗': 'Gülümse, harikasın 💗', 'Твои работы радуют людей 🌺': 'İşlerin insanları mutlu ediyor 🌺',
    'Не забудь попить водички 💧': 'Su içmeyi unutma 💧', 'Кадир сейчас думает о тебе 💭': 'Kadir şu an seni düşünüyor 💭', 'Да, сегодня ты выглядишь потрясающе 😍': 'Evet, bugün harika görünüyorsun 😍', 'Кадир — счастливчик 😎': 'Kadir şanslı bir adam 😎', 'И тебе с Кадиром тоже повезло 😄': 'Sen de Kadir’le şanslısın 😄', 'Кадир уже соскучился 🥺': 'Kadir seni şimdiden özledi 🥺', 'Кто тут самая красивая? Ты! 👑': 'Buranın en güzeli kim? Sen! 👑', 'Дыши глубже, всё под контролем 🧘‍♀️': 'Derin nefes al, her şey kontrol altında 🧘‍♀️', 'Обнимашки от Кадира 🤗': 'Kadir’den kocaman sarılma 🤗', 'Что, уже пора сделать перерыв? 👀': 'Ne, mola zamanı geldi mi? 👀',
    // Takvim
    'Месяц': 'Ay', 'День': 'Gün', 'Неделя': 'Hafta', 'Сегодня': 'Bugün', 'Записей нет': 'Randevu yok', 'Ожидается': 'Beklenen',
    'Следующий клиент': 'Sıradaki müşteri', 'Портфолио': 'Portfolyo', 'Шаблоны': 'Şablonlar', 'День закрыт': 'Gün kapalı', 'Закрыть день': 'Günü kapat',
    '· свободно': '· boş', '· занято': '· dolu', 'День закрыт для записи': 'Bu gün randevuya kapalı', 'Новая запись': 'Yeni randevu',
    'Предыдущий месяц': 'Önceki ay', 'Следующий месяц': 'Sonraki ay', 'Предыдущий день': 'Önceki gün', 'Следующий день': 'Sonraki gün', 'до': '–',
    // Randevu
    'Запись': 'Randevu', 'Повторная запись': 'Tekrar randevu', 'Подтвердить': 'Onay gönder', 'Напомнить': 'Hatırlat', 'Напомнили': 'Hatırlatıldı',
    'Записать снова через 3 недели': '3 hafta sonraya tekrar yaz', 'Клиент': 'Müşteri', 'Имя клиента': 'Müşteri adı', 'Профиль': 'Profil',
    'Новый клиент — профиль создастся автоматически': 'Yeni müşteri: profili otomatik oluşur', '+84 … (с кодом страны)': '+84 … (ülke koduyla)',
    'недели': 'hafta', 'Дата': 'Tarih', 'Время': 'Saat', 'Цвета и гель-лаки': 'Renkler ve jel ojeler',
    'Марка и номер, например Luxio 045': 'Marka ve numara, ör. Luxio 045', 'В прошлый раз:': 'Geçen sefer:', 'Доп. услуга': 'Ek işlem',
    'Фото работы': 'İş fotoğrafı', 'Заменить': 'Değiştir', 'Добавить фото': 'Fotoğraf ekle', 'Итого ·': 'Toplam ·', 'часа': 'saat',
    'Отменена': 'İptal edildi', 'Вернуть': 'Geri al', 'Отменить': 'İptal et', 'Укажите имя клиента': 'Müşteri adını yaz',
    'Выберите дату и время': 'Tarih ve saat seç', 'Выберите услугу': 'İşlem seç', 'Запись сохранена': 'Randevu kaydedildi',
    'Запись восстановлена': 'Randevu geri alındı', 'Запись отменена': 'Randevu iptal edildi', 'Удалить запись навсегда?': 'Randevu kalıcı olarak silinsin mi?',
    'Сначала добавьте контакт в профиле': 'Önce profile iletişim bilgisi ekle', 'Текст скопирован — можно вставить в чат': 'Metin kopyalandı, sohbete yapıştırabilirsin',
    // Müşteriler
    'Поиск клиента': 'Müşteri ara', 'Новый клиент': 'Yeni müşteri', 'Пора напомнить ·': 'Hatırlatma zamanı ·', 'Пора напомнить': 'Hatırlatma zamanı',
    'Все клиенты': 'Tüm müşteriler', 'Никого не нашли': 'Kimse bulunamadı', 'Клиенты появятся после первой записи': 'Müşteriler ilk randevudan sonra görünür',
    'с последнего визита': 'önce geldi', 'Написать': 'Mesaj yaz', 'Позже': 'Sonra', 'Напомню через неделю': 'Bir hafta sonra hatırlatırım',
    'Заменить фото': 'Fotoğrafı değiştir', 'Фото клиента': 'Müşteri fotoğrafı', 'Записать': 'Randevu ver', 'Визитов': 'Ziyaret', 'Всего оплачено': 'Toplam ödeme',
    'Последние цвета': 'Son renkler', 'Имя': 'Ad', 'Канал связи': 'İletişim kanalı', 'День рождения': 'Doğum günü', 'Тип ногтей': 'Tırnak tipi',
    'Свой вариант': 'Kendin yaz', 'Предпочитаемые материалы': 'Tercih edilen ürünler', 'Добавьте товары в разделе «Материалы»': 'Önce «Ürünler» bölümüne ürün ekle',
    'Галерея': 'Galeri', 'История визитов': 'Ziyaret geçmişi', 'Удалить профиль': 'Profili sil', 'Укажите имя': 'Adını yaz', 'Профиль сохранён': 'Profil kaydedildi',
    'Удалить профиль? Записи и выручка сохранятся.': 'Profil silinsin mi? Randevular ve ciro korunur.',
    'тонкие': 'ince', 'сухие': 'kuru', 'влажные': 'nemli', 'ломкие': 'kırılgan', 'слоящиеся': 'soyulan', 'крепкие': 'sağlam', 'трапеция': 'trapez',
    'короткие': 'kısa', 'широкие': 'geniş', 'растут вверх': 'yukarı uzayan', 'растут вниз': 'aşağı uzayan',
    // Ürünler
    'Все': 'Tümü', '+ Категория': '+ Kategori', 'Гели': 'Jeller', 'Базы': 'Bazlar', 'Топы': 'Üst katlar', 'Расходники': 'Sarf malzemeleri',
    'Пора купить': 'Satın alma zamanı', 'Добавить товар': 'Ürün ekle', 'Изменить категорию': 'Kategoriyi düzenle', 'Создайте первую категорию': 'İlk kategoriyi oluştur',
    'Категория': 'Kategori', 'Новая категория': 'Yeni kategori', 'Например, Перчатки': 'Örneğin, Eldiven', 'Сначала уберите товары из категории': 'Önce kategorideki ürünleri kaldır',
    'Товар': 'Ürün', 'Новый товар': 'Yeni ürün', 'Удалить товар?': 'Ürün silinsin mi?', 'Напомнить через…': 'Şu kadar sonra hatırlat…',
    '3 дня': '3 gün', '1 неделя': '1 hafta', '2 недели': '2 hafta', '1 месяц': '1 ay', 'Добавить в календарь iPhone': 'iPhone takvimine ekle', 'Куплено': 'Alındı',
    // Finans
    'Выручка с чаевыми': 'Ciro (bahşiş dahil)', 'Без чаевых': 'Bahşiş hariç', 'Чаевые': 'Bahşiş', 'Записей': 'Randevu', 'Средний чек': 'Ortalama tutar',
    'Отменено:': 'İptal:', 'Прогноз на месяц': 'Aylık tahmin', 'Уже': 'Şimdiye dek', '· впереди': '· kalan', 'Последние 6 месяцев': 'Son 6 ay',
    // Story
    'До и после': 'Öncesi ve sonrası', 'Заполнить пустые дни по графику': 'Boş günleri programa göre doldur', 'Пустые дни заполнены по графику': 'Boş günler programa göre dolduruldu',
    'День занят': 'Gün dolu', 'Отметить занятым': 'Dolu işaretle', 'Начало': 'Başlangıç', 'Конец': 'Bitiş', 'Удалить окошко': 'Saati sil', 'Окошко': 'Boş saat',
    'По графику': 'Programa göre', 'Все окошки уже заняты записями': 'Tüm boş saatler randevuyla doldu', 'Добавьте свободные часы для этого дня': 'Bu gün için boş saat ekle',
    'Фото «до»': 'Önceki foto', 'Фото «после»': 'Sonraki foto', 'Дизайн': 'Tasarım', 'Лилии': 'Zambak', 'Нежность': 'Pastel', 'Минимал': 'Sade', 'Фисташка': 'Fıstık',
    'Своё фото': 'Kendi fotoğrafın', 'Предпросмотр сторис': 'Story önizleme', 'Создаём картинку…': 'Görsel hazırlanıyor…',
    'Сохранить / поделиться': 'Kaydet / paylaş', 'Не удалось создать картинку': 'Görsel oluşturulamadı',
    // Portfolyo ve şablonlar
    'Добавляйте фото работ в записи — они появятся здесь': 'Randevulara iş fotoğrafı ekle, burada görünür', 'Правило': 'Kural', 'Шаблон': 'Şablon', 'Новый шаблон': 'Yeni şablon',
    'Подтверждение записи': 'Randevu onayı', 'Напоминание за день': 'Bir gün önce hatırlatma', 'Пора обновить маникюр': 'Manikür yenileme zamanı',
    'С днём рождения': 'Doğum günü kutlaması', 'Адрес студии': 'Stüdyo adresi', 'Уход после маникюра': 'Manikür sonrası bakım',
    'Заполните название и текст': 'Ad ve metni doldur', 'Шаблон сохранён': 'Şablon kaydedildi',
    'Слова в скобках, например {имя}, {дата} и {время}, подставляются автоматически': 'Parantez içindeki {имя} (ad), {дата} (tarih), {время} (saat) otomatik dolar; değiştirme',
    // Fiyat listesi
    'Маникюр': 'Manikür', 'Педикюр': 'Pedikür', 'Добавить услугу': 'İşlem ekle', 'Скопировать правило': 'Kuralı kopyala', 'Скопировать весь прайс': 'Tüm listeyi kopyala',
    'Услуга': 'İşlem', 'Новая услуга': 'Yeni işlem', 'Удалить услугу из прайса?': 'İşlem listeden silinsin mi?',
    'Классический маникюр': 'Klasik manikür', 'Маникюр + гель лак (снятие)': 'Manikür + jel oje (çıkarma)', 'Наращивание ногтей': 'Tırnak uzatma',
    'Легкий дизайн / френч / втирка / кошачий глаз': 'Basit tasarım / french / krom toz / kedi gözü', 'Особый дизайн': 'Özel tasarım',
    'Педикюр комбо': 'Kombo pedikür', 'обработка пальцев, обработка стоп, гель лак': 'parmak bakımı, taban bakımı, jel oje',
    'Гигиенический педикюр': 'Hijyenik pedikür', 'Обработка пальцев + гель лак': 'Parmak bakımı + jel oje',
    // Ayarlar ve yedek
    'График записи': 'Randevu programı', 'Удалить время': 'Saati sil', 'Добавить время': 'Saat ekle', 'Цены': 'Fiyatlar', 'Цены в тысячах': 'Fiyatlar bin cinsinden',
    'Резервная копия (JSON)': 'Yedek (JSON)', 'Все данные хранятся только на этом телефоне. Сохраняйте копию в «Файлы» или iCloud.': 'Tüm veriler yalnızca bu telefonda. Yedeği Dosyalar\'a veya iCloud\'a kaydet.',
    'Создать копию': 'Yedek al', 'Восстановить': 'Geri yükle', 'Резервная копия создана': 'Yedek alındı', 'Не удалось создать копию': 'Yedek alınamadı',
    'Заменить все текущие данные данными из копии?': 'Mevcut tüm veriler yedektekilerle değiştirilsin mi?', 'Данные восстановлены': 'Veriler geri yüklendi', 'Данные добавлены': 'Veriler eklendi', 'Файл не подходит': 'Dosya uygun değil',
    // Bildirimler
    'Пора сделать резервную копию': 'Yedek alma zamanı', 'Записи на завтра': 'Yarınki randevular', 'Дни рождения': 'Doğum günleri', 'Сегодня 🎉': 'Bugün 🎉',
    'Поздравить': 'Kutla', 'Всё спокойно, новых уведомлений нет': 'Her şey yolunda, yeni bildirim yok'
  };

  const TRM = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const RWD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], TWD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  NOM.forEach((m, i) => { if (i !== 4) D[m.slice(0, 3)] = TRM[i].slice(0, 3); D[m] = TRM[i]; });
  GEN.forEach((m, i) => { D[m] = TRM[i]; });
  RWD.forEach((w, i) => { D[w] = TWD[i]; });

  const reGen = new RegExp('(\\d{1,2}) (' + GEN.join('|') + ')', 'g');
  const reNom = new RegExp('^(' + NOM.join('|') + ') (\\d{4})$');
  const reWd = new RegExp('^(' + RWD.join('|') + '), (?=\\d)');
  const RULES = [
    [/^Сегодня, (?=\d)/, 'Bugün, '], [/^Сегодня в (?=\d)/, 'Bugün '], [/^Сейчас, до (?=\d)/, 'Şu anda, bitiş '],
    [/ в (\d\d:\d\d)$/, ' $1'], [/^(\d+) (запись|записи|записей)$/, '$1 randevu'], [/^(\d+) (визит|визита|визитов)$/, '$1 ziyaret'],
    [/, через (\d+) (день|дня|дней)$/, ', $1 gün sonra'], [/^(\d+) (день|дня|дней)$/, '$1 gün'],
    [/^ · запись (?=\d)/, ' · randevu '], [/^В сторис: /, 'Story\'de: '],
    [/^Доп\. услуга, /, 'Ek işlem, '], [/^Чаевые, /, 'Bahşiş, '], [/^Цена, /, 'Fiyat, '], [/тыс\. ₫$/, 'bin ₫'],
    [/^Добавить клиентов: (\d+), записей: (\d+)\? Текущие данные останутся\.$/, 'Müşteri: $1, randevu: $2 eklensin mi? Mevcut veriler kalır.'],
    [/^Пересекается с записью: (.*), (\d\d:\d\d)\. Всё равно сохранить\?$/, 'Şu randevuyla çakışıyor: $1, $2. Yine de kaydedilsin mi?']
  ];
  const has = k => Object.prototype.hasOwnProperty.call(D, k);

  function tr(s) {
    if (lang !== 'tr' || typeof s !== 'string' || !/[а-яё]/i.test(s)) return s;
    const key = s.trim();
    if (has(key)) return s.replace(key, () => D[key]);
    const parts = key.split(', ');
    if (parts.length > 1 && parts.every(has)) return parts.map(p => D[p]).join(', ');
    if (s.length > 160 || s.includes('\n')) return s;
    let r = s.replace(reGen, (m, d, x) => d + ' ' + TRM[GEN.indexOf(x)])
      .replace(reNom, (m, x, y) => TRM[NOM.indexOf(x)] + ' ' + y)
      .replace(reWd, (m, x) => TWD[RWD.indexOf(x)] + ', ');
    RULES.forEach(x => { r = r.replace(x[0], x[1]); });
    return r;
  }

  function setLang(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    location.reload();
  }
  function langCard() {
    const btn = (v, t) => orig('button', {
      key: v, onClick: () => setLang(v),
      className: 'flex-1 rounded-2xl px-4 py-3 font-semibold border ' + (lang === v ? 'bg-pink-500 text-white border-pink-500' : 'bg-white/80 text-stone-600 border-pink-100')
    }, t);
    return orig('div', { key: 'lang', className: 'glass rounded-3xl p-4 space-y-3' },
      orig('div', { className: 'font-head font-bold text-pink-500' }, 'Язык / Dil'),
      orig('div', { className: 'flex gap-2' }, btn('ru', 'Русский'), btn('tr', 'Türkçe')));
  }

  const PROPS = ['placeholder', 'aria-label', 'alt', 'title', 'label'];
  React.createElement = function (type, props) {
    let kids = Array.prototype.slice.call(arguments, 2), p = props;
    const settings = typeof type === 'function' && props && props.title === 'Настройки';
    if (lang === 'tr') {
      if (props) PROPS.forEach(k => {
        if (typeof props[k] === 'string') { const v = tr(props[k]); if (v !== props[k]) p = Object.assign({}, p, { [k]: v }); }
      });
      kids = kids.map(tr);
    }
    if (settings) kids.push(langCard());
    return orig.apply(React, [type, p].concat(kids));
  };

  if (lang === 'tr') {
    document.documentElement.lang = 'tr';
    const ask = window.confirm.bind(window);
    window.confirm = s => ask(tr(s));
  }
})();
/* SON tr.js */ 
