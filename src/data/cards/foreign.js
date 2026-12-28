export const FOREIGN_CARDS = [
  {
    "id": "for_01",
    "ministry": "foreign",
    "title": "Stratejik Ticaret Anlaşması & Dil/Kriz Testi",
    "context": "Stratejik ticaret anlaşmasında dil krizi çıktı. Protokol hatası ticaret dengesi ve imtiyaz tartışması doğurdu.",
    "options": [
      {
        "id": "A",
        "label": "Tavizsiz masadan kalk",
        "text": "Tavizsiz masadan kalk",
        "effects": {
          "support": 1,
          "trade": 0.3,
          "externalDebt": 0.2,
          "gdp": 0.1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Koşullu imza",
        "text": "Koşullu imza",
        "effects": {
          "trade": 1.4,
          "externalDebt": -0.7,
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
        "label": "Komisyona devret",
        "text": "Komisyona devret",
        "effects": {
          "trade": 1,
          "social": 0.8,
          "gdp": 0.1,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "growth",
          "populist"
        ],
        "delayed": {
                  "inYears": 2,
                  "label": "Dış Taahhüt Faturası",
                  "effects": {
                            "externalDebt": 0.8,
                            "trade": -0.3
                  },
                  "baraj": -1
        }
      }
    ]
  },
  {
    "id": "for_02",
    "ministry": "foreign",
    "title": "Komşu Sınırında İnsansız/Askeri İhlal İddiası",
    "context": "Komşu sınırda askeri ihlal iddiası var. Sert nota mı, ortak soruşturma mı?",
    "options": [
      {
        "id": "A",
        "label": "Sert nota + tatbikat",
        "text": "Sert nota + tatbikat",
        "effects": {
          "support": 1.5,
          "trade": -0.9,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Ortak soruşturma çağrısı",
        "text": "Ortak soruşturma çağrısı",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7,
          "support": 0.4
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Sessiz diplomatik kanal",
        "text": "Sessiz diplomatik kanal",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_03",
    "ministry": "foreign",
    "title": "Büyükelçinin Canlı Yayında Gafları",
    "context": "Büyükelçi canlı yayında gaf yaptı. Protokol krizi dış itibar ve ticaret dengesi etkiliyor.",
    "options": [
      {
        "id": "A",
        "label": "Hemen geri çağır / görevden al",
        "text": "Hemen geri çağır / görevden al",
        "effects": {
          "support": 2,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 0,
        "tags": [
          "sovereignty",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Bağlamından koparıldı savunması",
        "text": "Bağlamından koparıldı savunması",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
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
        "label": "Sessizce uyar",
        "text": "Sessizce uyar",
        "effects": {
          "support": -1,
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 0,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_04",
    "ministry": "foreign",
    "title": "Bölgesel Bloktan Yaptırım Uyarısı",
    "context": "Bölgesel blok yaptırım uyarısı gönderdi. Yaptırım riski cari açık ve dış borcu vurabilir.",
    "options": [
      {
        "id": "A",
        "label": "Karşılık ver / gümrük koy",
        "text": "Karşılık ver / gümrük koy",
        "effects": {
          "support": 1.5,
          "trade": -0.3,
          "externalDebt": 0.2,
          "gdp": 0.1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Taviz + uyum paketi",
        "text": "Taviz + uyum paketi",
        "effects": {
          "trade": 0.2,
          "externalDebt": -0.7,
          "support": 0.5
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "sovereignty"
        ]
      },
      {
        "id": "C",
        "label": "Alternatif pazar ara",
        "text": "Alternatif pazar ara",
        "effects": {
          "support": 0.5,
          "trade": 0.4,
          "gdp": 0.1,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "growth",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_05",
    "ministry": "foreign",
    "title": "Kenya Özel — Eski Kapitülasyon / İmtiyaz Maddesi",
    "context": "Eski kapitülasyon/imtiyaz maddesi Kenya masasında. Egemenlik, dış borç ve ticaret dengesi söz konusu.",
    "options": [
      {
        "id": "A",
        "label": "Tek taraflı feshet",
        "text": "Tek taraflı feshet",
        "effects": {
          "support": 2.6,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 0,
        "tags": [
          "sovereignty",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Kademeli müzakereyle tasfiye",
        "text": "Kademeli müzakereyle tasfiye",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7,
          "support": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform",
          "sovereignty"
        ]
      },
      {
        "id": "C",
        "label": "Bölgesel blokla ortak çıkış",
        "text": "Bölgesel blokla ortak çıkış",
        "effects": {
          "support": -0.4,
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 0,
        "baraj": -3,
        "tags": [
          "sovereignty",
          "populist"
        ]
      }
    ],
    "countryLock": "ke"
  },
  {
    "id": "for_06",
    "ministry": "foreign",
    "title": "Yurtdışında Vatandaş Gözaltı Krizi",
    "context": "Yurtdışında vatandaş gözaltı krizi yaşandı. Protokol ve halk desteği baskısı yükseldi.",
    "options": [
      {
        "id": "A",
        "label": "Konsolosluk + sert basın",
        "text": "Konsolosluk + sert basın",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Kapalı kapı takası/pazarlık",
        "text": "Kapalı kapı takası/pazarlık",
        "effects": {
          "trade": 1.4,
          "externalDebt": -0.7,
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
        "label": "Uluslararası hukuk süreci",
        "text": "Uluslararası hukuk süreci",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_07",
    "ministry": "foreign",
    "title": "Enerji Boru Hattı / Transit Pazarlığı",
    "context": "Enerji boru hattı transit pazarlığı başladı. Dış borç ve ticaret dengesi için kritik gelir.",
    "options": [
      {
        "id": "A",
        "label": "Yüksek transit payı iste",
        "text": "Yüksek transit payı iste",
        "effects": {
          "support": 1,
          "trade": 0.3,
          "externalDebt": 0.2,
          "gdp": 0.1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "İndirim + uzun vadeli kota",
        "text": "İndirim + uzun vadeli kota",
        "effects": {
          "trade": 1.4,
          "externalDebt": -0.7,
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
        "label": "İki rakip hattı aynı anda oyala",
        "text": "İki rakip hattı aynı anda oyala",
        "effects": {
          "trade": 1,
          "gdp": 0.1,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "growth",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_08",
    "ministry": "foreign",
    "title": "Uluslararası Kurumda Oy Kullanımı",
    "context": "Uluslararası kurumda kritik oy var. Blok baskısı ile egemenlik arasında denge lazım.",
    "options": [
      {
        "id": "A",
        "label": "Müttefikle aynı yönde oy ver",
        "text": "Müttefikle aynı yönde oy ver",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Çekimser kal",
        "text": "Çekimser kal",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Bağımsız/karşı oy",
        "text": "Bağımsız/karşı oy",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_09",
    "ministry": "foreign",
    "title": "Vize Rejimi & Serbest Dolaşım Krizi",
    "context": "Vize rejimi krizi büyüyor. Mütekabiliyet talebi halk desteğini etkiliyor.",
    "options": [
      {
        "id": "A",
        "label": "Mütekabiliyet uygula",
        "text": "Mütekabiliyet uygula",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Teknik heyetle ertele",
        "text": "Teknik heyetle ertele",
        "effects": {
          "trade": 0.8,
          "externalDebt": -1.5,
          "support": 0.5
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Seçici kolaylık iste",
        "text": "Seçici kolaylık iste",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_10",
    "ministry": "foreign",
    "title": "Savunma Sanayii İhracat Lisansı Engeli",
    "context": "Savunma ihracat lisansı engellendi. Yaptırım baskısı ve ticaret dengesi riski oluştu.",
    "options": [
      {
        "id": "A",
        "label": "Yerli alternatif + reklam",
        "text": "Yerli alternatif + reklam",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Siyasi lobiye yüklen",
        "text": "Siyasi lobiye yüklen",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Üçüncü ülkeye yönlendir",
        "text": "Üçüncü ülkeye yönlendir",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_11",
    "ministry": "foreign",
    "title": "Mülteci Geri Kabul Anlaşması Baskısı",
    "context": "Mülteci geri kabul anlaşması için baskı var. Dış borç desteği ile sosyal huzur çarpışıyor.",
    "options": [
      {
        "id": "A",
        "label": "Kapıları kapat / anlaşmayı askıya al",
        "text": "Kapıları kapat / anlaşmayı askıya al",
        "effects": {
          "support": 1.5,
          "trade": -0.9,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Mali paket karşılığı uzat",
        "text": "Mali paket karşılığı uzat",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Kota + denetim şartı",
        "text": "Kota + denetim şartı",
        "effects": {
          "support": 0.30000000000000004,
          "trade": 0.4,
          "domesticDebt": -0.6,
          "inflation": 0.3,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "reform",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_12",
    "ministry": "foreign",
    "title": "İstihbarat Sızıntısı: Gizli Protokol",
    "context": "Gizli protokol sızdırıldı. Usulsüzlük iddiası dış politikada güven kaybettiriyor.",
    "options": [
      {
        "id": "A",
        "label": "Yalanla + soruşturma aç",
        "text": "Yalanla + soruşturma aç",
        "effects": {
          "support": 1.7,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Taslak metindi de",
        "text": "Taslak metindi de",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7,
          "support": 0.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Bakanlığa faturayı kes",
        "text": "Bakanlığa faturayı kes",
        "effects": {
          "support": 0.30000000000000004,
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "reform",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_13",
    "ministry": "foreign",
    "title": "Küresel Zirvede Koltuk / Söz Hakkı Kavgası",
    "context": "Küresel zirvede söz hakkı kavgası çıktı. Protokol ve egemenlik imajı belirleyici.",
    "options": [
      {
        "id": "A",
        "label": "Kürsüde sert çıkış",
        "text": "Kürsüde sert çıkış",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Kuliste blok topla",
        "text": "Kuliste blok topla",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Zirve bildirisini imzalama",
        "text": "Zirve bildirisini imzalama",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_14",
    "ministry": "foreign",
    "title": "Yabancı Basında Karalama Kampanyası",
    "context": "Yabancı basında karalama kampanyası başladı. Kredi notu ve yatırım algısı etkilenebilir.",
    "options": [
      {
        "id": "A",
        "label": "Uluslararası PR bütçesi aç",
        "text": "Uluslararası PR bütçesi aç",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Yerli medya üzerinden yanıtla",
        "text": "Yerli medya üzerinden yanıtla",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Umursama",
        "text": "Umursama",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_15",
    "ministry": "foreign",
    "title": "Kriz Bölgesinden Tahliye Operasyonu",
    "context": "Kriz bölgesinden tahliye operasyonu gerekiyor. Protokol, güvenlik ve itibar sınanıyor.",
    "options": [
      {
        "id": "A",
        "label": "Hızlı hava/deniz köprüsü",
        "text": "Hızlı hava/deniz köprüsü",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "BM/STK ile ortak tahliye",
        "text": "BM/STK ile ortak tahliye",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Sadece diplomatik personel",
        "text": "Sadece diplomatik personel",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_16",
    "ministry": "foreign",
    "title": "İkili Serbest Ticaret Bölgesi Teklifi",
    "context": "İkili serbest ticaret bölgesi teklifi geldi. Ticaret dengesi ve yerli üretim baskı altında.",
    "options": [
      {
        "id": "A",
        "label": "Hemen imzala",
        "text": "Hemen imzala",
        "effects": {
          "support": 1,
          "trade": 0.3,
          "externalDebt": 0.2,
          "gdp": 0.1
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "İstisna listesiyle gir",
        "text": "İstisna listesiyle gir",
        "effects": {
          "trade": 1.4,
          "externalDebt": -0.7,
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
        "label": "Reddet",
        "text": "Reddet",
        "effects": {
          "trade": 1,
          "gdp": 0.1,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "growth",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_17",
    "ministry": "foreign",
    "title": "Tarihi Eser / Arşiv İadesi Talebi",
    "context": "Tarihi eser iadesi talebi diplomasi masasında. Protokol ve halk desteği etkilenir.",
    "options": [
      {
        "id": "A",
        "label": "Kültürel diplomasi kampanyası",
        "text": "Kültürel diplomasi kampanyası",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Ticaret masasına bağla",
        "text": "Ticaret masasına bağla",
        "effects": {
          "trade": 1.4,
          "externalDebt": -0.7,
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
        "label": "Sadece sembolik sergi",
        "text": "Sadece sembolik sergi",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_18",
    "ministry": "foreign",
    "title": "Siber Saldırı: Dış Kaynak Şüphesi",
    "context": "Siber saldırıda dış kaynak şüphesi var. Yaptırım/nota seçeneği egemenlik tartışması doğurur.",
    "options": [
      {
        "id": "A",
        "label": "Açık suçlama + misilleme",
        "text": "Açık suçlama + misilleme",
        "effects": {
          "support": 1.5,
          "trade": -0.9,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Teknik doğrulama bekle",
        "text": "Teknik doğrulama bekle",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Olayı küçült",
        "text": "Olayı küçült",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_19",
    "ministry": "foreign",
    "title": "Diaspora Seçmen / Lobby Gerilimi",
    "context": "Diaspora/lobi gerilimi dış ilişkileri gerdi. Protokol yönetimi ve oy desteği önemli.",
    "options": [
      {
        "id": "A",
        "label": "Doğrudan kampanya desteği",
        "text": "Doğrudan kampanya desteği",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Kültürel derneklerle sınırla",
        "text": "Kültürel derneklerle sınırla",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Mesafe koy",
        "text": "Mesafe koy",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  },
  {
    "id": "for_20",
    "ministry": "foreign",
    "title": "Yıl Sonu Dış Politika İncelemesi",
    "context": "Yıl sonu dış politika karnesi açıklanacak. Dış borç, yaptırım ve ittifak dengesi özetlenecek.",
    "options": [
      {
        "id": "A",
        "label": "Çok kutuplu denge raporu",
        "text": "Çok kutuplu denge raporu",
        "effects": {
          "support": 1,
          "trade": -0.3,
          "externalDebt": 0.2
        },
        "capital": 2,
        "baraj": 1,
        "tags": [
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Tek eksenli müttefiklik",
        "text": "Tek eksenli müttefiklik",
        "effects": {
          "trade": 0.8,
          "externalDebt": -0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Faturayı ekonomiye/içişlerine kes",
        "text": "Faturayı ekonomiye/içişlerine kes",
        "effects": {
          "trade": 0.4,
          "externalDebt": -0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ]
      }
    ]
  }
];
