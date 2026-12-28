'use strict';

// Napolyon: İmparatorluk Yolu — Standalone hybrid strategy & historical decision game.
// Uses its own localStorage key. LifeQuest's backups carry it along (napoleon-save.js).
const SIM_KEY = 'napoleon.sim.v1';
const IMG_VER = '33';

const SIM_RANKS = [
  { id: 'tegmen', name: 'Teğmen', fr: 'Sous-Lieutenant' },
  { id: 'ustegmen', name: 'Üsteğmen', fr: 'Lieutenant' },
  { id: 'yuzbasi', name: 'Yüzbaşı', fr: 'Capitaine' },
  { id: 'binbasi', name: 'Binbaşı', fr: 'Chef de Bataillon' },
  { id: 'yarbay', name: 'Yarbay', fr: 'Lieutenant-Colonel' },
  { id: 'albay', name: 'Albay', fr: 'Colonel' },
  { id: 'tuggeneral', name: 'Tuğgeneral', fr: 'Général de Brigade' },
  { id: 'tumgeneral', name: 'Tümgeneral', fr: 'Général de Division' },
  { id: 'korgeneral', name: 'Korgeneral', fr: 'Général de Corps' },
  { id: 'orgeneral', name: 'Orgeneral', fr: 'Général en Chef' },
  { id: 'maresal', name: 'Mareşal', fr: 'Maréchal d’Empire' },
  { id: 'baskonsul', name: 'Başkonsül', fr: 'Premier Consul' },
  { id: 'imparator', name: 'İmparator', fr: 'Empereur des Français' }
];
const portraitSrc = idx => 'napoleon/' + SIM_RANKS[Math.max(0, Math.min(SIM_RANKS.length - 1, idx))].id + '.webp?v=' + IMG_VER;

const PILLARS = [
  { key: 'army', label: 'Ordu', color: '#c46148' },
  { key: 'treasury', label: 'Hazine', color: '#d3991c' },
  { key: 'people', label: 'Halk', color: '#34946a' },
  { key: 'prestige', label: 'İtibar', color: '#8663a8' }
];

const ENDINGS = {
  prague: { title:'Prag Barışı', desc:'Avusturya koalisyona katılmadı. Orta Avrupa’daki hâkimiyetinden vazgeçtin ve Fransa’nın sınırlarını anlaşmayla güvenceye aldın.' },
  elba: { title:'Elba Prensi', desc:'İmparatorluk geride kaldı. Küçük adanda yeni yollar açtırdın, limanı büyüttün ve Avrupa’ya dönmek için gelen teklifleri geri çevirdin.' },
  supreme: { title: 'Avrupa’nın Hâkimi', desc: 'Waterloo’da koalisyon dağıldı. Üç renkli sancak Londra’dan Viyana’ya kadar dalgalanıyor; tarihin akışını yeniden yazdın!' },
  peace: { title: 'Altın Barış', desc: 'Sürekli savaş yerine akıllı diplomasi ve refahı seçtin. Fransa güçlü, hazine dolu ve halkın senin yanında.' },
  exile: { title: 'St. Helena Sürgünü', desc: 'Büyük Waterloo yenilgisi imparatorluğun sonunu getirdi. Uzak bir adada hatıraların ve efsanenle baş başa kaldın.' },
  winter: { title: 'Rusya Kışında Çöküş', desc: 'Soğuk ve ikmalsizlik Büyük Ordu’yu tüketti. Paris’e dönsen de Avrupa artık eski gücünden korkmuyor.' },
  revolt: { title: 'Halk İsyanı', desc: 'Ağır vergiler ve bitmeyen seferberlikler halkın sabrını taşırdı. Sokaklar barikatlarla doldu ve tahttan indirildin.' },
  collapse: { title: 'İflas ve Darbe', desc: 'Ordunun, hazinenin veya itibarının çöküşü rakiplerine fırsat verdi. Senato ve mareşallerin seni terk etti.' }
};

// 10 chapters progressing from 1785 Brienne (Teğmen) to 1815 Waterloo (İmparator).
// Each step in a chapter is either a 'decision' or a 'battle', with optional 'camp' afterwards.
const CHAPTERS = [
  {
    id: 'brienne', name: 'Brienne', year: 1785, title: '1785 · Topçu Okulu', rankMin: 0, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1785,
        title: 'Brienne’de İlk Dersler',
        text: 'Genç ve Korsikalı bir öğrenci olarak akademide alay konusu oluyorsun. Üstelik Devrim’in ayak sesleri yaklaşıyor. Enerjini nereye yönlendireceksin?',
        choices: [
          {
            label: 'Topçuluk ve balistik çalış',
            desc: 'Geceleri harita ve topçu hesaplarına gömül.',
            fx: { army: 8, prestige: 6, people: -3 },
            units: { art: 1 },
            rankTo: 1,
            result: 'Matematik ve topçuluk bilgin hocalarının dikkatini çekti. Bir topçu birliğine üsteğmen olarak atandın.'
          },
          {
            label: 'Siyasi çevrelerle dostluk kur',
            desc: 'Subay kulüplerinde ve Paris’te destek ara.',
            fx: { prestige: 10, treasury: 8, army: -4 },
            rankTo: 1,
            result: 'Siyasi sezgilerin erken gelişti; kulislerde adını bilenlerin sayısı hızla arttı.'
          },
          {
            label: 'Askerlerle birlikte talim yap',
            desc: 'Sıradan erlerle aynı disiplini paylaş.',
            fx: { people: 10, army: 6, treasury: -5 },
            units: { inf: 2 },
            rankTo: 1,
            result: 'Erler sana şimdiden güveniyor. “Küçük onbaşı” lakabının temelleri atıldı.'
          }
        ]
      },
      {
        type: 'decision',
        year: 1792,
        title: 'Devrim Rüzgârları',
        text: 'Paris çalkalanıyor, aristokrat subaylar ülkeyi terk ediyor. Yüzbaşı rütbesine giden yolda nasıl bir tavır alacaksın?',
        choices: [
          {
            label: 'Cumhuriyet’e açıkça destek ver',
            desc: 'Yeni düzenin sadık askeri ol.',
            fx: { people: 10, prestige: 8, treasury: -6 },
            units: { inf: 1 },
            rankTo: 2,
            result: 'Yüzbaşı apoletini taktın! Yeni yönetim liyakatli subaylara kapılarını ardına kadar açtı.'
          },
          {
            label: 'Sessizce kendi birliğini güçlendir',
            desc: 'Siyasetten uzak dur, talim yap.',
            fx: { army: 10, treasury: 5, prestige: -4 },
            units: { art: 1 },
            rankTo: 2,
            result: 'Siyasi fırtınalardan zarar görmedin; birliğin ülkenin en disiplinli topçuları arasına girdi.'
          }
        ]
      }
    ]
  },
  {
    id: 'toulon', name: 'Toulon', year: 1793, title: '1793 · Toulon Kuşatması', rankMin: 3, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1793,
        title: 'Toulon Önlerinde Fırsat',
        text: 'İngiliz donanması Toulon limanını tutuyor. Eski komutanlar kararsız. Sen limanı gören Mulgrave Tepesi’ni işaret ediyorsun.',
        choices: [
          {
            label: 'Planında ısrar et ve topçuları topla',
            desc: 'Sorumluluğu tek başına üstlen.',
            fx: { prestige: 12, treasury: -8, army: 4 },
            units: { art: 1 },
            rankTo: 4,
            result: 'Komiserler cesaretine hayran kaldı! Binbaşı ve hemen ardından Yarbay yetkisiyle bataryaların başına geçtin.'
          },
          {
            label: 'Gece keşfi yap ve sabırlı hazırlan',
            desc: 'Kaybı azaltmak için önce zayıf noktayı bul.',
            fx: { army: 8, people: 6, prestige: 2 },
            units: { inf: 1 },
            rankTo: 3,
            result: 'Siper hatlarını eksiksiz çıkardın; askerlerin senin önderliğinde kendini güvende hissediyor.'
          }
        ]
      },
      {
        type: 'battle',
        year: 1793,
        title: 'Toulon Kuşatması Muharebesi',
        enemyName: 'İngiliz–Kraliyetçi Garnizon',
        terrain: 'Kıyı Tepeleri · Kale Savunması',
        enemyPower: 58,
        enemyDesc: 'Piyade: 5 · Süvari: 1 · Topçu: 2',
        winRank: 6,
        loseRank: 5,
        text: 'Şafaktan önce Mulgrave Tepesi’ne saldırıp limanı top ateşine tutmanın zamanı geldi. Hangi taktikle saldıracaksın?',
        tactics: [
          { id: 'art_hill', label: 'Tepe Topçu Yoğunlaşması', desc: 'Tüm bataryaları tek noktaya topla, surları yar. (Topçu ile çok güçlü)', bonus: u => u.art * 4.5 + 8, loot: { treasury: 14, prestige: 18, army: 4 } },
          { id: 'night_inf', label: 'Gece Piyade Baskını', desc: 'Süngü hücumuyla tabyayı sessizce ele geçir. (Piyade ile güçlü)', bonus: u => u.inf * 2.2 + 5, loot: { treasury: 10, people: 12, prestige: 12 } },
          { id: 'cav_cut', label: 'Takviye Hattını Kes', desc: 'Süvariyle dış destek yollarını kapat.', bonus: u => u.cav * 3.8 + 2, loot: { treasury: 18, prestige: 10 } }
        ]
      }
    ]
  },
  {
    id: 'italya', name: 'İtalya', year: 1796, title: '1796 · İtalya Seferi', rankMin: 6, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1796,
        title: 'Aç ve Çıplak Bir Ordu',
        text: 'İtalya Ordusu’nun başına genç bir Tuğgeneral–Tümgeneral olarak geçtin. Askerlerin çizmeleri yırtık, maaşlar gecikmiş.',
        choices: [
          {
            label: '“İtalya’nın zengin ovaları sizi bekliyor!”',
            desc: 'Ateşli bir konuşmayla hızlı taarruz başlat.',
            fx: { army: 12, prestige: 12, people: -4 },
            units: { cav: 1 },
            rankTo: 7,
            result: 'Ordu adeta yeniden doğdu! Hızın Avusturya generallerini şaşkına çevirdi.'
          },
          {
            label: 'Yerel tüccarlardan ikmal satın al',
            desc: 'Düzenli ordu kur, yağmayı yasakla.',
            fx: { people: 12, army: 8, treasury: -12 },
            units: { inf: 2 },
            rankTo: 7,
            result: 'Çiftçiler orduya erzak taşıdı; disiplinli bir birlikle Po Ovası’na indin.'
          }
        ]
      },
      {
        type: 'battle',
        year: 1796,
        title: 'Arcole Köprüsü Muharebesi',
        enemyName: 'Avusturya İmparatorluk Ordusu',
        terrain: 'Bataklık ve Dar Köprü',
        enemyPower: 74,
        enemyDesc: 'Piyade: 8 · Süvari: 3 · Topçu: 3',
        winRank: 8,
        loseRank: 7,
        text: 'Sancak elinde köprünün başında duruyorsun. Avusturya ateşi yoğun ama kanatlar açık.',
        tactics: [
          { id: 'bridge_charge', label: 'Merkezden Sancak Hücumu', desc: 'Yüksek moral ve piyadeyle köprüyü yar. (Piyade + İtibar etkili)', bonus: (u, s) => u.inf * 2.2 + s.prestige * 0.14 + 4, loot: { prestige: 20, people: 10, treasury: 16 } },
          { id: 'flank_cav', label: 'Güney Kanat Çevirmesi', desc: 'Süvariyi dolaştırıp düşmanı arkadan vur. (Süvari ile çok güçlü)', bonus: u => u.cav * 4.8 + 6, loot: { treasury: 20, prestige: 16, army: 5 } },
          { id: 'counter_art', label: 'Karşı Batarya Ateşi', desc: 'Köprü ağzındaki topları sustur.', bonus: u => u.art * 4.2 + 5, loot: { treasury: 14, prestige: 14, army: 6 } }
        ]
      }
    ]
  },
  {
    id: 'misir', name: 'Mısır', year: 1798, title: '1798 · Mısır Seferi', rankMin: 9, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1798,
        title: 'Piramitlerin Gölgesinde',
        text: 'İngiltere’nin Hindistan yolunu kesmek için İskenderiye’ye çıktın. Çöl sıcağı askeri bunaltıyor, yanında 160 bilim insanı var.',
        choices: [
          {
            label: 'Kısa ve sert çöl yürüyüşü',
            desc: 'Memlükleri hazırlıksız yakala.',
            fx: { prestige: 12, army: -8, treasury: 8 },
            units: { cav: 1 },
            rankTo: 9,
            result: 'Askerler susuzluktan bitkin düştü ama Kahire’ye beklenenden bir hafta erken vardın.'
          },
          {
            label: 'Bilginlerle yerel düzen ve ikmal kur',
            desc: 'Mısır halkının güvenini kazan.',
            fx: { people: 12, prestige: 10, treasury: -10 },
            units: { art: 1 },
            rankTo: 9,
            result: 'Yerel liderlerle kurulan diyalog ikmali rahatlattı; Rosetta Taşı bile kayıt altına alındı.'
          }
        ]
      },
      {
        type: 'battle',
        year: 1798,
        title: 'Piramitler Muharebesi',
        enemyName: 'Memlük Süvari Ordusu',
        terrain: 'Açık Çöl Düzlüğü',
        enemyPower: 90,
        enemyDesc: 'Piyade: 6 · Süvari: 7 · Topçu: 2',
        winRank: 10,
        loseRank: 9,
        text: '“Askerler! Bu piramitlerin tepesinden kırk yüzyıl size bakıyor.” Parlak zırhlı Memlük süvarileri hızla üzerinize geliyor!',
        tactics: [
          { id: 'squares', label: 'Tümen Kare Düzeni', desc: 'Süvari hücumunu kırıp ortadan top ateşi aç! (Tarihsel ustalık)', bonus: u => u.inf * 2.5 + u.art * 3.8 + 10, loot: { prestige: 22, treasury: 22, army: 6 } },
          { id: 'cav_duel', label: 'Karşı Süvari Hücumu', desc: 'Çölde açık süvari çarpışmasına gir. (Riskli)', bonus: u => u.cav * 3.5 - 4, loot: { treasury: 24, prestige: 16 } },
          { id: 'art_line', label: 'Tekerlek Üstünde Batarya', desc: 'Topları kum tepesine dizip hatları parçala.', bonus: u => u.art * 4.5 + 4, loot: { treasury: 18, people: 8, prestige: 16 } }
        ]
      }
    ]
  },
  {
    id: 'paris', name: 'Paris', year: 1799, title: '1799 · Başkonsüllük', rankMin: 11, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1799,
        title: '18 Brumaire',
        text: 'Fransa’ya döndün. Halk kaostan bıktı, Direktuvar çöküyor. İktidarı nasıl ele alacaksın?',
        choices: [
          {
            label: 'Başkonsüllüğü ilan et ve anayasa yaz',
            desc: 'Düzen, güvenlik ve güçlü yürütme.',
            fx: { prestige: 16, people: 8, treasury: 10 },
            rankTo: 11,
            result: 'Kızıl kadife Başkonsül ceketini giydin! Artık Fransa’nın dizginleri elinde.'
          },
          {
            label: 'Askeri gövde gösterisiyle meclisi dağıt',
            desc: 'Sert ama kesin kontrol sağla.',
            fx: { army: 12, prestige: 10, people: -10 },
            units: { inf: 2, cav: 1 },
            rankTo: 11,
            result: 'Muhalefet sustu; ordu tamamen emrinde ama halk biraz tedirgin.'
          }
        ]
      },
      {
        type: 'decision',
        year: 1802,
        title: 'Code Napoléon ve Reformlar',
        text: 'Ülkeyi yeniden inşa etme şansın var. Hangi reforma öncelik vereceksin?',
        choices: [
          {
            label: 'Medeni Kanun & Fransa Bankası',
            desc: 'Hukuk ve ekonomide kalıcı reform.',
            fx: { treasury: 18, people: 14, prestige: 10 },
            rankTo: 11,
            result: 'Vergi sistemi düzene girdi, hazine doldu. Avrupa’nın en modern devleti doğuyor.'
          },
          {
            label: 'Büyük Ordu’yu modernize et',
            desc: 'Kolordu sistemi ve yeni toplar kur.',
            fx: { army: 16, prestige: 8, treasury: -14 },
            units: { inf: 2, art: 2 },
            rankTo: 11,
            result: 'Kolordu (Corps) sistemiyle ordun Avrupa’nın en hızlı ve ölümcül gücü hâline geldi.'
          }
        ]
      }
    ]
  },
  {
    id: 'tac', name: 'Notre-Dame', year: 1804, title: '1804 · İmparatorluk', rankMin: 12, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1804,
        title: 'Notre-Dame’da Taç Giyme',
        text: 'Tören günü geldi. Papa VII. Pius önünde altın defne tacı parlıyor. Tacı nasıl giyeceksin?',
        choices: [
          {
            label: 'Tacını kendi elinle başına tak',
            desc: '“İktidarım yalnızca kendi gücümden gelir.”',
            fx: { prestige: 22, army: 8, people: -4 },
            units: { cav: 1 },
            rankTo: 12,
            result: 'İmparator I. Napolyon! Kakım kürklü kızıl pelerinin altında tarihe geçtin.'
          },
          {
            label: 'Papa’nın elinden alıp halkı selamla',
            desc: 'Geleneklerle barışıp meşruiyeti büyüt.',
            fx: { people: 16, prestige: 12, treasury: 6 },
            rankTo: 12,
            result: 'Kilise ve muhafazakâr çevreler yatıştı; ülkede güçlü bir birlik havası esti.'
          }
        ]
      }
    ]
  },
  {
    id: 'austerlitz', name: 'Austerlitz', year: 1805, title: '1805 · Austerlitz Güneşi', rankMin: 12, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1805,
        title: 'Üç İmparator’un Öncesi',
        text: 'Rus ve Avusturya orduları Pratzen Yaylası’nda birleşti. Sağ kanadını bilerek zayıf gösterirsen düşman tuzağa düşebilir.',
        choices: [
          {
            label: 'Tuzak kur: sağ kanadı zayıf bırak',
            desc: 'Tarihin en cesur savaş hilesi.',
            fx: { prestige: 14, army: 6, people: 4 },
            units: { art: 1 },
            rankTo: 12,
            result: 'Düşman yemi yuttu! Merkezlerini boşaltıp sağ kanadına doğru inmeye başladılar.'
          },
          {
            label: 'Ordunun tüm gücünü merkezde topla',
            desc: 'Daha güvenli ama sürprizsiz plan.',
            fx: { army: 10, treasury: -6 },
            units: { inf: 2 },
            rankTo: 12,
            result: 'Hatların sağlam ama düşman cepheyi dikkatli savunuyor.'
          }
        ]
      },
      {
        type: 'battle',
        year: 1805,
        title: 'Austerlitz Muharebesi',
        enemyName: 'Rus–Avusturya Birleşik Ordusu',
        terrain: 'Sisli Vadi ve Pratzen Yaylası',
        enemyPower: 108,
        enemyDesc: 'Piyade: 11 · Süvari: 5 · Topçu: 5',
        winRank: 12,
        loseRank: 12,
        text: 'Sabah sisi kalkıyor, “Austerlitz Güneşi” doğdu! Pratzen Yaylası’nı ele geçirmek için kararını ver.',
        tactics: [
          { id: 'pratzen', label: 'Pratzen Yaylası’na Yarma Hücumu', desc: 'Merkezi ikiye böl ve topçularla ovayı ez! (Efsanevi taktik)', bonus: u => u.inf * 2 + u.art * 4.2 + 12, loot: { prestige: 26, treasury: 24, army: 6 } },
          { id: 'ice_art', label: 'Donmuş Göllere Topçu Ateşi', desc: 'Geri çekilen düşmanı ateş altına al. (Topçu ile yıkıcı)', bonus: u => u.art * 5.2 + 6, loot: { treasury: 20, prestige: 22 } },
          { id: 'guard_cav', label: 'İmparatorluk Muhafızları Hücumu', desc: 'Süvariyle düşman karargâhına dal.', bonus: u => u.cav * 4.8 + 5, loot: { prestige: 24, people: 10, treasury: 16 } }
        ]
      }
    ]
  },
  {
    id: 'rusya', name: 'Rusya', year: 1812, title: '1812 · Rusya Seferi', rankMin: 12, camp: true,
    steps: [
      {
        type: 'decision',
        year: 1812,
        title: 'Rusya Seferi İkilemi',
        text: 'Çar I. Aleksandr ticaret yasağını deldi. Moskova’ya kadar yürüyecek misin, yoksa kışı bekleyip diplomasi mi yapacaksın?',
        choices: [
          {
            label: 'Sınırda dur ve müzakere et', skipBattle:true,
            desc: 'Borodino’yu atla ve askerlerini Leipzig’e sakla.',
            fx: { people: 14, army: 6, treasury: 10, prestige: -8 },
            rankTo: 12,
            result: 'Askerlerin soğukta donmaktan kurtuldu; Almanya’ya doğru ilerliyorsun.'
          },
          {
            label: 'Moskova’ya yürü',
            desc: 'Ek zafer fırsatı. Yenilgiden sonra Ordu 30 veya altına düşerse kışta sefer biter.',
            fx: { prestige: 18, army: -22, treasury: -12, people: -8 },
            units: { inf: -2, cav: -1 },
            rankTo: 12,
            result: 'Uzayan ikmal hattı Büyük Ordu’yu yıprattı. Kutuzov’un kuvvetlerini Borodino’da yakaladın.'
          }
        ]
      },
      {
        type: 'battle', year: 1812, title: 'Borodino Muharebesi',
        enemyName: 'Kutuzov’un Batı Ordusu', terrain: 'Orman ve Büyük Tabya',
        enemyPower: 126, enemyDesc: 'Piyade 14 · Süvari 5 · Topçu 8',
        winRank: 12, loseRank: 12,
        text: 'Moskova yolunu Büyük Tabya kapatıyor. Solunda sık bir orman, sağında dar bir geçit var. Yedeklerini nerede kullanacaksın?',
        tactics: [
          { id:'redoubt', label:'Büyük Tabya’yı kuşat', desc:'Topçularla yolu açıp piyadeyi ilerlet.', bonus:u=>u.art*4+u.inf*2+6, loot:{ prestige:18, treasury:14, army:6 } },
          { id:'crossing', label:'Koloça’yı geç', desc:'Süvariyle geçidi tut ve ikmal yolunu güvenceye al.', bonus:u=>u.cav*6+u.inf*1.5+4, loot:{ army:14, people:8, treasury:8 } }
        ]
      }
    ]
  },
  {
    id: 'leipzig', name: 'Leipzig', year: 1813, title: '1813 · Almanya Seferi', rankMin: 12, camp: true,
    steps: [
      {
        type: 'decision', year: 1813, title: 'Prag’da Son Görüşme',
        text: 'Metternich arabuluculuk teklif ediyor. Bir anlaşma için hem Paris’in desteğine hem de dolu bir hazineye ihtiyacın var. Masadan kalkarsan Leipzig seni bekliyor.',
        choices: [
          {
            label: 'Avusturya’nın şartlarını kabul et', desc:'Ren’in doğusundan çekil ve savaşı burada bitir.',
            requires:{people:65,prestige:75,treasury:35}, ending:'prague',
            fx:{treasury:-20, people:14, army:8, prestige:-15},
            result:'Prag’da mühürler basıldı. Askerler Ren’i batıya doğru geçiyor.'
          },
          {
            label:'Nehir geçişlerini tahkim et', desc:'Köprülere mühendis ve topçu gönder.',
            fx:{treasury:-12,army:8}, units:{art:1,inf:1},
            result:'Elster üzerindeki geçişler koruma altında. Topçular mevzilerine yerleşti.'
          },
          {
            label:'Saksonya’da gönüllü topla', desc:'Halkın desteğini yeni süvari birliklerine dönüştür.',
            fx:{people:-10,treasury:8,prestige:4}, units:{cav:2},
            result:'Süvarilerin çevre yollarda keşfe çıktı. Koalisyon üç yönden yaklaşıyor.'
          }
        ]
      },
      {
        type:'battle', year:1813, title:'Leipzig Muharebesi',
        enemyName:'Altıncı Koalisyon', terrain:'Elster Nehri ve köprüler',
        enemyPower:139, enemyDesc:'Piyade 18 · Süvari 8 · Topçu 7',
        winRank:12, loseRank:12,
        text:'Sağ kanadındaki köprü, ordunun tek geri çekilme yolu. Köyü savunurken bağlantını açık tutmalısın.',
        tactics:[
          { id:'village', label:'Köyü savun', desc:'Piyadeyi binalara yerleştir, köprüyü top ateşiyle koru.', bonus:u=>u.inf*2.5+u.art*4+4, loot:{army:12,prestige:12,treasury:15} },
          { id:'plain', label:'Ovaya çık', desc:'Süvariyle kuşatma tamamlanmadan çemberi yar.', bonus:u=>u.cav*6+u.art*2+9, loot:{army:8,treasury:20,people:10} }
        ]
      }
    ]
  },
  {
    id: 'waterloo', name: 'Waterloo', year:1814, title: '1814–1815 · Son Sefer', rankMin:12, camp:false,
    steps: [
      {
        type:'decision', year:1814, title:'Fontainebleau’da Bir Gece',
        text:'Koalisyon Paris kapılarına dayandı. Mareşaller son bir karar bekliyor. Elba’da küçük bir prenslik mi, yoksa taht için bir şans daha mı?',
        choices:[
          { label:'Tahttan çekil ve Elba’da kal', desc:'Burada seferi bitir. Askerler evlerine dönecek.', ending:'elba', fx:{people:16,prestige:-12}, result:'İmzanı attın. Muhafızların avluda son kez seni selamlıyor.' },
          { label:'Elba’dan dön ve orduyu topla', desc:'1815’te yeniden sahaya çık. Son durak Waterloo.', fx:{army:10,treasury:-8}, units:{inf:2}, result:'Yüz Gün başladı. Alaylar birer birer sancağının altında toplanıyor.' },
          { label:'Savaş öncesi destek ara', desc:'Halkın desteğini ve hazineyi güçlendir, cephede daha az askerle yetin.', fx:{treasury:12,people:10,army:-8}, result:'Paris dönüşünü destekliyor. Wellington’a bir elçi yollama fırsatın doğdu.' }
        ]
      },
      {
        type: 'battle',
        year: 1815,
        title: 'Waterloo · Son Hesaplaşma',
        enemyName: 'Wellington & Blücher Koalisyonu',
        terrain: 'Çamurlu Tarlalar · Tepe Hattı',
        enemyPower: 124,
        enemyDesc: 'Piyade: 14 · Süvari: 6 · Topçu: 6',
        winRank: 12,
        loseRank: 12,
        finalBattle: true,
        text: 'Yağmur dindi. Wellington tepe hattında bekliyor, Blücher’in Prusya ordusu doğudan yaklaşıyor. Avrupa’nın kaderi tek bir karara bağlı!',
        tactics: [
          { id: 'grand_battery', label: 'Büyük Batarya + Muhafız Hücumu', desc: 'Önce 80 topla hattı yumuşat, sonra merkezden yar! (Topçu + Piyade)', bonus: u => u.art * 5 + u.inf * 2.2 + 12, loot: { prestige: 30, treasury: 25, people: 12 } },
          { id: 'blucher_first', label: 'Blücher’i Süvariyle Durdur', desc: 'Prusyalıları oyalayıp Wellington’ı teke tek yen. (Süvari ağırlıklı)', bonus: u => u.cav * 5.2 + u.inf * 1.5 + 8, loot: { prestige: 28, army: 10, treasury: 20 } },
          { id: 'peace_offer', label: 'Ateşkes ve Onurlu Barış Teklifi', desc: 'Yüksek Hazine, Halk ve İtibar varsa savaşı diplomasiyle bitir!', diplomatic: true, bonus: (u, s) => (s.people + s.treasury + s.prestige) / 5, loot: { people: 18, treasury: 18 } }
        ]
      }
    ]
  }
];

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));
const unitPower = u => u.inf * 3 + u.cav * 4.5 + u.art * 6;

// Later enemies bring more strength, so the campaign keeps pace with a growing army.
const PRESSURE = { toulon:6, italya:8, misir:9, austerlitz:10, rusya:11, leipzig:11, waterloo:12 };
const HARD_BONUS = 1.25;

// LifeQuest is only read here. Meeting today's goal there earns extra supplies in this game.
function questDay(date = new Date()) {
  const d = new Date(date);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  return [d.getFullYear(),d.getMonth() + 1,d.getDate()].map(n => String(n).padStart(2,'0')).join('-');
}
function questState() {
  try { return JSON.parse(localStorage.getItem('lifequest.v1')) || {}; } catch { return {}; }
}
const questKept = () => questState().kept || {};
const disciplined = () => questKept()[questDay()] === true;

// Every day with a met goal counts for good, so a missed day never takes a card away.
function openCards() {
  const meta = store.meta, before = meta.discipline || 0;
  const days = Math.max(before,Object.values(questKept()).filter(v => v === true).length);
  if (days > before) {
    const fresh = Field.open(days).slice(Field.open(before).length);
    meta.discipline = days;
    saveStore(false);
    if (fresh.length) showToast('Yeni emir kartı açıldı: ' + fresh.map(id => Field.cards[id].name).join(', '));
  }
  return Field.open(days);
}
const START_CARDS = 3;
const openingDeck = (seed, size = START_CARDS) => Field.shuffled(Field.open(0),Field.random(seed + ':deste')).slice(0,size);

const DEFAULT_META = () => ({
  drills: {},
  days: {},
  bestScore: 0,
  europeBest: 0,
  europeHard: 0,
  bestRankIdx: 0,
  unlockedRanks: [0],
  rights: [],
  endings: [],
  runs: 0,
  sound: true
});

const newSeed = () => Math.random().toString(36).slice(2,10);

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(SIM_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      // V1 combined Russia and Waterloo in chapter 8. Never replay an
      // encounter or charge a second decision on an existing save.
      const r = raw.run;
      if (r && !r.revision) {
        if (r.chapterIdx === 7 && r.stepIdx === 1) r.chapterIdx = 9;
        if (r.chapterIdx === 7 && r.phase === 'result' && r.pendingResult?.title?.startsWith('Sınırda')) {
          r.pendingResult.skipBattle = true;
        }
        r.revision = 2;
      }
      if (r && r.revision === 2) {
        Object.assign(r,{ hard:false, seed:newSeed(), staff:[], tired:null, lead:null, revision:3 });
      }
      if (r && r.revision === 3) Object.assign(r,{ deck:openingDeck(r.seed,START_CARDS + r.wins), offer:null, revision:4 });
      if (r && !CHAPTERS[r.chapterIdx]?.steps[r.stepIdx]) raw.run = null;
      const cleaned = typeof NapoleonSave !== 'undefined' ? NapoleonSave.clean(raw) : null;
      if (cleaned) {
        return {
          ...cleaned,
          meta: { ...DEFAULT_META(), ...cleaned.meta }
        };
      }
      return {
        at: raw.at,
        drill: raw.drill || null,
        daily: raw.daily || null,
        europe: raw.europe && NapoleonSave.validEurope(raw.europe) ? raw.europe : null,
        march: raw.march || null,
        meta: { ...DEFAULT_META(), ...(raw.meta || {}) },
        run: raw.run || null
      };
    }
  } catch {}
  return { meta: DEFAULT_META(), run: null };
}

// played is false for housekeeping, so merely opening the game never makes this device's
// campaign the one played last.
function saveStore(played = true) {
  // Always newer than the save it replaces, even if another device's clock runs ahead.
  if (played) store.at = Math.max(Date.now(),(store.at || 0) + 1);
  try { localStorage.setItem(SIM_KEY, JSON.stringify(store)); }
  catch { showToast('Sefer kaydedilemedi. Tarayıcının depolama alanını kontrol et.'); }
}

let store = loadStore();
let toastTimer;

// Minimal synthesized audio (cannon boom & trumpet fanfare, zero external files)
let audioCtx = null;
function playSfx(kind) {
  if (!store.meta.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    if (kind === 'cannon') {
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.45), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.2);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(220, t);
      filt.frequency.exponentialRampToValueAtTime(55, t + 0.4);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      src.connect(filt).connect(gain).connect(ctx.destination);
      src.start(t);
    } else if (kind === 'fanfare') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.09);
        gain.gain.setValueAtTime(0.001, t + i * 0.09);
        gain.gain.linearRampToValueAtTime(0.14, t + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.38);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t + i * 0.09);
        osc.stop(t + i * 0.09 + 0.4);
      });
    } else if (kind === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.06);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  } catch {}
}

const $ = id => document.getElementById(id);

function showToast(msg) {
  const el = $('simToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function newRunState() {
  const seed = newSeed();
  return {
    revision: 4,
    hard: Boolean(store.meta.hard),
    seed,
    deck: openingDeck(seed),
    offer: null,
    staff: [],
    tired: null,
    lead: null,
    chapterIdx: 0,
    stepIdx: 0,
    phase: 'step', // 'step' | 'field' | 'cards' | 'event' | 'camp' | 'result' | 'ending'
    rankIdx: 0,
    year: 1785,
    wins: 0,
    score: 0,
    pillars: { army: 55, treasury: 55, people: 55, prestige: 45 },
    units: { inf: 4, cav: 1, art: 1 },
    deltas: {},
    campMoves: 2,
    pendingResult: null,
    endingId: null,
    log: [{ year: 1785, text: 'Brienne Topçu Okulu’ndan Teğmen olarak mezun oldun.' }]
  };
}

function unlockRank(idx) {
  if (!store.meta.unlockedRanks.includes(idx)) {
    store.meta.unlockedRanks.push(idx);
    store.meta.unlockedRanks.sort((a, b) => a - b);
  }
  if (idx > store.meta.bestRankIdx) store.meta.bestRankIdx = idx;
}

function applyEffects(fx = {}, unitDelta = {}) {
  const r = store.run;
  r.deltas = {};
  for (const p of PILLARS) {
    if (fx[p.key]) {
      const prev = r.pillars[p.key];
      r.pillars[p.key] = clamp(prev + fx[p.key]);
      r.deltas[p.key] = r.pillars[p.key] - prev;
    }
  }
  for (const [uk, dv] of Object.entries(unitDelta)) {
    if (dv) r.units[uk] = Math.max(0, (r.units[uk] || 0) + dv);
  }
}

function computeScore(r) {
  const pSum = r.pillars.army + r.pillars.treasury + r.pillars.people + r.pillars.prestige;
  const uPts = Math.round(unitPower(r.units) * 2.5);
  return Math.max(0, Math.round(pSum * 3 + uPts + r.wins * 120 + r.rankIdx * 75 + (r.commandPoints || 0)));
}

function checkCollapse() {
  const r = store.run;
  if (r.pillars.army <= 0) return CHAPTERS[r.chapterIdx].id === 'rusya' ? 'winter' : 'collapse';
  if (r.pillars.people <= 0) return 'revolt';
  if (r.pillars.treasury <= 0 || r.pillars.prestige <= 0) return 'collapse';
  return null;
}

function finishGame(endingId, note) {
  const r = store.run;
  r.endingId = endingId;
  r.phase = 'ending';
  const triumph = ['supreme','peace','prague'].includes(endingId);
  r.score = Math.round((computeScore(r) + (endingId === 'supreme' ? 500 : triumph ? 350 : 0)) * (r.hard ? HARD_BONUS : 1));
  r.record = r.score > store.meta.bestScore;
  r.fresh = !store.meta.endings.includes(endingId);
  store.meta.bestWins = Math.max(store.meta.bestWins || 0,r.wins);
  if (r.hard && triumph) store.meta.hardWins = (store.meta.hardWins || 0) + 1;
  if (note) r.log.unshift({ year: r.year, text: note });
  if (!store.meta.endings.includes(endingId)) store.meta.endings.push(endingId);
  if (r.score > store.meta.bestScore) store.meta.bestScore = r.score;
  store.meta.runs = (store.meta.runs || 0) + 1;
  playSfx(triumph ? 'fanfare' : 'cannon');
  saveStore();
  render();
}

function makeEffTag(label, cls = '') {
  const span = document.createElement('span');
  span.className = 'effTag' + (cls ? ' ' + cls : '');
  span.textContent = label;
  return span;
}

function renderEffectTags(fx = {}, units = {}) {
  const tags = [];
  for (const p of PILLARS) {
    if (!fx[p.key]) continue;
    tags.push(makeEffTag((fx[p.key] > 0 ? '+' : '−') + Math.abs(fx[p.key]) + ' ' + p.label, fx[p.key] > 0 ? 'pos' : 'neg'));
  }
  const uNames = { inf: 'Piyade', cav: 'Süvari', art: 'Topçu' };
  for (const [k, v] of Object.entries(units)) {
    if (!v) continue;
    tags.push(makeEffTag((v > 0 ? '+' : '−') + Math.abs(v) + ' ' + uNames[k], v > 0 ? 'warn' : 'neg'));
  }
  return tags;
}

function calcWinChance(battle, tactic) {
  const r = store.run;
  if (tactic.diplomatic) {
    const dip = (r.pillars.people + r.pillars.treasury + r.pillars.prestige) / 3;
    return clamp(dip >= 68 ? 88 : dip >= 55 ? 62 : 28, 12, 95);
  }
  const myPow = unitPower(r.units) + tactic.bonus(r.units, r.pillars) + (r.pillars.army * 0.28) + (r.pillars.prestige * 0.14);
  const ratio = myPow / Math.max(10, battle.enemyPower);
  // Leaving it to chance is quick, never safer than a good plan.
  return clamp(Math.round(8 + ratio * 38) - (r.hard ? 10 : 0), 10, 85);
}

function renderIntro() {
  $('introScreen').hidden = false;
  $('gameScreen').hidden = true;
  $('restartTopBtn').hidden = true;
  $('continueBtn').hidden = !store.run;
  $('startBtn').className = store.run && store.run.phase !== 'ending' ? 'btnSecondary' : 'btnPrimary';
  $('continueBtn').textContent = store.run?.phase === 'ending' ? 'Sonucu Gör' : 'Sefere Devam Et';
  $('bestScore').textContent = String(store.meta.bestScore || 0);
  $('endingsCount').textContent = store.meta.endings.length + ' / ' + Object.keys(ENDINGS).length;
  $('bestRankName').textContent = SIM_RANKS[store.meta.bestRankIdx]?.name || 'Teğmen';
  $('endingProgress').textContent = store.meta.endings.length + ' / ' + Object.keys(ENDINGS).length;
  $('endingList').replaceChildren(...Object.entries(ENDINGS).map(([id, info]) => {
    const ok = store.meta.endings.includes(id);
    const row = document.createElement('div');
    row.className = 'endingItem ' + (ok ? 'unlocked' : 'locked');
    const name = document.createElement('span');
    name.textContent = ok ? info.title : '???';
    const sm = document.createElement('small');
    sm.textContent = ok ? 'Açıldı ✓' : ENDING_HINTS[id];
    row.append(name, sm);
    return row;
  }));
  const earned = HONOURS.filter(h => h.value(store.meta) >= h.goal).length;
  $('honourProgress').textContent = earned + ' / ' + HONOURS.length;
  $('honourList').replaceChildren(...HONOURS.map(h => {
    const now = Math.min(h.goal,h.value(store.meta)), row = document.createElement('div');
    row.className = 'endingItem ' + (now >= h.goal ? 'unlocked' : 'locked');
    const name = document.createElement('span'), text = document.createElement('em'), sm = document.createElement('small');
    name.textContent = h.name;
    text.textContent = h.text;
    name.append(text);
    sm.textContent = now >= h.goal ? '✓' : now + ' / ' + h.goal;
    row.append(name,sm);
    return row;
  }));
  for (const [id,hard] of [['levelNormal',false],['levelHard',true]]) {
    $(id).setAttribute('aria-pressed',Boolean(store.meta.hard) === hard);
    $(id).onclick = () => { store.meta.hard = hard; saveStore(); renderIntro(); };
  }
  $('levelNote').textContent = store.meta.hard ? 'Yıldızlı cephede düşman +1 güç alır. Sefer skorun ×1,25.' : 'Yeni seferler için. Düşman dizilişi ve olaylar her seferde değişir.';
  const shelf = openCards(), days = store.meta.discipline || 0, ids = Object.keys(Field.cards), next = ids.find(id => !shelf.includes(id));
  $('cardProgress').textContent = shelf.length + ' / ' + ids.length;
  $('cardNote').textContent = 'LifeQuest’te hedefini tuttuğun her gün yeni kartlara yaklaştırır. ' + (days ? days + ' disiplinli günün var. ' : 'Henüz disiplinli günün yok. ') +
    (next ? 'Sıradaki kart ' + Field.cards[next].name + ', ' + Field.cards[next].days + '. günde açılır. ' : 'Bütün kartlar açık. ') + 'Kaçırdığın gün kart kaybettirmez.';
  $('cardShelf').replaceChildren(...ids.map(id => cardFace(id,shelf.includes(id) ? '' : Field.cards[id].days + '. disiplinli günde açılır')));
  const rank = Table.rankHere(), own = Rights.open(rank), at = i => Rights.list[i];
  $('rightProgress').textContent = (own.length + Number(Rights.slots(rank) > 1)) + ' / ' + (Rights.list.length - 1);
  $('rightNote').textContent = 'LifeQuest rütben ' + at(rank).rank + '. ' + (!rank ? 'Üsteğmen olunca Sefer, Uzun Yürüyüş ve Avrupa Harekâtı’nda muharebeye bir yetkiyle girersin.' :
    'Sefer, Uzun Yürüyüş ve Avrupa Harekâtı’nda her muharebeye ' + (Rights.slots(rank) > 1 ? 'iki' : 'bir') + ' yetki götürürsün. Rütben düşerse o rütbenin yetkisi kapanır, geri alınca açılır.');
  $('rightShelf').replaceChildren(...Rights.list.slice(1).map((r,i) => cardFace(r.game,i < rank ? '' : r.rank + ' olunca açılır')));
  const campaign = store.europe;
  $('europeBtn').querySelector('i').textContent = campaign && !campaign.outcome ? campaign.turn + '. hamle ›' : 'Haritayı aç';
  const march = store.march && store.march.phase !== 'over' ? store.march : null, record = store.meta.marchBest || 0;
  $('marchBtn').querySelector('small').textContent = march ? (march.stage + 1) + '. muharebe seni bekliyor' : 'Yenilene kadar ilerle';
  $('marchBtn').querySelector('i').textContent = record ? 'Rekor ' + record : '';
  const today = store.meta.days[questDay()], watch = Daily.watch();
  $('dailyBtn').querySelector('small').textContent = today ? (today.score >= 7 ? 'Kazandın' : 'Kaybettin') + ' · ' + today.score + '/12' :
    store.daily?.date === questDay() ? 'Devam ediyor' : 'Bugün bir hakkın var';
  $('dailyBtn').querySelector('i').textContent = watch ? watch + ' gün' : '';
}

function renderMap(r) {
  const svg = $('campaignMap');
  const ns = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => {
    const n = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  };
  const nodes = CHAPTERS.map((ch, i) => ({
    x: 52 + i * (696 / (CHAPTERS.length - 1)),
    y: i % 2 === 0 ? 38 : 48,
    label: ch.name,
    state: i < r.chapterIdx || r.phase === 'ending' && r.endingId === 'supreme' ? 'done' : i === r.chapterIdx ? 'now' : 'todo'
  }));
  const kids = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i], b = nodes[i + 1];
    kids.push(el('line', {
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      class: 'mapEdge ' + (i < r.chapterIdx ? 'done' : 'todo'),
      'stroke-width': i < r.chapterIdx ? 4 : 3,
      'stroke-dasharray': i < r.chapterIdx ? 'none' : '6 5'
    }));
  }
  for (const n of nodes) {
    if (n.state === 'now') {
      kids.push(el('circle', { cx: n.x, cy: n.y, r: 14, class: 'mapPulse', 'stroke-width': 1.5 }));
    }
    kids.push(el('circle', {
      cx: n.x, cy: n.y, r: n.state === 'now' ? 9 : 7,
      class: 'mapNode ' + n.state,
      'stroke-width': 2
    }));
    const t = el('text', { x: n.x, y: 78, class: 'mapLabel ' + n.state, stroke: 'none' });
    t.textContent = n.label;
    kids.push(t);
  }
  svg.replaceChildren(...kids);
  let rail = $('chapterRail');
  if (!rail) {
    rail = document.createElement('div');
    rail.id = 'chapterRail';
    rail.setAttribute('aria-hidden','true');
    svg.after(rail);
  }
  rail.replaceChildren(...nodes.map(n=>{
    const dot = document.createElement('i');
    dot.className = n.state;
    return dot;
  }));
  const ch = CHAPTERS[Math.min(r.chapterIdx, CHAPTERS.length - 1)];
  $('chapterHeading').textContent = ch.title;
  $('progressText').textContent = r.phase === 'ending' ? 'Sefer Tamamlandı' : (r.hard ? 'Mareşal · ' : '') + 'Bölüm ' + (r.chapterIdx + 1) + ' / ' + CHAPTERS.length;
}

function renderSidebar(r) {
  const rank = SIM_RANKS[r.rankIdx];
  $('simPortrait').src = portraitSrc(r.rankIdx);
  $('simPortrait').alt = 'Napoleon · ' + rank.name;
  $('rankImgWrap').classList.toggle('emperor', r.rankIdx === SIM_RANKS.length - 1);
  $('simRankFr').textContent = rank.fr;
  $('simRankName').textContent = rank.name;
  $('simRankStep').textContent = 'Rütbe ' + (r.rankIdx + 1) + ' / ' + SIM_RANKS.length;
  $('simYear').textContent = String(r.year);
  $('simWins').textContent = String(r.wins);
  $('simScore').textContent = String(r.phase === 'ending' ? r.score : computeScore(r));

  $('pillars').replaceChildren(...PILLARS.map(p => {
    const val = r.pillars[p.key];
    const d = r.deltas?.[p.key] || 0;
    const box = document.createElement('div');
    box.className = 'pillar' + (val <= 20 ? ' low' : '');
    box.style.setProperty('--pc', p.color);
    const head = document.createElement('div');
    head.className = 'pillarHead';
    const lbl = document.createElement('span');
    lbl.textContent = p.label;
    const right = document.createElement('b');
    right.textContent = val;
    if (d) {
      const dm = document.createElement('span');
      dm.className = 'pillarDelta ' + (d > 0 ? 'up' : 'down');
      dm.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
      right.append(dm);
    }
    head.append(lbl, right);
    const track = document.createElement('div');
    track.className = 'pillarTrack';
    const fill = document.createElement('div');
    fill.className = 'pillarFill';
    fill.style.width = val + '%';
    track.append(fill);
    box.append(head, track);
    return box;
  }));

  $('uInf').textContent = String(r.units.inf);
  $('uCav').textContent = String(r.units.cav);
  $('uArt').textContent = String(r.units.art);
  $('armyPower').textContent = 'Güç: ' + Math.round(unitPower(r.units));

  $('logCount').textContent = r.log.length + ' kayıt';
  $('logList').replaceChildren(...r.log.map(item => {
    const row = document.createElement('div');
    row.className = 'logItem';
    const yr = document.createElement('small');
    yr.textContent = String(item.year);
    const txt = document.createElement('span');
    txt.textContent = item.text;
    row.append(yr, txt);
    return row;
  }));
}

function advanceAfterResult() {
  const r = store.run;
  const skip = r.pendingResult?.skipBattle, won = r.pendingResult?.battleOutcome === 'win';
  r.pendingResult = null;
  r.deltas = {};
  if (won) {
    r.offer = cardOffer(r.deck,r.seed + ':' + r.chapterIdx);
    if (r.offer.length) {
      r.phase = 'cards';
      saveStore();
      render();
      return;
    }
  }
  proceed(skip);
}

const cardOffer = (deck, seed, size = 3) => Field.shuffled(openCards().filter(id => !deck.includes(id)),Field.random(seed + ':kart')).slice(0,size);
const cardChoice = id => ({ label:Field.cards[id].name, desc:Field.cards[id].text, card:id, kind:Field.cards[id].kind });

function chooseCard(choice) {
  const r = store.run;
  if (r.phase !== 'cards') return;
  playSfx('click');
  applyEffects(choice.fx);
  if (choice.card) r.deck.push(choice.card);
  r.offer = null;
  r.log.unshift({ year:r.year, text:choice.card ? choice.label + ' emri desteye girdi.' : 'Ganimet satıldı, hazine doldu.' });
  proceed(false);
}

function proceed(skip) {
  const r = store.run;
  const ch = CHAPTERS[r.chapterIdx];
  if (!skip && r.stepIdx + 1 < ch.steps.length) {
    r.stepIdx++;
    r.phase = 'step';
  } else if (ch.camp && r.chapterIdx < CHAPTERS.length - 1) {
    if (ch.id === 'rusya') r.marched = !skip;
    // A skipped battle is rest enough.
    if (skip) r.tired = null;
    r.phase = 'event';
    const event = currentEvent(r);
    if (event) r.year = event.year;
    else openCamp(r);
  } else if (r.chapterIdx + 1 < CHAPTERS.length) {
    r.chapterIdx++;
    r.stepIdx = 0;
    r.phase = 'step';
    r.year = CHAPTERS[r.chapterIdx].year;
  } else {
    finishGame('supreme', 'İmparatorluk zaferle taçlandı.');
    return;
  }
  saveStore();
  render();
}

function openCamp(r, echo = '') {
  r.campMoves = 2;
  r.campBonus = false;
  r.echo = echo;
  r.phase = 'camp';
}

// The slot after each chapter: an officer joins, or a courier arrives.
function currentEvent(r) {
  const id = CHAPTERS[r.chapterIdx].id, offer = STAFF_OFFERS[id]?.filter(o => !r.staff.includes(o));
  if (offer?.length === 2) return {
    badge:'Kurmay', year:r.year, title:'Kurmayına Kim Katılsın?',
    text:'İki subay da seni takip etmek istiyor, ama karargâhta tek yer var. Muharebeden önce birini komutaya seçersin. Yönettiği muharebeden sonra bir muharebe dinlenir.',
    choices:offer.map(o => ({ label:Field.officers[o].name + ' · ' + Field.officers[o].title, desc:Field.officers[o].text, officer:o,
      result:Field.officers[o].name + ' karargâhına yerleşti.' }))
  };
  const event = courierFor(r,id);
  return event && { ...event, badge:'Kurye' };
}

function chooseEvent(choice) {
  const r = store.run;
  if (r.phase !== 'event') return;
  playSfx('click');
  applyEffects(choice.fx,choice.units);
  if (choice.officer) r.staff.push(choice.officer);
  r.log.unshift({ year:r.year, text:choice.label + ' — ' + choice.result });
  const collapsed = checkCollapse();
  if (collapsed) return finishGame(collapsed,choice.result);
  openCamp(r,choice.result);
  saveStore();
  render();
}

function available(choice, r) {
  return Object.entries(choice.requires || {}).every(([key, minimum]) => r.pillars[key] >= minimum);
}

function chooseDecision(choice) {
  const r = store.run;
  if (r.phase !== 'step' || !available(choice,r)) return;
  playSfx('click');
  const prevRank = r.rankIdx;
  applyEffects(choice.fx, choice.units);
  if (typeof choice.rankTo === 'number' && choice.rankTo > r.rankIdx) {
    r.rankIdx = choice.rankTo;
    unlockRank(r.rankIdx);
  }
  r.log.unshift({ year: r.year, text: choice.label + ' — ' + choice.result });
  const collapsed = checkCollapse();
  if (collapsed) {
    finishGame(collapsed, choice.result);
    return;
  }
  if (choice.ending) return finishGame(choice.ending);
  r.pendingResult = {
    skipBattle:choice.skipBattle,
    type: 'Karar Sonucu',
    title: choice.label,
    text: choice.result,
    fx: choice.fx,
    units: choice.units,
    promoted: r.rankIdx > prevRank ? r.rankIdx : null
  };
  if (r.rankIdx > prevRank) playSfx('fanfare');
  r.phase = 'result';
  saveStore();
  render();
}

function runBattle(battle, tactic, points = null) {
  const r = store.run;
  const manual = points !== null;
  if (r.phase !== (manual ? 'field' : 'step')) return;
  delete r.field;
  playSfx('cannon');
  const chance = manual ? null : calcWinChance(battle, tactic);
  const won = manual ? points >= 7 : Math.random() * 100 < chance;
  const report = manual ? points + '/12 saha puanı · +' + points * 10 + ' sefer puanı' : '%' + chance + ' başarı ihtimali';
  if (manual) r.commandPoints = (r.commandPoints || 0) + points * 10;
  const prevRank = r.rankIdx;

  // Diplomatic peace ending branch at Waterloo
  if (battle.finalBattle && tactic.diplomatic && won) {
    applyEffects(tactic.loot, {});
    finishGame('peace', 'Waterloo öncesi onurlu bir barış imzalandı.');
    return;
  }

  let fx = {}, units = {}, text = '';
  // An officer who led this battle rests through the next one.
  const leader = manual ? tactic.officer || null : null;
  r.tired = leader;
  r.lead = null;
  if (won) {
    r.wins++;
    store.meta.battlesWon = (store.meta.battlesWon || 0) + 1;
    if (leader) store.meta.officersWon = [...new Set([...(store.meta.officersWon || []),leader])];
    fx = { ...tactic.loot };
    const lossInf = Math.max(0, Math.min(r.units.inf - 1, Math.round(battle.enemyPower * 0.02)));
    units = lossInf ? { inf: -lossInf } : {};
    if (battle.winRank > r.rankIdx) {
      r.rankIdx = battle.winRank;
      unlockRank(r.rankIdx);
    }
    text = report + '. Düşman hattı dağıldı ve ikmal yolları açıldı.';
  } else {
    fx = { army: -14, prestige: -12, people: -8, treasury: -6 };
    units = { inf: r.units.inf > 1 ? -1 : 0 };
    if (battle.loseRank > r.rankIdx) {
      r.rankIdx = battle.loseRank;
      unlockRank(r.rankIdx);
    }
    text = report + '. Hatlarını koruyamadın ve geri çekilmek zorunda kaldın.';
  }

  applyEffects(fx, units);
  r.log.unshift({ year: battle.year, text: battle.title + ': ' + (won ? 'Zafer!' : 'Yenilgi.') + ' (' + tactic.label + ') · ' + report });

  if (battle.finalBattle) {
    if (won) {
      finishGame('supreme', 'Waterloo’da tarihi zafer kazanıldı!');
    } else {
      finishGame('exile', 'Waterloo’da yenilgiyle sürgüne gönderildin.');
    }
    return;
  }

  const collapsed = checkCollapse();
  if (!won && CHAPTERS[r.chapterIdx].id==='rusya' && r.pillars.army <= 30) {
    return finishGame('winter','Borodino’dan çekilirken kış bastırdı.');
  }
  if (collapsed) {
    finishGame(collapsed, text);
    return;
  }
  r.pendingResult = {
    type: won ? 'Muharebe Zaferi!' : 'Muharebe Yenilgisi',
    battleOutcome: won ? 'win' : 'lose',
    title: battle.title,
    text,
    fx,
    units,
    promoted: r.rankIdx > prevRank ? r.rankIdx : null
  };
  if (won) playSfx('fanfare');
  r.phase = 'result';
  saveStore();
  render();
}

function deckList(deck) {
  const box = document.createElement('details'), label = document.createElement('summary'), list = document.createElement('div');
  box.className = 'deckList';
  label.textContent = 'Desten · ' + deck.length + ' emir kartı';
  list.className = 'cardShelf';
  list.append(...deck.map(id => cardFace(id)));
  box.append(label,list);
  return box;
}
function cardFace(id, note = '') {
  const card = Field.cards[id] || id, face = document.createElement('div'), name = document.createElement('b'), text = document.createElement('span');
  face.className = 'cardFace ' + (card.kind || '') + (note ? ' shut' : '');
  name.textContent = card.name;
  text.textContent = card.text;
  face.append(name,text);
  if (note) {
    const sm = document.createElement('small');
    sm.textContent = note;
    face.append(sm);
  }
  return face;
}

// Recruiting pays off at fixed sizes, so say how far the next step is.
function growth(r, type) {
  const step = type === 'inf' ? 7 : 3, have = r.units[type];
  const next = have < step ? step : have < step * 2 ? step * 2 : 0;
  return next ? 'Sahada +1 güç için ' + next + ' gerekli, sende ' + have + ' var' : 'Saha gücü en üst düzeyde';
}

function renderStage(r) {
  const card = $('stageCard');
  if (card.getBoundingClientRect().top < 50) card.scrollIntoView({block:'start'});
  card.classList.remove('battleFlash');

  if (r.phase === 'ending') {
    const info = ENDINGS[r.endingId] || ENDINGS.exile;
    const wrap = document.createElement('div');
    wrap.className = 'endingCard';
    const imgBox = document.createElement('div');
    imgBox.className = 'endingPortrait';
    const img = document.createElement('img');
    img.src = portraitSrc(r.rankIdx);
    img.alt = SIM_RANKS[r.rankIdx].name;
    imgBox.append(img);

    const badge = document.createElement('span');
    badge.className = 'stageType result';
    badge.textContent = 'Sefer Sonu';
    const h = document.createElement('h2');
    h.className = 'stageTitle';
    h.textContent = info.title;
    const p = document.createElement('p');
    p.className = 'stageText';
    p.textContent = info.desc;
    const sc = document.createElement('div');
    sc.className = 'scoreBig';
    sc.textContent = r.score + ' Puan';
    if (r.record || r.fresh) {
      const news = document.createElement('small');
      news.textContent = [r.record && 'Yeni rekor', r.fresh && 'Yeni son açıldı'].filter(Boolean).join(' · ');
      sc.append(news);
    }

    const sum = document.createElement('div');
    sum.className = 'endingSummary';
    const mk = (l, v) => {
      const b = document.createElement('div');
      b.className = 'miniStat';
      const s = document.createElement('small'); s.textContent = l;
      const val = document.createElement('b'); val.textContent = v;
      b.append(s, val);
      return b;
    };
    sum.append(
      mk('Son Rütbe', SIM_RANKS[r.rankIdx].name),
      mk('Zafer', String(r.wins)),
      mk('Ordu Gücü', String(Math.round(unitPower(r.units)))),
      mk('Açılan Son', store.meta.endings.length + ' / ' + Object.keys(ENDINGS).length)
    );

    const actions = document.createElement('div');
    actions.className = 'introActions';
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'btnPrimary';
    again.textContent = 'Yeni Sefer Başlat';
    again.onclick = startNewRun;
    const home = document.createElement('a');
    home.href = 'quest.html';
    home.className = 'btnSecondary';
    home.textContent = 'LifeQuest’e Dön';
    actions.append(again, home);

    wrap.append(imgBox, badge, h, p, sc, sum, actions);
    card.replaceChildren(wrap);
    return;
  }

  if (r.phase === 'result' && r.pendingResult) {
    const res = r.pendingResult;
    const head = document.createElement('div');
    head.className = 'stageBadgeRow';
    const badge = document.createElement('span');
    badge.className = 'stageType ' + (res.battleOutcome === 'lose' ? 'battle' : 'result');
    badge.textContent = res.type;
    const yr = document.createElement('span');
    yr.className = 'stageYear';
    yr.textContent = String(r.year);
    head.append(badge, yr);

    const title = document.createElement('h2');
    title.className = 'stageTitle';
    title.textContent = res.title;
    const text = document.createElement('p');
    text.className = 'stageText';
    text.textContent = res.text;

    const kids = [head, title, text];
    if (res.promoted !== null) {
      const promo = document.createElement('div');
      promo.className = 'promoBanner';
      const pimg = document.createElement('img');
      pimg.src = portraitSrc(res.promoted);
      pimg.alt = SIM_RANKS[res.promoted].name;
      const ptxt = document.createElement('div');
      const pb = document.createElement('b');
      pb.textContent = 'Terfi! Artık ' + SIM_RANKS[res.promoted].name;
      const ps = document.createElement('small');
      ps.textContent = SIM_RANKS[res.promoted].fr + ' · Yeni tarihsel portre açıldı!';
      ptxt.append(pb, ps);
      promo.append(pimg, ptxt);
      kids.push(promo);
    }
    const deltaTags = renderEffectTags(res.fx, res.units);
    if (deltaTags.length) {
      const dr = document.createElement('div');
      dr.className = 'deltaRow';
      dr.append(...deltaTags);
      kids.push(dr);
    }
    const foot = document.createElement('div');
    foot.className = 'stageFoot';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btnPrimary';
    btn.textContent = 'Devam Et ›';
    btn.onclick = advanceAfterResult;
    foot.append(btn);
    kids.push(foot);
    card.replaceChildren(...kids);
    if (res.battleOutcome) {
      void card.offsetWidth;
      card.classList.add('battleFlash');
    }
    return;
  }

  if (r.phase === 'cards') {
    renderChoices(card,{ badge:'Ganimet', year:r.year, title:'Destene Bir Emir Ekle',
      text:'Her muharebede destenden ' + Field.HAND + ' kart çekersin ve her tur birini oynayabilirsin. Küçük bir deste, en iyi kartların daha sık gelmesi demektir.',
      choices:[...r.offer.map(cardChoice),{ label:'Kart alma, ganimeti sat', desc:'Deste olduğu gibi kalır.', fx:{ treasury:8 } }] },'cards',chooseCard);
    card.append(deckList(r.deck));
    return;
  }

  if (r.phase === 'event') {
    const event = currentEvent(r);
    return renderChoices(card,event,'event',chooseEvent);
  }

  if (r.phase === 'camp') {
    if (!r.campBonus && disciplined()) {
      r.campBonus = true;
      r.campMoves++;
      saveStore(false);
    }
    const ch = CHAPTERS[r.chapterIdx];
    const head = document.createElement('div');
    head.className = 'stageBadgeRow';
    const badge = document.createElement('span');
    badge.className = 'stageType camp';
    badge.textContent = 'Sefer Kampı · İkmal';
    const yr = document.createElement('span');
    yr.className = 'stageYear';
    yr.textContent = 'Kalan hamle: ' + r.campMoves;
    head.append(badge, yr);

    const title = document.createElement('h2');
    title.className = 'stageTitle';
    title.textContent = ch.name + ' Sonrası Hazırlık';
    const text = document.createElement('p');
    text.className = 'stageText';
    text.textContent = (r.echo ? r.echo + ' ' : '') + 'Sonraki sefere çıkmadan önce birlik topla veya orduyu dinlendir.';
    const link = document.createElement('p');
    link.className = 'questLink' + (r.campBonus ? ' on' : '');
    link.textContent = r.campBonus ? 'Disiplin ödülü: bugünkü LifeQuest hedefini tuttun, bir hamlen daha var.' :
      'Bugünkü LifeQuest hedefini tutarsan kampta üçüncü bir hamle kazanırsın.';

    const campActions = [
      { label: '+2 Piyade Al', desc: growth(r,'inf'), cost: '−8 Hazine', ok: r.pillars.treasury > 8 && r.campMoves > 0, run: () => { applyEffects({ treasury: -8, army: 4 }, { inf: 2 }); return 'Yeni piyade alayları sancağa katıldı.'; } },
      { label: '+1 Süvari Al', desc: growth(r,'cav'), cost: '−10 Hazine', ok: r.pillars.treasury > 10 && r.campMoves > 0, run: () => { applyEffects({ treasury: -10, prestige: 3 }, { cav: 1 }); return 'Süvari birliği sefere hazır.'; } },
      { label: '+1 Topçu Bataryası', desc: growth(r,'art'), cost: '−12 Hazine', ok: r.pillars.treasury > 12 && r.campMoves > 0, run: () => { applyEffects({ treasury: -12, army: 5 }, { art: 1 }); return 'Yeni bronz toplar orduya eklendi.'; } },
      { label: 'Orduyu Dinlendir', desc: 'Bakım, moral ve ikmal', cost: '+12 Ordu · −6 Hazine', ok: r.pillars.treasury > 6 && r.campMoves > 0, run: () => { applyEffects({ army: 12, treasury: -6, people: 3 }); return 'Askerler dinlendi, moraller yükseldi.'; } },
      { label: 'Savaş Vergisi Topla', desc: 'Hazineyi doldur (halk kızabilir)', cost: '+16 Hazine · −8 Halk', ok: r.pillars.people > 8 && r.campMoves > 0, run: () => { applyEffects({ treasury: 16, people: -8 }); return 'Yeni vergi hazineye ulaştı.'; } },
      { label: 'Halka Dağıtım Yap', desc: 'Şenlik ve destekle sadakat artır', cost: '+12 Halk · −8 Hazine', ok: r.pillars.treasury > 8 && r.campMoves > 0, run: () => { applyEffects({ people: 12, treasury: -8, prestige: 4 }); return 'Paris ve taşra zaferlerini alkışlıyor.'; } }
    ];

    const grid = document.createElement('div');
    grid.className = 'campGrid';
    for (const act of campActions) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'campBtn';
      b.disabled = !act.ok;
      const bb = document.createElement('b'); bb.textContent = act.label;
      const sm = document.createElement('small'); sm.textContent = act.desc;
      const sp = document.createElement('span'); sp.textContent = act.cost;
      b.append(bb, sm, sp);
      b.onclick = () => {
        playSfx('click');
        const msg = act.run();
        r.campMoves--;
        r.log.unshift({ year: r.year, text: act.label + ' — ' + msg });
        showToast(msg);
        if (r.campMoves <= 0) {
          r.chapterIdx++;
          r.stepIdx = 0;
          r.phase = 'step';
          r.year = CHAPTERS[r.chapterIdx].year;
          r.deltas = {};
        }
        saveStore();
        render();
      };
      grid.append(b);
    }

    const foot = document.createElement('div');
    foot.className = 'stageFoot';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btnPrimary';
    nextBtn.textContent = 'Sonraki Sefere Çık ›';
    nextBtn.onclick = () => {
      playSfx('click');
      r.chapterIdx++;
      r.stepIdx = 0;
      r.phase = 'step';
      r.year = CHAPTERS[r.chapterIdx].year;
      r.deltas = {};
      saveStore();
      render();
    };
    foot.append(nextBtn);
    card.replaceChildren(head, title, text, link, grid, foot);
    return;
  }

  // Active Step: Decision or Battle
  const ch = CHAPTERS[r.chapterIdx];
  const step = ch.steps[r.stepIdx];

  if (step.type === 'decision') return renderChoices(card,step,'',chooseDecision);

  // Battle Step
  const head = document.createElement('div');
  head.className = 'stageBadgeRow';
  const badge = document.createElement('span');
  badge.className = 'stageType battle';
  badge.textContent = step.finalBattle ? 'Final Muharebesi' : 'Meydan Muharebesi';
  const yr = document.createElement('span');
  yr.className = 'stageYear';
  yr.textContent = step.year + ' · ' + step.terrain;
  head.append(badge, yr);

  const title = document.createElement('h2');
  title.className = 'stageTitle';
  title.textContent = step.title;
  const text = document.createElement('p');
  text.className = 'stageText';
  text.textContent = step.text;

  const vs = document.createElement('div');
  vs.className = 'battleVersus';
  const left = document.createElement('div');
  left.className = 'armySide';
  const lb = document.createElement('b'); lb.textContent = 'Fransız Ordusu';
  const ls = document.createElement('small'); ls.textContent = 'Piyade: ' + r.units.inf + ' · Süvari: ' + r.units.cav + ' · Topçu: ' + r.units.art;
  left.append(lb, ls);
  const mid = document.createElement('span');
  mid.className = 'vsBadge';
  mid.textContent = 'VS';
  const right = document.createElement('div');
  right.className = 'armySide';
  right.style.textAlign = 'right';
  const rb = document.createElement('b'); rb.textContent = step.enemyName;
  const rs = document.createElement('small'); rs.textContent = step.enemyDesc;
  right.append(rb, rs);
  vs.append(left, mid, right);

  // Rested officers can lead. The first one is picked until the player chooses.
  const ready = r.staff.filter(o => o !== r.tired);
  let lead = ready.includes(r.lead) ? r.lead : ready.at(-1) || null;
  const staff = document.createElement('div');
  staff.className = 'staffRow';
  staff.setAttribute('role','group');
  staff.setAttribute('aria-label','Komutan seç');
  const lore = document.createElement('p');
  lore.className = 'choiceDesc';
  const paintStaff = () => {
    staff.replaceChildren(...r.staff.map(o => {
      const b = document.createElement('button'), name = document.createElement('b'), sm = document.createElement('small');
      b.type = 'button';
      b.className = 'staffBtn';
      b.disabled = o === r.tired;
      b.setAttribute('aria-pressed',o === lead);
      name.textContent = Field.officers[o].name;
      sm.textContent = o === r.tired ? 'Dinleniyor' : Field.officers[o].title;
      b.append(name,sm);
      b.onclick = () => { lead = r.lead = o; saveStore(); paintStaff(); rights.refresh?.(); };
      return b;
    }));
    lore.textContent = lead ? Field.officers[lead].name + ': ' + Field.officers[lead].text : 'Bu muharebeyi yönetecek dinlenmiş subayın yok.';
  };
  paintStaff();
  const rights = Table.privileges(() => lead);
  const command = document.createElement('button');
  command.className = 'btnPrimary leadBattle';
  command.textContent = 'Komutayı al · 3 tur';
  command.onclick = () => {
    if (r.phase !== 'step') return;
    const taken = Table.granted();
    r.field = Field.begin(ch.id,r.hard,r,{ officer:lead, rights:taken, deck:Field.deal(r.deck,r.seed + ':el:' + ch.id,taken,openCards()),
      ...Field.deploy(ch.id,r.seed,PRESSURE[ch.id]) });
    r.phase = 'field';
    saveStore();
    render();
    window.scrollTo(0,0);
  };
  const guide = document.createElement('p');
  guide.className = 'choiceDesc';
  guide.textContent = 'Üç turda 7 saha puanı kesin zafer getirir. Her puan sefer skoruna 10 ekler.';
  const quick = document.createElement('details');
  quick.className = 'quickOrders';
  const label = document.createElement('summary');
  label.textContent = step.finalBattle ? 'Hızlı çözüm ve barış teklifi' : 'Hızlı çözüm · Şansa bağlı taktikler';
  const list = document.createElement('div');
  list.className = 'choicesList';
  for (const t of step.tactics) {
    const chance = calcWinChance(step, t);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choiceBtn';
    const chd = document.createElement('div');
    chd.className = 'choiceHead';
    const b = document.createElement('b'); b.textContent = t.label;
    const sm = document.createElement('small'); sm.textContent = '%' + chance + ' şans';
    sm.style.color = chance >= 70 ? 'var(--success)' : chance >= 48 ? 'var(--accent)' : 'var(--danger)';
    chd.append(b, sm);
    const desc = document.createElement('div');
    desc.className = 'choiceDesc';
    desc.textContent = t.desc;
    const barWrap = document.createElement('div');
    barWrap.className = 'winChanceBar';
    const track = document.createElement('div');
    track.className = 'winTrack';
    const fill = document.createElement('div');
    fill.className = 'winFill';
    fill.style.width = chance + '%';
    track.append(fill);
    barWrap.append(track);
    btn.append(chd, desc, barWrap);
    btn.onclick = () => runBattle(step, t);
    list.append(btn);
  }
  quick.append(label,list);
  card.replaceChildren(head, title, text, vs, ...(r.staff.length ? [staff,lore] : []), rights, command, guide, deckList(r.deck), quick);
}

function renderChoices(card, step, kind, choose) {
  const r = store.run;
  const head = document.createElement('div');
  head.className = 'stageBadgeRow';
  const badge = document.createElement('span');
  badge.className = 'stageType' + (kind ? ' ' + kind : '');
  badge.textContent = step.badge || 'Tarihsel Karar';
  const yr = document.createElement('span');
  yr.className = 'stageYear';
  yr.textContent = String(step.year);
  head.append(badge, yr);

  const title = document.createElement('h2');
  title.className = 'stageTitle';
  title.textContent = step.title;
  const text = document.createElement('p');
  text.className = 'stageText';
  text.textContent = step.text;

  const list = document.createElement('div');
  list.className = 'choicesList';
  for (const c of step.choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choiceBtn' + (c.kind ? ' cardFace ' + c.kind : '');
    const chd = document.createElement('div');
    chd.className = 'choiceHead';
    const b = document.createElement('b');
    b.textContent = c.label;
    chd.append(b);
    if (typeof c.rankTo === 'number' && c.rankTo > r.rankIdx) {
      const sm = document.createElement('small');
      sm.textContent = '↑ ' + SIM_RANKS[c.rankTo].name;
      chd.append(sm);
    }
    const desc = document.createElement('div');
    desc.className = 'choiceDesc';
    desc.textContent = c.desc;
    const tags = document.createElement('div');
    tags.className = 'effectTags';
    tags.append(...renderEffectTags(c.fx, c.units));
    btn.append(chd, desc, tags);
    const fatal = PILLARS.filter(p => c.fx?.[p.key] < 0 && r.pillars[p.key] + c.fx[p.key] <= 0);
    if (fatal.length) {
      const warn = document.createElement('small');
      warn.className = 'fatal';
      warn.textContent = fatal.map(p => p.label).join(' ve ') + ' sıfırlanır, sefer biter.';
      btn.append(warn);
    }
    if (c.requires) {
      btn.disabled = !available(c,r);
      const req = document.createElement('small');
      req.className = 'requires';
      req.textContent = 'Gerekli minimum · ' + PILLARS.filter(p=>c.requires[p.key]).map(p=>p.label+' '+c.requires[p.key]).join(' · ');
      btn.append(req);
    }
    btn.onclick = () => choose(c);
    list.append(btn);
  }
  card.replaceChildren(head, title, text, list);
}

function renderGallery() {
  const cur = store.run?.rankIdx ?? -1;
  $('galleryGrid').replaceChildren(...SIM_RANKS.map((rk, i) => {
    const open = store.meta.unlockedRanks.includes(i);
    const card = document.createElement('div');
    card.className = 'galItem ' + (open ? 'open' : 'locked') + (i === cur ? ' current' : '');
    const img = document.createElement('img');
    img.src = portraitSrc(i);
    img.alt = open ? rk.name : 'Kilitli rütbe';
    img.loading = 'lazy';
    const b = document.createElement('b');
    b.textContent = open ? rk.name : '???';
    const sm = document.createElement('small');
    sm.textContent = (i + 1) + ' / 13 · ' + (open ? rk.fr : 'Kilitli');
    card.append(img, b, sm);
    return card;
  }));
}

function renderSound() {
  const on = Boolean(store.meta.sound);
  $('soundBtn').setAttribute('aria-pressed', String(on));
  $('soundIconOn').toggleAttribute('hidden', !on);
  $('soundIconOff').toggleAttribute('hidden', on);
}

function render() {
  renderSound();
  const drill = location.hash === '#talim';
  const menu = location.hash === '#menu';
  const daily = location.hash === '#gunluk';
  const march = location.hash === '#yuruyus';
  const field = drill ? store.drill : daily ? Daily.active() : march ? March.active() : !menu && store.run?.phase === 'field' ? store.run.field : null;
  $('introScreen').hidden = $('gameScreen').hidden = $('restartTopBtn').hidden = true;
  $('fieldScreen').hidden = $('drillScreen').hidden = $('dailyScreen').hidden = $('marchScreen').hidden = true;
  $('europeScreen').hidden = true;
  if (location.hash === '#avrupa') { store.europe?.field ? Table.render(store.europe.field,'europe') : Atlas.lobby(); return; }
  if (field) { Table.render(field,drill ? 'drill' : daily ? 'daily' : march ? 'march' : 'run'); return; }
  if (daily) { Daily.lobby(); return; }
  if (march) { March.lobby(); return; }
  if (drill) { Table.lobby(); return; }
  if (!store.run || menu) {
    renderIntro();
    window.dispatchEvent(new Event('napoleonrender'));
    return;
  }
  $('gameScreen').hidden = false;
  $('restartTopBtn').hidden = false;
  const r = store.run;
  if (r.phase === 'step') r.year = CHAPTERS[r.chapterIdx].steps[r.stepIdx].year;
  renderMap(store.run);
  renderSidebar(store.run);
  renderStage(store.run);
  window.dispatchEvent(new Event('napoleonrender'));
}

function startNewRun() {
  if (store.run && store.run.phase !== 'ending' && !confirm('Mevcut seferin yerine 1785’ten yeni bir sefer başlatılsın mı?')) return;
  if (location.hash) history.replaceState(null,'','#sefer');
  playSfx('click');
  store.run = newRunState();
  unlockRank(0);
  saveStore();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$('startBtn').onclick = startNewRun;
$('continueBtn').onclick = () => { location.hash = 'sefer'; };
$('restartTopBtn').onclick = startNewRun;
window.addEventListener('storage', event => {
  if (event.key !== SIM_KEY && event.key !== null) return;
  store = loadStore();
  render();
});
// The browser can bring this page back from memory after LifeQuest merged another device's save.
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  store = loadStore();
  render();
});
window.addEventListener('hashchange', () => { render(); window.scrollTo(0,0); });
$('soundBtn').onclick = () => {
  store.meta.sound = !store.meta.sound;
  saveStore();
  renderSound();
  if (store.meta.sound) playSfx('click');
};
const openGallery = () => {
  renderGallery();
  $('galleryModal').showModal();
};
$('galleryBtn').onclick = openGallery;
$('introGalleryBtn').onclick = openGallery;
$('galleryClose').onclick = () => $('galleryModal').close();
$('galleryModal').addEventListener('click', e => {
  if (e.target === $('galleryModal')) $('galleryModal').close();
});

render();
