export const PRESIDENT_CARDS = [
  {
    "id": "pre_01",
    "ministry": "president",
    "title": "Kabine İçi İlk Çatlak & Sızıntı",
    "context": "Kabineden sızan brifing gazetelerin manşetinde. Liderlik sınanıyor; İktidar Barajı’na gölge düştü.",
    "options": [
      {
        "id": "A",
        "label": "Sızdıran bakanı sert uyar",
        "text": "Sızdıran bakanı sert uyar",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Basın önünde Tek vücuduz pozu ver",
        "text": "Basın önünde Tek vücuduz pozu ver",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Bakanın bütçesini/yetkisini kıs",
        "text": "Bakanın bütçesini/yetkisini kıs",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ],
        "delayed": {
          "inYears": 1,
          "label": "Bürokrasi Direnci",
          "effects": {
            "social": -0.8,
            "support": -0.5
          },
          "baraj": -1
        }
      }
    ]
  },
  {
    "id": "pre_02",
    "ministry": "president",
    "title": "Yıllık Veto Hakkı Sınavı",
    "context": "Tartışmalı bir karar meclisten geçti; yıllık veto hakkı masada. Gensoru havası koklanıyor.",
    "options": [
      {
        "id": "A",
        "label": "Tartışmalı bakan kararını veto et",
        "text": "Tartışmalı bakan kararını veto et",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Meclise bırak",
        "text": "Meclise bırak",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Revize şartıyla onay ver",
        "text": "Revize şartıyla onay ver",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_03",
    "ministry": "president",
    "title": "Erken Seçim Söylentileri",
    "context": "Erken seçim kulisi sokakları karıştırdı. Sosyal huzur ve halk desteği dalgalanıyor.",
    "options": [
      {
        "id": "A",
        "label": "Seçim zamanında yapılacak diyerek kapat",
        "text": "Seçim zamanında yapılacak diyerek kapat",
        "effects": {
          "support": 2.5,
          "social": -0.7,
          "domesticDebt": 0.6,
          "trade": -0.6
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order",
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Kapıyı aralık bırak / nabız yokla",
        "text": "Kapıyı aralık bırak / nabız yokla",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Sürpriz erken seçim kartı aç",
        "text": "Sürpriz erken seçim kartı aç",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_04",
    "ministry": "president",
    "title": "Muhalefet Liderinden Canlı Yayın Düellosu Daveti",
    "context": "Muhalefet lideri canlı yayın düellosuna çağırdı. İktidar barajı için kritik bir imaj gecesi.",
    "options": [
      {
        "id": "A",
        "label": "Daveti kabul et",
        "text": "Daveti kabul et",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Seviyesiz tartışmaya girmem de",
        "text": "Seviyesiz tartışmaya girmem de",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Yerine bir bakanı gönder",
        "text": "Yerine bir bakanı gönder",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_05",
    "ministry": "president",
    "title": "Parti İçi Veliaht Tartışması",
    "context": "Parti içi veliaht tartışması kabineyi ikiye böldü. Koalisyon dengesi titriyor.",
    "options": [
      {
        "id": "A",
        "label": "Favori bir bakanı öne çıkar",
        "text": "Favori bir bakanı öne çıkar",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Tek aday benim çizgisi çek",
        "text": "Tek aday benim çizgisi çek",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Yarışı açık bırak",
        "text": "Yarışı açık bırak",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_06",
    "ministry": "president",
    "title": "Ulusal Kriz & Olağanüstü Hal (OHAL) Talebi",
    "context": "Sokaklar gerildi, valilikler OHAL yetkisi istiyor. Kuvvetler ayrılığı tartışması alevlendi.",
    "options": [
      {
        "id": "A",
        "label": "İlan et",
        "text": "İlan et",
        "effects": {
          "support": 0.7,
          "social": -1.8
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Sadece afet/kriz bölgesinde uygula",
        "text": "Sadece afet/kriz bölgesinde uygula",
        "effects": {
          "support": 0.7,
          "social": 0.2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "order"
        ]
      },
      {
        "id": "C",
        "label": "Reddet, normal yasalarla çöz",
        "text": "Reddet, normal yasalarla çöz",
        "effects": {
          "support": 2.7,
          "social": -0.8
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "order"
        ]
      }
    ]
  },
  {
    "id": "pre_07",
    "ministry": "president",
    "title": "Büyük Yolsuzluk İddiası (Kabineden Bir İsim)",
    "context": "Bir bakan hakkında yolsuzluk ve usulsüzlük iddiası dosyaya girdi. İhale kayıtları basına sızdı.",
    "options": [
      {
        "id": "A",
        "label": "Hemen istifasını iste",
        "text": "Hemen istifasını iste",
        "effects": {
          "support": 1.4,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "İtibar suikastı deyip kol kanat ger",
        "text": "İtibar suikastı deyip kol kanat ger",
        "effects": {
          "support": 1.4,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Bağımsız müfettiş ata",
        "text": "Bağımsız müfettiş ata",
        "effects": {
          "support": 3.4
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "reform"
        ]
      }
    ]
  },
  {
    "id": "pre_08",
    "ministry": "president",
    "title": "Yüksek Yargı ile Yetki Çatışması",
    "context": "Yüksek yargı bir kararnameyi durdurdu. Kuvvetler ayrılığı ve reform baskısı aynı anda arttı.",
    "options": [
      {
        "id": "A",
        "label": "Sert çıkış ve reform paketi",
        "text": "Sert çıkış ve reform paketi",
        "effects": {
          "support": 1.3,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Arka kapı uzlaşısı",
        "text": "Arka kapı uzlaşısı",
        "effects": {
          "support": 1,
          "social": 1.8
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Yargı kararına uy",
        "text": "Yargı kararına uy",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_09",
    "ministry": "president",
    "title": "Seçim Öncesi Dev Vaat Paketi (Bütçe Dışı)",
    "context": "Seçim yaklaşırken bütçe dışı vaat paketi isteniyor. Bütçe açığı riski büyüyor.",
    "options": [
      {
        "id": "A",
        "label": "Herkese müjde açıkla",
        "text": "Herkese müjde açıkla",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Sadece hedefli dar gelirli desteği",
        "text": "Sadece hedefli dar gelirli desteği",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Vaat verme, disiplin de",
        "text": "Vaat verme, disiplin de",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_10",
    "ministry": "president",
    "title": "Bakan Değişikliği (Kabine Revizyonu)",
    "context": "Kabine performansı düşük; revizyon beklentisi yükseldi. İktidar barajı için taze kan tartışılıyor.",
    "options": [
      {
        "id": "A",
        "label": "En düşük puanlı bakanı değiştir",
        "text": "En düşük puanlı bakanı değiştir",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Görev yerlerini kaydır",
        "text": "Görev yerlerini kaydır",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Ekibe dokunma",
        "text": "Ekibe dokunma",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_11",
    "ministry": "president",
    "title": "Tarihi Dış Zirve & Liderler Fotoğrafı",
    "context": "Tarihi dış zirvede liderler fotoğrafı verilecek. Protokol ve dış borç dosyası aynı masada.",
    "options": [
      {
        "id": "A",
        "label": "Agresif/sert lider imajı çiz",
        "text": "Agresif/sert lider imajı çiz",
        "effects": {
          "support": 2,
          "social": -1
        },
        "capital": 2,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Uzlaşmacı ve sıcak diplomasi",
        "text": "Uzlaşmacı ve sıcak diplomasi",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "İkili görüşmeye odaklan",
        "text": "İkili görüşmeye odaklan",
        "effects": {
          "support": 2
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_12",
    "ministry": "president",
    "title": "Devlet Ajansı & Medya Yönetimi",
    "context": "Devlet ajansı kriz iletişimini yönetemiyor. Medya disiplini ile şeffaflık arasında seçim var.",
    "options": [
      {
        "id": "A",
        "label": "Sert mesaj disiplini",
        "text": "Sert mesaj disiplini",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Kısmi serbesti",
        "text": "Kısmi serbesti",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Tam şeffaf basın toplantısı",
        "text": "Tam şeffaf basın toplantısı",
        "effects": {
          "support": 3.3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "reform"
        ]
      }
    ]
  },
  {
    "id": "pre_13",
    "ministry": "president",
    "title": "Anayasa / Sistem Değişikliği Önerisi",
    "context": "Anayasa değişikliği önerisi geldi. Kuvvetler ayrılığı ve koalisyon dengesi gündemde.",
    "options": [
      {
        "id": "A",
        "label": "Başkanlık yetkisini artır",
        "text": "Başkanlık yetkisini artır",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Meclis denetimini güçlendir",
        "text": "Meclis denetimini güçlendir",
        "effects": {
          "support": 1.3,
          "social": 1,
          "domesticDebt": -0.6,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "discipline"
        ]
      },
      {
        "id": "C",
        "label": "Tartışmayı rafa kaldır",
        "text": "Tartışmayı rafa kaldır",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_14",
    "ministry": "president",
    "title": "Afet Anında İlk 24 Saat",
    "context": "Büyük afetin ilk 24 saati; koordinasyon hayat kurtarır. Sosyal huzur ve halk desteği buna bağlı.",
    "options": [
      {
        "id": "A",
        "label": "Sahaya in, kameralar önünde yönet",
        "text": "Sahaya in, kameralar önünde yönet",
        "effects": {
          "support": 2,
          "social": -1
        },
        "capital": 2,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Kriz masasında kal, bakanları sahaya sür",
        "text": "Kriz masasında kal, bakanları sahaya sür",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "Uluslararası yardım çağrısı yap",
        "text": "Uluslararası yardım çağrısı yap",
        "effects": {
          "support": 2
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_15",
    "ministry": "president",
    "title": "Sendika & İşveren Zirvesi (Asgari Ücret Öncesi)",
    "context": "Sendika ve işveren masada; asgari ücret baskısı artıyor. Enflasyon ve bütçe aynı anda izleniyor.",
    "options": [
      {
        "id": "A",
        "label": "İşçiye yakın dur",
        "text": "İşçiye yakın dur",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "İşverene göz kırp",
        "text": "İşverene göz kırp",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Hakem rolü oyna",
        "text": "Hakem rolü oyna",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_16",
    "ministry": "president",
    "title": "Siyasi Kutuplaşma & Normalleşme Çağrısı",
    "context": "Siyasi kutuplaşma sosyal huzuru aşındırıyor. Normalleşme çağrısı ile sert hat yarışı.",
    "options": [
      {
        "id": "A",
        "label": "Yumuşak dil, diyalog masası",
        "text": "Yumuşak dil, diyalog masası",
        "effects": {
          "support": 1,
          "social": -0.2
        },
        "capital": 2,
        "baraj": 2,
        "tags": [
          "order",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Sert kutuplaşma stratejisi",
        "text": "Sert kutuplaşma stratejisi",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Ekonomiye odaklanıp siyaseti soğut",
        "text": "Ekonomiye odaklanıp siyaseti soğut",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_17",
    "ministry": "president",
    "title": "Uluslararası Finans Kuruluşu (IMF / Kredi) Pazarlığı",
    "context": "Uluslararası finans kuruluşu stand-by ve kredi notu için şartlı paket öneriyor. Dış borç baskısı var.",
    "options": [
      {
        "id": "A",
        "label": "Şartları kabul et, ucuz kredi al",
        "text": "Şartları kabul et, ucuz kredi al",
        "effects": {
          "support": 1,
          "social": -1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Masayı reddet, öz kaynak de",
        "text": "Masayı reddet, öz kaynak de",
        "effects": {
          "support": 1,
          "social": 1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "growth"
        ]
      },
      {
        "id": "C",
        "label": "Reform programı bizden deyip yarım anlaşma",
        "text": "Reform programı bizden deyip yarım anlaşma",
        "effects": {
          "support": 3.3,
          "externalDebt": 0.6,
          "domesticDebt": 0.3,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "growth"
        ]
      }
    ]
  },
  {
    "id": "pre_18",
    "ministry": "president",
    "title": "Büyük Spor / Kültür Başarısı Sonrası Kutlama",
    "context": "Büyük spor başarısı moral yükseltti. Bütçeden prim/tesis kararı halk desteğini etkileyecek.",
    "options": [
      {
        "id": "A",
        "label": "Ön safta yer al, ödül/prim dağıt",
        "text": "Ön safta yer al, ödül/prim dağıt",
        "effects": {
          "support": 2,
          "social": -1
        },
        "capital": 2,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Geri planda dur, gençlere vurgu yap",
        "text": "Geri planda dur, gençlere vurgu yap",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Bütçe fırsatıyla tesis sözü ver",
        "text": "Bütçe fırsatıyla tesis sözü ver",
        "effects": {
          "support": 2
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_19",
    "ministry": "president",
    "title": "Mecliste Kritik Oylama Kilitlenmesi (2 Oy Avantajı)",
    "context": "Mecliste kritik oylama kilitlendi. Cumhurbaşkanının 2 oyu ve koalisyon pazarlığı belirleyici.",
    "options": [
      {
        "id": "A",
        "label": "2 oy ağırlığını + kulisi kullanıp geçir",
        "text": "2 oy ağırlığını + kulisi kullanıp geçir",
        "effects": {
          "support": 1,
          "social": -1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Yasayı geri çekip yeniden yaz",
        "text": "Yasayı geri çekip yeniden yaz",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Güvenoyuna bağla",
        "text": "Güvenoyuna bağla",
        "effects": {
          "support": 3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "pre_20",
    "ministry": "president",
    "title": "Dönem Sonu Ulusa Sesleniş",
    "context": "Dönem sonu ulusa sesleniş: halk desteği, enflasyon ve sosyal huzur için son mesaj.",
    "options": [
      {
        "id": "A",
        "label": "Zafer ve İstikrar konuşması",
        "text": "Zafer ve İstikrar konuşması",
        "effects": {
          "support": 2,
          "social": -1
        },
        "capital": 2,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Hatalardan ders, yeni dönem tonu",
        "text": "Hatalardan ders, yeni dönem tonu",
        "effects": {
          "support": 1,
          "social": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Tüm faturayı dış güçlere",
        "text": "Tüm faturayı dış güçlere/eski bakanlara kes",
        "effects": {
          "support": 2
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  }
];
