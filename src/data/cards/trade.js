export const TRADE_CARDS = [
  {
    "id": "trd_01",
    "ministry": "trade",
    "title": "Liman Konteyner Yığılması & Gümrük Kuyruğu",
    "context": "Liman konteyner yığılması ihracatı aksattı. Demuraj maliyeti ve ticaret dengesi zarar görüyor.",
    "options": [
      {
        "id": "A",
        "label": "Ek vardiya + geçici muafiyet",
        "text": "Ek vardiya + geçici muafiyet",
        "effects": {
          "gdp": 0.4,
          "trade": 1.8,
          "domesticDebt": 0.6,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "growth",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Öncelik listesi",
        "text": "Öncelik listesi",
        "effects": {
          "trade": 1.6,
          "education": 1,
          "gdp": 0.2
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
        "label": "Mevcut sırayı koru",
        "text": "Mevcut sırayı koru",
        "effects": {
          "support": 1,
          "social": 1,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "growth"
        ],
        "delayed": {
                  "inYears": 1,
                  "label": "Tedarik Zinciri Faturası",
                  "effects": {
                            "trade": -0.5,
                            "inflation": 0.2
                  },
                  "baraj": -1
        }
      }
    ]
  },
  {
    "id": "trd_02",
    "ministry": "trade",
    "title": "Yerli Otomotiv / Beyaz Eşya Tedarik Krizi",
    "context": "Otomotiv/beyaz eşya tedarik krizi üretimi durdurdu. GSYH ve ticaret dengesi riskte.",
    "options": [
      {
        "id": "A",
        "label": "Parça ithalatına geçici vergi indirimi",
        "text": "Parça ithalatına geçici vergi indirimi",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Yerli yan sanayi fonu",
        "text": "Yerli yan sanayi fonu",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "İhracat kotasını kıs",
        "text": "İhracat kotasını kıs",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_03",
    "ministry": "trade",
    "title": "Büyük Sanayi Bölgesinde Elektrik Kesintisi",
    "context": "Sanayi bölgesinde elektrik kesintisi üretimi vurdu. Sübvansiyon mu, kesinti mi?",
    "options": [
      {
        "id": "A",
        "label": "Sanayiye öncelik, konutu kıs",
        "text": "Sanayiye öncelik, konutu kıs",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Acil jeneratör/LNG alımı",
        "text": "Acil jeneratör/LNG alımı",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Dönüşümlü vardiya",
        "text": "Dönüşümlü vardiya",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_04",
    "ministry": "trade",
    "title": "Tekstil & Hazır Giyim Sipariş Kaybı",
    "context": "Tekstil sipariş kaybı işsizliği artırabilir. İhracat desteği ve sosyal huzur gündemde.",
    "options": [
      {
        "id": "A",
        "label": "Asgari işçilik desteği",
        "text": "Asgari işçilik desteği",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Yeni pazar/fuar bütçesi",
        "text": "Yeni pazar/fuar bütçesi",
        "effects": {
          "trade": 1.6,
          "education": 1,
          "gdp": 0.2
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
        "label": "Piyasaya bırak",
        "text": "Piyasaya bırak",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_05",
    "ministry": "trade",
    "title": "Gümrük Duvarı & Karşı Misilleme",
    "context": "Gümrük duvarına karşı misilleme ihtimali var. Yaptırım sarmalı ticaret dengesini etkiler.",
    "options": [
      {
        "id": "A",
        "label": "Gümrüğü %25 artır",
        "text": "Gümrüğü %25 artır",
        "effects": {
          "gdp": 0.4,
          "trade": 1.2,
          "domesticDebt": 0.6,
          "support": 0.5
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth",
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Seçici kalemlerde anlaş",
        "text": "Seçici kalemlerde anlaş",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.2,
          "support": 0.5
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
        "label": "Geri adım at",
        "text": "Geri adım at",
        "effects": {
          "support": 2.5,
          "social": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "growth"
        ]
      }
    ]
  },
  {
    "id": "trd_06",
    "ministry": "trade",
    "title": "Organize Sanayi Bölgesi (OSB) Arsa Tahsisi",
    "context": "OSB arsa tahsisinde imtiyaz tartışması çıktı. İhale şeffaflığı ve yatırım dengesi lazım.",
    "options": [
      {
        "id": "A",
        "label": "Stratejik yatırımcıya bedelsiz/ucuz",
        "text": "Stratejik yatırımcıya bedelsiz/ucuz",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Açık ihale",
        "text": "Açık ihale",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Kooperatif/KOBİ parseli",
        "text": "Kooperatif/KOBİ parseli",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_07",
    "ministry": "trade",
    "title": "Fındık / Tarım Ürünü İhracatında Aflatoksin / Standart Krizi",
    "context": "Fındık/tarım ihracatında aflatoksin krizi patladı. Standart reformu ticaret dengesini kurtarabilir.",
    "options": [
      {
        "id": "A",
        "label": "Devlet alım garantisi + depolama",
        "text": "Devlet alım garantisi + depolama",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "growth",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Laboratuvar/paketleme reformu",
        "text": "Laboratuvar/paketleme reformu",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1,
          "support": 0.3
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
        "label": "İhracatçıyı tek başına bırak",
        "text": "İhracatçıyı tek başına bırak",
        "effects": {
          "support": 1,
          "social": 1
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
    "id": "trd_08",
    "ministry": "trade",
    "title": "E-Ticaret & Yurt Dışı Kargo Sınırı",
    "context": "E-ticaret kargo sınırı yerli esnafı etkiliyor. Kayıt dışı satış ve vergi dengesi masada.",
    "options": [
      {
        "id": "A",
        "label": "Gümrüksüz limiti sıfırla",
        "text": "Gümrüksüz limiti sıfırla",
        "effects": {
          "gdp": 0.4,
          "trade": 1.8,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Kademeli vergi + yerli vitrin",
        "text": "Kademeli vergi + yerli vitrin",
        "effects": {
          "trade": 1.6,
          "education": 1,
          "gdp": 0.2,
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
        "label": "Dokunma",
        "text": "Dokunma",
        "effects": {
          "support": 2,
          "social": 1,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "growth"
        ]
      }
    ]
  },
  {
    "id": "trd_09",
    "ministry": "trade",
    "title": "Savunma & Çift Kullanımlı Teknoloji Lisansı",
    "context": "Çift kullanımlı teknoloji ihracat lisansı tartışmalı. Egemenlik ile ticaret dengesi karşı karşıya.",
    "options": [
      {
        "id": "A",
        "label": "Yerli konsorsiyuma devret",
        "text": "Yerli konsorsiyuma devret",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Ortak girişim izni",
        "text": "Ortak girişim izni",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "İhracatı dondur",
        "text": "İhracatı dondur",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_10",
    "ministry": "trade",
    "title": "Serbest Bölge Vergi Avantajı Tartışması",
    "context": "Serbest bölgede vergi avantajı tartışılıyor. Yatırım, istihdam ve maliye dengesi lazım.",
    "options": [
      {
        "id": "A",
        "label": "Avantajı koru",
        "text": "Avantajı koru",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "inflation": -0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Kaldır / daralt",
        "text": "Kaldır / daralt",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1,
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
        "label": "Ar-Ge şartına bağla",
        "text": "Ar-Ge şartına bağla",
        "effects": {
          "support": 2,
          "social": 1,
          "domesticDebt": -0.6,
          "inflation": 0.3,
          "education": 0.8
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
    "id": "trd_11",
    "ministry": "trade",
    "title": "Çimento & İnşaat Malzemesi Kartel Şüphesi",
    "context": "Çimento kartel şüphesi fiyatları şişirdi. Enflasyon ve usulsüzlük riski birleşti.",
    "options": [
      {
        "id": "A",
        "label": "Rekor ceza + ithalat kapısı",
        "text": "Rekor ceza + ithalat kapısı",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Fiyat takip kurulu",
        "text": "Fiyat takip kurulu",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1,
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
        "label": "Kamu ihalelerinden men",
        "text": "Kamu ihalelerinden men",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_12",
    "ministry": "trade",
    "title": "Nadir Element / Maden Ruhsatı Krizi",
    "context": "Nadir maden ruhsatı için baskı var. Çevre, imtiyaz ve ihracat geliri dengesi aranıyor.",
    "options": [
      {
        "id": "A",
        "label": "Hızlı ruhsat ver",
        "text": "Hızlı ruhsat ver",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "ÇED + yerel pay modeli",
        "text": "ÇED + yerel pay modeli",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Moratoryum ilan et",
        "text": "Moratoryum ilan et",
        "effects": {
          "support": 2,
          "social": 1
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
    "id": "trd_13",
    "ministry": "trade",
    "title": "Soğuk Zincir & Gıda Lojistiği Çöküşü",
    "context": "Soğuk zincir çöküşü gıda israfına yol açtı. Enflasyon ve ticaret dengesi etkilenir.",
    "options": [
      {
        "id": "A",
        "label": "Acil taşıma sübvansiyonu",
        "text": "Acil taşıma sübvansiyonu",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 1.2,
          "support": 1,
          "social": 0.3,
          "inflation": 0.2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth",
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Denetim + lisans zorunluluğu",
        "text": "Denetim + lisans zorunluluğu",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1,
          "domesticDebt": -0.6,
          "inflation": 0.1,
          "support": 0.3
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
        "label": "İthalatla kapat",
        "text": "İthalatla kapat",
        "effects": {
          "support": 2.5,
          "social": 1,
          "trade": -0.6,
          "inflation": 0.6
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "sovereignty"
        ]
      }
    ]
  },
  {
    "id": "trd_14",
    "ministry": "trade",
    "title": "Marka Taklidi & Sahte Ürün Baskını",
    "context": "Sahte ürün baskını markaları sarstı. Kayıt dışı üretim ve ihracat itibarı gündemde.",
    "options": [
      {
        "id": "A",
        "label": "Sıfır tolerans / toplu imha",
        "text": "Sıfır tolerans / toplu imha",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6,
          "social": -0.8,
          "support": -0.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth",
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Marka tescil kampanyası",
        "text": "Marka tescil kampanyası",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1,
          "social": -0.8,
          "support": -0.3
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
        "label": "Sadece sınırda önlem",
        "text": "Sadece sınırda önlem",
        "effects": {
          "support": 1.7,
          "social": 0.2
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "order"
        ]
      }
    ]
  },
  {
    "id": "trd_15",
    "ministry": "trade",
    "title": "Yabancı Zincir Market / AVM Genişlemesi",
    "context": "Yabancı AVM genişlemesi esnafı tedirgin etti. Rekabet, istihdam ve sosyal huzur dengesi lazım.",
    "options": [
      {
        "id": "A",
        "label": "Mesafe & kota sınırı",
        "text": "Mesafe & kota sınırı",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "growth",
          "populist"
        ]
      },
      {
        "id": "B",
        "label": "Yerli tedarik kotası",
        "text": "Yerli tedarik kotası",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Tam serbesti",
        "text": "Tam serbesti",
        "effects": {
          "support": 1,
          "social": 1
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
    "id": "trd_16",
    "ministry": "trade",
    "title": "Denizcilik & Navlun Fiyat Sıçraması",
    "context": "Navlun fiyatları sıçradı; ihracat maliyeti arttı. Ticaret dengesi ve enflasyon baskı altında.",
    "options": [
      {
        "id": "A",
        "label": "Milli filo desteği",
        "text": "Milli filo desteği",
        "effects": {
          "gdp": 0.4,
          "trade": 1.8,
          "domesticDebt": 0.6,
          "inflation": 0.2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Alternatif kara/demiryolu koridoru",
        "text": "Alternatif kara/demiryolu koridoru",
        "effects": {
          "trade": 1.6,
          "education": 1,
          "gdp": 0.2,
          "inflation": 0.2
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
        "label": "Kurumları sıkıştır",
        "text": "Kurumları sıkıştır",
        "effects": {
          "support": 2,
          "social": 1,
          "trade": 0.6,
          "gdp": -0.1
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
    "id": "trd_17",
    "ministry": "trade",
    "title": "İhracatçı Kredi Limitlerinin Daralması",
    "context": "İhracatçı kredi limiti daraldı. Sübvansiyon/faiz desteği üretimi tutabilir.",
    "options": [
      {
        "id": "A",
        "label": "Hazine kefaleti aç",
        "text": "Hazine kefaleti aç",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.9,
          "externalDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Sektör seçimi yap",
        "text": "Sektör seçimi yap",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Faiz desteği ver",
        "text": "Faiz desteği ver",
        "effects": {
          "support": 2,
          "social": 1,
          "inflation": -0.2,
          "gdp": -0.2,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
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
    "id": "trd_18",
    "ministry": "trade",
    "title": "Yerli Yazılım & Veri Yerelleştirme Zorunluluğu",
    "context": "Yerli yazılım ve veri yerelleştirme talebi geldi. Reform, maliyet ve egemenlik tartışılıyor.",
    "options": [
      {
        "id": "A",
        "label": "Sert yerelleştirme",
        "text": "Sert yerelleştirme",
        "effects": {
          "gdp": 0.3,
          "trade": 1.2,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Kamu ihalelerinde öncelik",
        "text": "Kamu ihalelerinde öncelik",
        "effects": {
          "trade": 1,
          "education": 1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Ertele",
        "text": "Ertele",
        "effects": {
          "support": 2.5,
          "social": 1,
          "externalDebt": -0.8
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "reform"
        ]
      }
    ]
  },
  {
    "id": "trd_19",
    "ministry": "trade",
    "title": "Bölgesel Fuar & Ticaret Heyeti Skandalı",
    "context": "Fuar heyetinde usulsüzlük iddiası çıktı. İhale/harcama şeffaflığı halk desteğini etkiler.",
    "options": [
      {
        "id": "A",
        "label": "Hesap ver / şeffaf rapor",
        "text": "Hesap ver / şeffaf rapor",
        "effects": {
          "gdp": 0.4,
          "trade": 1.8,
          "domesticDebt": 0.6,
          "support": 0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Heyeti görevden al",
        "text": "Heyeti görevden al",
        "effects": {
          "trade": 1.6,
          "education": 1,
          "gdp": 0.2,
          "support": 0.4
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
        "label": "Başarılı temas de",
        "text": "Başarılı temas de",
        "effects": {
          "support": 2.4,
          "social": 1,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist",
          "growth"
        ]
      }
    ]
  },
  {
    "id": "trd_20",
    "ministry": "trade",
    "title": "Yıl Sonu Sanayi & Ticaret Karnesi",
    "context": "Yıl sonu sanayi karnesi açıklanacak. İhracat, GSYH ve ticaret dengesi vurgusu seçilecek.",
    "options": [
      {
        "id": "A",
        "label": "İhracat rekoru vurgusu",
        "text": "İhracat rekoru vurgusu",
        "effects": {
          "gdp": 0.4,
          "trade": 1.8,
          "domesticDebt": 0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Yerli üretim seferberliği",
        "text": "Yerli üretim seferberliği",
        "effects": {
          "trade": 1.6,
          "education": 1,
          "gdp": 0.2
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
        "label": "Sorumluluğu faiz/kura yık",
        "text": "Sorumluluğu faiz/kura yık",
        "effects": {
          "support": 2,
          "social": 1,
          "trade": 0.6,
          "inflation": -0.2,
          "gdp": -0.1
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
