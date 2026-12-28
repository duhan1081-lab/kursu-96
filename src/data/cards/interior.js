export const INTERIOR_CARDS = [
  {
    "id": "int_01",
    "ministry": "interior",
    "title": "Büyükşehirde Göç & Kira Gerilimi",
    "context": "Büyükşehirde göç ve kira gerilimi büyüyor. Sosyal huzur ile demografi baskısı çarpışıyor.",
    "options": [
      {
        "id": "A",
        "label": "Sıkı kota ve sınır kontrolü",
        "text": "Sıkı kota ve sınır kontrolü",
        "effects": {
          "social": -0.9,
          "support": -1,
          "inflation": -0.4,
          "gdp": -0.2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Kira/konut desteği",
        "text": "Kira/konut desteği",
        "effects": {
          "social": 1.1,
          "support": 1,
          "inflation": 0.2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Belediyelere devret",
        "text": "Belediyelere devret",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6,
          "inflation": 0.6
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ],
        "delayed": {
                  "inYears": 1,
                  "label": "Güvenlik Gideri Baskısı",
                  "effects": {
                            "domesticDebt": 0.5,
                            "social": -0.3
                  },
                  "baraj": -1
        }
      }
    ]
  },
  {
    "id": "int_02",
    "ministry": "interior",
    "title": "Sınır Kapısında Ani Yoğunluk",
    "context": "Sınır kapısında ani yoğunluk var. Güvenlik, sosyal huzur ve dış protokol dengesi gerekiyor.",
    "options": [
      {
        "id": "A",
        "label": "Tam kapatma ve askeri takviye",
        "text": "Tam kapatma ve askeri takviye",
        "effects": {
          "social": -0.9,
          "support": -0.5,
          "trade": -0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Kontrollü kabul + kamp",
        "text": "Kontrollü kabul + kamp",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Komşu ülkeyle pazarlık",
        "text": "Komşu ülkeyle pazarlık",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6,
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
    "id": "int_03",
    "ministry": "interior",
    "title": "Metropolde Toplu Taşıma Grevi",
    "context": "Toplu taşıma grevi şehri kilitledi. Sosyal huzur ve halk desteği için hızlı çözüm şart.",
    "options": [
      {
        "id": "A",
        "label": "Grev erteleme / zorunlu hizmet",
        "text": "Grev erteleme / zorunlu hizmet",
        "effects": {
          "social": -0.9,
          "support": -0.5,
          "externalDebt": -0.8
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Zam + bütçe mahsubu",
        "text": "Zam + bütçe mahsubu",
        "effects": {
          "social": 1.4,
          "support": 2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "welfare"
        ]
      },
      {
        "id": "C",
        "label": "Özel hat açılışı",
        "text": "Özel hat açılışı",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_04",
    "ministry": "interior",
    "title": "Hafta Sonu Meydan Protestoları",
    "context": "Meydan protestoları büyüyor. OHAL çağrısı mı, diyalog mu? Sosyal huzur sınanıyor.",
    "options": [
      {
        "id": "A",
        "label": "Sert müdahale",
        "text": "Sert müdahale",
        "effects": {
          "social": -1.7,
          "support": -0.30000000000000004
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Diyalog ve komisyon",
        "text": "Diyalog ve komisyon",
        "effects": {
          "social": 1.9,
          "support": 1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "Medya karartması / erteleme",
        "text": "Medya karartması / erteleme",
        "effects": {
          "social": 1.1,
          "support": 2.5,
          "domesticDebt": 0.6,
          "externalDebt": -0.8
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
    "id": "int_05",
    "ministry": "interior",
    "title": "Organize Suç & Kentsel Çete Operasyonu",
    "context": "Organize suç operasyonu beklentisi yükseldi. Yolsuzluk ve usulsüzlük iddiaları da dolaşımda.",
    "options": [
      {
        "id": "A",
        "label": "Geniş kapsamlı baskın",
        "text": "Geniş kapsamlı baskın",
        "effects": {
          "social": -1.7,
          "support": -1.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Mali takip ve istihbarat",
        "text": "Mali takip ve istihbarat",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Valiliklere hedef kota",
        "text": "Valiliklere hedef kota",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_06",
    "ministry": "interior",
    "title": "Kaçak Yapı & Deprem/Afet Denetimi",
    "context": "Kaçak yapı denetimi deprem riskiyle birleşti. İmar affı mı, sert denetim mi?",
    "options": [
      {
        "id": "A",
        "label": "Tavizsiz mühürleme",
        "text": "Tavizsiz mühürleme",
        "effects": {
          "social": -0.9,
          "support": -0.7,
          "domesticDebt": -0.6,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "İmar affı / esneklik",
        "text": "İmar affı / esneklik",
        "effects": {
          "social": 1.1,
          "support": 1.3,
          "domesticDebt": -0.6,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Kentsel dönüşüm kredisi",
        "text": "Kentsel dönüşüm kredisi",
        "effects": {
          "social": 1.1,
          "support": 3.3,
          "domesticDebt": 0.3,
          "inflation": 0.3,
          "externalDebt": 0.6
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
    "id": "int_07",
    "ministry": "interior",
    "title": "Kayıtsız İşçi & Merdiven Altı Atölye",
    "context": "Kayıt dışı atölyelerde işçi istismarı basına düştü. Maliye ve sosyal huzur etkilenecek.",
    "options": [
      {
        "id": "A",
        "label": "Ağır ceza ve kapatma",
        "text": "Ağır ceza ve kapatma",
        "effects": {
          "social": -0.9,
          "support": -0.5,
          "trade": -0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Geçiş teşviki",
        "text": "Geçiş teşviki",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Sadece büyük kentte denetim",
        "text": "Sadece büyük kentte denetim",
        "effects": {
          "social": 1.1,
          "support": 3.3,
          "inflation": 0.3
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
    "id": "int_08",
    "ministry": "interior",
    "title": "Emniyet Teşkilatında Kadro & Maaş Talebi",
    "context": "Emniyet teşkilatı maaş/kadro istiyor. İç güvenlik hizmeti ve bütçe açığı karşı karşıya.",
    "options": [
      {
        "id": "A",
        "label": "Ek tazminat ver",
        "text": "Ek tazminat ver",
        "effects": {
          "social": -0.9,
          "support": -1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Vardiya reformu",
        "text": "Vardiya reformu",
        "effects": {
          "social": 1.1,
          "support": 1.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Geciktir",
        "text": "Geciktir",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_09",
    "ministry": "interior",
    "title": "Stadyum & Taraftar Güvenliği Krizi",
    "context": "Stadyumlarda şiddet gündemi yükseldi. Sosyal huzur ve halk desteği için net karar lazım.",
    "options": [
      {
        "id": "A",
        "label": "Deplasman yasağı / sert ceza",
        "text": "Deplasman yasağı / sert ceza",
        "effects": {
          "social": -0.9
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Kulüplerle ortak protokol",
        "text": "Kulüplerle ortak protokol",
        "effects": {
          "social": 1.1,
          "support": 1.3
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
        "label": "Passolig/kimlik sıkılaştırma",
        "text": "Passolig/kimlik sıkılaştırma",
        "effects": {
          "social": 1.1,
          "support": 2,
          "domesticDebt": 0.6,
          "inflation": -0.6,
          "gdp": -0.2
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
    "id": "int_10",
    "ministry": "interior",
    "title": "Mülteci Geri Dönüş / Gönüllü İade Paketi",
    "context": "Mülteci geri dönüş paketi masada. Dış protokol, bütçe ve sosyal huzur dengesi aranıyor.",
    "options": [
      {
        "id": "A",
        "label": "Teşvik + ikili protokol",
        "text": "Teşvik + ikili protokol",
        "effects": {
          "social": -0.9,
          "support": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Tek taraflı süre koy",
        "text": "Tek taraflı süre koy",
        "effects": {
          "social": 1.1,
          "support": 2
        },
        "capital": 1,
        "baraj": -1,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "İptal et",
        "text": "İptal et",
        "effects": {
          "social": 1.1,
          "support": 2,
          "domesticDebt": 0.6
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
    "id": "int_11",
    "ministry": "interior",
    "title": "Siber Dolandırıcılık & Sahte Hesap Dalgası",
    "context": "Siber dolandırıcılık dalgası güveni sarstı. Dijital güvenlik ve özgürlük tartışması çıktı.",
    "options": [
      {
        "id": "A",
        "label": "Bant daraltma / sert filtre",
        "text": "Bant daraltma / sert filtre",
        "effects": {
          "social": -0.9,
          "support": -1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Farkındalık kampanyası",
        "text": "Farkındalık kampanyası",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Operasyon birimi kur",
        "text": "Operasyon birimi kur",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_12",
    "ministry": "interior",
    "title": "Kırsalda Yayla / Mera Anlaşmazlığı",
    "context": "Kırsalda yayla/mera anlaşmazlığı büyüyor. Sosyal huzur ve yerel destek riskte.",
    "options": [
      {
        "id": "A",
        "label": "Jandarma arabuluculuğu",
        "text": "Jandarma arabuluculuğu",
        "effects": {
          "social": -0.1,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "order",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Tapu/kadastro seferberliği",
        "text": "Tapu/kadastro seferberliği",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Mahkemeye bırak",
        "text": "Mahkemeye bırak",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_13",
    "ministry": "interior",
    "title": "Cezaevi Kapasite & Af Tartışması",
    "context": "Cezaevi kapasitesi doldu; af tartışması başladı. Düzen ile sosyal huzur arasında seçim var.",
    "options": [
      {
        "id": "A",
        "label": "Denetimli serbestlik genişlet",
        "text": "Denetimli serbestlik genişlet",
        "effects": {
          "social": -0.9,
          "support": -0.7,
          "domesticDebt": -0.6,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Yeni tesis yatırımı",
        "text": "Yeni tesis yatırımı",
        "effects": {
          "social": 1.1,
          "support": 2
        },
        "capital": 1,
        "baraj": -1,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "Dosya inceleme hızlandırma",
        "text": "Dosya inceleme hızlandırma",
        "effects": {
          "social": 1.1,
          "support": 2,
          "domesticDebt": 0.6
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
    "id": "int_14",
    "ministry": "interior",
    "title": "Belediye Başkanıyla Yetki Kavgası",
    "context": "Belediye başkanıyla yetki kavgası kamu hizmetini aksatıyor. Koalisyon ve yerel destek etkilenir.",
    "options": [
      {
        "id": "A",
        "label": "Kayyum / merkezden müdahale",
        "text": "Kayyum / merkezden müdahale",
        "effects": {
          "social": -1.7,
          "support": -1.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Bütçe görüşmesine çağır",
        "text": "Bütçe görüşmesine çağır",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Görmezden gel",
        "text": "Görmezden gel",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_15",
    "ministry": "interior",
    "title": "Gece Hayatı & Ruhsat Denetimi",
    "context": "Gece hayatı ruhsat denetimi esnafı gerdi. Sosyal huzur ve halk desteği dengesi aranıyor.",
    "options": [
      {
        "id": "A",
        "label": "Saat sınırlaması getir",
        "text": "Saat sınırlaması getir",
        "effects": {
          "social": -0.9,
          "support": -0.7,
          "domesticDebt": -0.6,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Ses yalıtımı şartı koy",
        "text": "Ses yalıtımı şartı koy",
        "effects": {
          "social": 1.1,
          "support": 1.3,
          "domesticDebt": -0.6,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Denetimi gevşet",
        "text": "Denetimi gevşet",
        "effects": {
          "social": 1.1,
          "support": 3.3,
          "inflation": 0.3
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
    "id": "int_16",
    "ministry": "interior",
    "title": "Yabancı Uyruklu Mülk Satışı Sınırı",
    "context": "Yabancıya mülk satışı tepkisi yükseldi. Demografi ve konut fiyatı baskısı masada.",
    "options": [
      {
        "id": "A",
        "label": "Tam yasak / yüksek kota",
        "text": "Tam yasak / yüksek kota",
        "effects": {
          "social": -1.7,
          "support": -1.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Bölge bazlı tavan",
        "text": "Bölge bazlı tavan",
        "effects": {
          "social": 1.1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Dokunma",
        "text": "Dokunma",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_17",
    "ministry": "interior",
    "title": "Acil Çağrı & Afet Koordinasyon Tatbikatı",
    "context": "Afet koordinasyon tatbikatı yapılacak. Kurumsal kapasite sosyal huzuru güçlendirebilir.",
    "options": [
      {
        "id": "A",
        "label": "Ulusal seferberlik provası",
        "text": "Ulusal seferberlik provası",
        "effects": {
          "social": -0.9
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "order",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Sadece kritik iller",
        "text": "Sadece kritik iller",
        "effects": {
          "social": 1.1,
          "support": 1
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
        "label": "Kağıt üstü rapor",
        "text": "Kağıt üstü rapor",
        "effects": {
          "social": 1.1,
          "support": 2,
          "domesticDebt": 0.6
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
    "id": "int_18",
    "ministry": "interior",
    "title": "Özel Güvenlik & Kampüs Gerginliği",
    "context": "Kampüslerde özel güvenlik gerilimi var. Özgürlük, düzen ve sosyal huzur çatışıyor.",
    "options": [
      {
        "id": "A",
        "label": "Sert nizam",
        "text": "Sert nizam",
        "effects": {
          "social": -0.6,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Arabulucu kurul",
        "text": "Arabulucu kurul",
        "effects": {
          "social": 1.9,
          "support": 1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Rektörlüklere bırak",
        "text": "Rektörlüklere bırak",
        "effects": {
          "social": 1.1,
          "support": 3,
          "domesticDebt": 0.6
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
    "id": "int_19",
    "ministry": "interior",
    "title": "Liman & Gümrük Kaçakçılığı Skandalı",
    "context": "Liman/gümrük kaçakçılığı skandalı patladı. Yolsuzluk, demuraj ve ticaret dengesi etkilenir.",
    "options": [
      {
        "id": "A",
        "label": "Görevden almalar + soruşturma",
        "text": "Görevden almalar + soruşturma",
        "effects": {
          "social": -0.9,
          "support": -0.6,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "İç denetimle kapat",
        "text": "İç denetimle kapat",
        "effects": {
          "social": 1.1,
          "support": 2.2,
          "domesticDebt": -0.6,
          "inflation": -0.1,
          "gdp": 0.1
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
        "label": "Gümrük reformu başlat",
        "text": "Gümrük reformu başlat",
        "effects": {
          "social": 1.1,
          "support": 3.7,
          "domesticDebt": 0.6,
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
    "id": "int_20",
    "ministry": "interior",
    "title": "Yıl Sonu Asayiş & Güvenlik Brifingi",
    "context": "Yıl sonu asayiş brifingi hazırlanıyor. Halk desteği ve sosyal huzur için mesaj seçilecek.",
    "options": [
      {
        "id": "A",
        "label": "Rekor başarı sunumu",
        "text": "Rekor başarı sunumu",
        "effects": {
          "social": -0.9,
          "support": -1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Şeffaf tablo + önlem",
        "text": "Şeffaf tablo + önlem",
        "effects": {
          "social": 1.1,
          "support": 2.3
        },
        "capital": 1,
        "baraj": -1,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "Topu Hazine/Adalet'e at",
        "text": "Topu Hazine/Adalet'e at",
        "effects": {
          "social": 1.1,
          "support": 2,
          "domesticDebt": 0.6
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
