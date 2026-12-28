export const TREASURY_CARDS = [
  {
    "id": "tre_01",
    "ministry": "treasury",
    "title": "Tahvil İhalesinde Faiz Baskısı",
    "context": "Tahvil ihalesinde faiz yükseldi; iç borç çevirme maliyeti artıyor. Merkez Bankası baskı altında.",
    "options": [
      {
        "id": "A",
        "label": "Faizi sert artır",
        "text": "Faizi sert artır",
        "effects": {
          "inflation": -1.5,
          "gdp": -0.4,
          "domesticDebt": -0.5,
          "support": -1,
          "externalDebt": 0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Faizi sabit tut",
        "text": "Faizi sabit tut",
        "effects": {
          "inflation": -0.4,
          "support": 1,
          "gdp": -0.2,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "İç borca yüklen",
        "text": "İç borca yüklen",
        "effects": {
          "inflation": -0.1,
          "support": 2,
          "domesticDebt": 1.5,
          "externalDebt": 0.6
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist"
        ],
        "delayed": {
          "inYears": 1,
          "label": "Faiz Baskısı",
          "effects": {
            "domesticDebt": 1.0,
            "inflation": 0.3
          },
          "baraj": -2
        }
      }
    ]
  },
  {
    "id": "tre_02",
    "ministry": "treasury",
    "title": "Dış Borç Taksit Vadesi",
    "context": "Dış borç taksiti geldi; rezervler sınırlı. Kredi notu ve cari açık riski masada.",
    "options": [
      {
        "id": "A",
        "label": "Yeni dış borçla kapat",
        "text": "Yeni dış borçla kapat",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.5,
          "support": -0.5,
          "externalDebt": 0.6,
          "trade": -0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "sovereignty"
        ],
        "delayed": {
          "inYears": 2,
          "label": "Dış Borç Takside",
          "effects": {
            "externalDebt": 1.0,
            "domesticDebt": 0.4
          },
          "baraj": -2
        }
      },
      {
        "id": "B",
        "label": "Rezervden öde",
        "text": "Rezervden öde",
        "effects": {
          "inflation": 0.2,
          "support": 1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Borç erteleme iste",
        "text": "Borç erteleme iste",
        "effects": {
          "inflation": 0.5,
          "support": 2.5,
          "domesticDebt": 1.5,
          "gdp": 0.2,
          "externalDebt": -0.2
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
    "id": "tre_03",
    "ministry": "treasury",
    "title": "Kayıt Dışı Ekonomi & Vergi Kaçağı",
    "context": "Kayıt dışı ekonomi büyüyor; vergi kaçağı bütçe açığını şişiriyor. Maliye denetim istiyor.",
    "options": [
      {
        "id": "A",
        "label": "Sert mali denetim",
        "text": "Sert mali denetim",
        "effects": {
          "inflation": -1,
          "gdp": -0.2,
          "domesticDebt": -1.4,
          "support": -0.7
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Vergi affı çıkar",
        "text": "Vergi affı çıkar",
        "effects": {
          "inflation": 0.1,
          "support": 1,
          "domesticDebt": -0.6
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Dijital ödeme zorunluluğu",
        "text": "Dijital ödeme zorunluluğu",
        "effects": {
          "inflation": 0.4,
          "support": 2.3,
          "domesticDebt": 0.6,
          "gdp": 0.2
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
    "id": "tre_04",
    "ministry": "treasury",
    "title": "Akaryakıt & Enerji Fiyat Şoku",
    "context": "Enerji fiyat şoku pumpaya yansıdı. ÖTV indirimi enflasyonu etkiler ama bütçe açığı doğurur.",
    "options": [
      {
        "id": "A",
        "label": "ÖTV'den vazgeç",
        "text": "ÖTV'den vazgeç",
        "effects": {
          "inflation": -0.8,
          "gdp": -0.2,
          "domesticDebt": -1.4,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Fiyatı halka yansıt",
        "text": "Fiyatı halka yansıt",
        "effects": {
          "inflation": 0.4,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Kademeli sübvansiyon",
        "text": "Kademeli sübvansiyon",
        "effects": {
          "inflation": 0.7,
          "support": 3,
          "domesticDebt": 1.8,
          "gdp": 0.2,
          "social": 0.3
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "welfare"
        ],
        "delayed": {
          "inYears": 1,
          "label": "Faiz Baskısı",
          "effects": {
            "domesticDebt": 1.2,
            "inflation": 0.4
          },
          "baraj": -2
        }
      }
    ]
  },
  {
    "id": "tre_05",
    "ministry": "treasury",
    "title": "Kira & Konut Balonu",
    "context": "Kira artışları sosyal huzuru bozdu. Konut balonu enflasyon ve halk desteği baskısı yaratıyor.",
    "options": [
      {
        "id": "A",
        "label": "Kira artış sınırı koy",
        "text": "Kira artış sınırı koy",
        "effects": {
          "inflation": -0.7,
          "gdp": -0.2,
          "domesticDebt": -0.8,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Sosyal konut projesi",
        "text": "Sosyal konut projesi",
        "effects": {
          "inflation": 0.4,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Boş eve ek vergi",
        "text": "Boş eve ek vergi",
        "effects": {
          "inflation": 0.6,
          "support": 2,
          "domesticDebt": 0.6,
          "gdp": 0.2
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
    "id": "tre_06",
    "ministry": "treasury",
    "title": "Asgari Ücret Pazarlığı",
    "context": "Asgari ücret komisyonu kilitlendi. Enflasyon, sosyal huzur ve bütçe dengesi çarpışıyor.",
    "options": [
      {
        "id": "A",
        "label": "Yüksek zam",
        "text": "Yüksek zam",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.1,
          "domesticDebt": -0.2,
          "social": 0.3,
          "trade": 0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Enflasyon altı zam",
        "text": "Enflasyon altı zam",
        "effects": {
          "inflation": 0.4,
          "support": 2,
          "social": 0.3,
          "domesticDebt": 0.6,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform",
          "welfare"
        ]
      },
      {
        "id": "C",
        "label": "İşverene vergi teşvikiyle orta zam",
        "text": "İşverene vergi teşvikiyle orta zam",
        "effects": {
          "inflation": 0.4,
          "support": 3,
          "domesticDebt": 1.2,
          "gdp": 0.3,
          "social": 0.3,
          "trade": 0.6
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "welfare"
        ]
      }
    ]
  },
  {
    "id": "tre_07",
    "ministry": "treasury",
    "title": "Merkez Bankası Başkanı ile Çatlak",
    "context": "Merkez Bankası başkanı ile saray arasında faiz çatlağı büyüdü. Kredi notu tehlikede.",
    "options": [
      {
        "id": "A",
        "label": "Başkanı görevden al",
        "text": "Başkanı görevden al",
        "effects": {
          "inflation": -1.5,
          "gdp": -0.4,
          "domesticDebt": -0.8,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Bağımsızlığa saygı duy",
        "text": "Bağımsızlığa saygı duy",
        "effects": {
          "inflation": -0.4,
          "support": 1,
          "gdp": -0.2
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Kapalı kapı uzlaşısı",
        "text": "Kapalı kapı uzlaşısı",
        "effects": {
          "inflation": 0.3,
          "support": 3,
          "domesticDebt": 1.2,
          "social": 0.8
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
    "id": "tre_08",
    "ministry": "treasury",
    "title": "Cari Açık Patlaması",
    "context": "Cari açık patladı; ithalat faturası döviz yutuyor. Dış borç ve ticaret dengesi alarm veriyor.",
    "options": [
      {
        "id": "A",
        "label": "İthalata ek gümrük",
        "text": "İthalata ek gümrük",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.1,
          "domesticDebt": -0.8,
          "support": -1,
          "trade": 0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "İhracatçıya ucuz kredi",
        "text": "İhracatçıya ucuz kredi",
        "effects": {
          "inflation": 0.2,
          "support": 1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Lüks tüketime özel vergi",
        "text": "Lüks tüketime özel vergi",
        "effects": {
          "inflation": 0.4,
          "support": 2,
          "domesticDebt": 0.6,
          "gdp": 0.2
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
    "id": "tre_09",
    "ministry": "treasury",
    "title": "Kripto & Dijital Varlık Düzenlemesi",
    "context": "Kripto piyasasında hareketlilik var. Kayıt dışı akış ve maliye denetimi gündemde.",
    "options": [
      {
        "id": "A",
        "label": "Yüksek işlem vergisi",
        "text": "Yüksek işlem vergisi",
        "effects": {
          "inflation": -1,
          "gdp": -0.2,
          "domesticDebt": -1.4,
          "support": -0.7
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Tamamen serbest bırak",
        "text": "Tamamen serbest bırak",
        "effects": {
          "inflation": 0.2,
          "support": 1.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform",
          "populist"
        ]
      },
      {
        "id": "C",
        "label": "Lisans + düşük vergi",
        "text": "Lisans + düşük vergi",
        "effects": {
          "inflation": 0.4,
          "support": 2.3,
          "domesticDebt": 0.6,
          "gdp": 0.2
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
    "id": "tre_10",
    "ministry": "treasury",
    "title": "Kamu Personeli & Emekli İkramiyesi",
    "context": "Kamu personeli ve emekliler ikramiye bekliyor. Bütçe açığı ile halk desteği karşı karşıya.",
    "options": [
      {
        "id": "A",
        "label": "Seçim öncesi bol ikramiye",
        "text": "Seçim öncesi bol ikramiye",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.2,
          "social": 0.3
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Sadece enflasyon farkı",
        "text": "Sadece enflasyon farkı",
        "effects": {
          "inflation": 0.4,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Erken emeklilik paketi",
        "text": "Erken emeklilik paketi",
        "effects": {
          "inflation": 0.5,
          "support": 2,
          "domesticDebt": 1.2,
          "gdp": 0.2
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
    "id": "tre_11",
    "ministry": "treasury",
    "title": "Kredi Kartı & Tüketici Borcu Dalgası",
    "context": "Kredi kartı borcu dalgası aileleri sıkıştırıyor. İç borç ve sosyal huzur baskısı artıyor.",
    "options": [
      {
        "id": "A",
        "label": "Borç yapılandırma + faiz indirimi",
        "text": "Borç yapılandırma + faiz indirimi",
        "effects": {
          "inflation": -1.5,
          "gdp": -0.4,
          "domesticDebt": -0.5,
          "support": -0.5,
          "externalDebt": -0.2
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Taksit ve limit kısıtı",
        "text": "Taksit ve limit kısıtı",
        "effects": {
          "inflation": 0.2,
          "support": 1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Hiç karışma",
        "text": "Hiç karışma",
        "effects": {
          "inflation": 0.5,
          "support": 2,
          "domesticDebt": 1.5,
          "gdp": 0.2,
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
    "id": "tre_12",
    "ministry": "treasury",
    "title": "Servet Vergisi Tartışması",
    "context": "Servet vergisi tartışması sınıfsal gerilim yarattı. Maliye geliri ile yatırım iklimi çarpışıyor.",
    "options": [
      {
        "id": "A",
        "label": "Tek seferlik servet vergisi",
        "text": "Tek seferlik servet vergisi",
        "effects": {
          "inflation": -1,
          "gdp": -0.2,
          "domesticDebt": -1.4,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Lüks mülk/yat vergisini artır",
        "text": "Lüks mülk/yat vergisini artır",
        "effects": {
          "inflation": 0.1,
          "support": 1,
          "domesticDebt": -0.6
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Reddet",
        "text": "Reddet",
        "effects": {
          "inflation": 0.4,
          "support": 2,
          "domesticDebt": 0.6,
          "gdp": 0.2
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
    "id": "tre_13",
    "ministry": "treasury",
    "title": "Tarımsal Kuraklık & Gıda Enflasyonu",
    "context": "Kuraklık gıda fiyatlarını vurdu; enflasyon yükseliyor. Sübvansiyon ve ithalat seçeneği masada.",
    "options": [
      {
        "id": "A",
        "label": "Gümrüksüz gıda ithalatı",
        "text": "Gümrüksüz gıda ithalatı",
        "effects": {
          "inflation": -0.7,
          "gdp": -0.1,
          "domesticDebt": -0.8,
          "support": -1,
          "trade": 0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Çiftçiye mazot/gübre desteği",
        "text": "Çiftçiye mazot/gübre desteği",
        "effects": {
          "inflation": 0.4,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Zincir marketlere tavan fiyat",
        "text": "Zincir marketlere tavan fiyat",
        "effects": {
          "inflation": 0.7,
          "support": 2,
          "domesticDebt": 1.2,
          "gdp": 0.2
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
    "id": "tre_14",
    "ministry": "treasury",
    "title": "Uluslararası Kredi Notu Düşüşü",
    "context": "Uluslararası kredi notu düşüş sinyali verdi. Dış borç faizi ve stand-by baskısı arttı.",
    "options": [
      {
        "id": "A",
        "label": "Kemer sıkma programı açıkla",
        "text": "Kemer sıkma programı açıkla",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.5,
          "support": -1,
          "externalDebt": 0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Derecelendirme kuruluşuna sert çık",
        "text": "Derecelendirme kuruluşuna sert çık",
        "effects": {
          "inflation": 0.2,
          "support": 1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Varlık fonu satışı",
        "text": "Varlık fonu satışı",
        "effects": {
          "inflation": 0.5,
          "support": 2,
          "domesticDebt": 1.5,
          "gdp": 0.2,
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
    "id": "tre_15",
    "ministry": "treasury",
    "title": "Stratejik Fabrika / Telekom Özelleştirmesi",
    "context": "Stratejik fabrika/telekom özelleştirmesi gündemde. Bütçe açığı ve egemenlik tartışılıyor.",
    "options": [
      {
        "id": "A",
        "label": "Yabancı sermayeye sat",
        "text": "Yabancı sermayeye sat",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.8,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Yerli konsorsiyuma devret",
        "text": "Yerli konsorsiyuma devret",
        "effects": {
          "inflation": 0.2,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Devlette tut + modernize et",
        "text": "Devlette tut + modernize et",
        "effects": {
          "inflation": 0.5,
          "support": 2,
          "domesticDebt": 1.2,
          "gdp": 0.2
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
    "id": "tre_16",
    "ministry": "treasury",
    "title": "Döviz Korumalı Mevduat / Kur Garantisi",
    "context": "Döviz korumalı mevduat yükü büyüyor. Kur garantisi bütçe ve enflasyon riskini taşıyor.",
    "options": [
      {
        "id": "A",
        "label": "Kur garantisi ver",
        "text": "Kur garantisi ver",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.8,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Dalgalı kura bırak",
        "text": "Dalgalı kura bırak",
        "effects": {
          "inflation": 0.2,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Sadece ihracatçıya özel destek",
        "text": "Sadece ihracatçıya özel destek",
        "effects": {
          "inflation": 0.5,
          "support": 3,
          "domesticDebt": 1.8,
          "gdp": 0.3,
          "social": 0.3,
          "trade": 0.6
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "welfare"
        ]
      }
    ]
  },
  {
    "id": "tre_17",
    "ministry": "treasury",
    "title": "Turizm Gelirlerinde Ani Düşüş",
    "context": "Turizm gelirleri düştü; cari açık büyüyebilir. Döviz girişi için hızlı paket lazım.",
    "options": [
      {
        "id": "A",
        "label": "Otel ve turizm sektörüne vergi indirimi",
        "text": "Otel ve turizm sektörüne vergi indirimi",
        "effects": {
          "inflation": -1,
          "gdp": -0.2,
          "domesticDebt": -1.4,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Agresif tanıtım bütçesi",
        "text": "Agresif tanıtım bütçesi",
        "effects": {
          "inflation": 0.2,
          "support": 1
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "İç turizmi teşvik/tatil kredisi",
        "text": "İç turizmi teşvik/tatil kredisi",
        "effects": {
          "inflation": 0.5,
          "support": 2,
          "domesticDebt": 1.5,
          "gdp": 0.2,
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
    "id": "tre_18",
    "ministry": "treasury",
    "title": "Büyük Altyapı İhalesi (Köprü / Hızlı Tren)",
    "context": "Büyük altyapı ihalesi geliyor: köprü/hızlı tren. YİD modeli iç borç ve istihdamı etkileyecek.",
    "options": [
      {
        "id": "A",
        "label": "Yap-İşlet-Devret",
        "text": "Yap-İşlet-Devret",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.8,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Öz kaynak / dış krediyle devlet yapsın",
        "text": "Öz kaynak / dış krediyle devlet yapsın",
        "effects": {
          "inflation": 0.2,
          "support": 1,
          "externalDebt": 0.6,
          "domesticDebt": 0.3
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Projeyi 2 yıl ertele",
        "text": "Projeyi 2 yıl ertele",
        "effects": {
          "inflation": 0.5,
          "support": 2.5,
          "domesticDebt": 1.2,
          "gdp": 0.2,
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
    "id": "tre_19",
    "ministry": "treasury",
    "title": "Kurumsal Şirketlerin Kâr Transferi",
    "context": "Kurumsal şirketler kâr transfer ediyor; döviz çıkışı artıyor. Maliye ve cari açık baskısı var.",
    "options": [
      {
        "id": "A",
        "label": "Ek kurumlar vergisi",
        "text": "Ek kurumlar vergisi",
        "effects": {
          "inflation": -1,
          "gdp": -0.2,
          "domesticDebt": -1.4,
          "support": -1
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Yatırım şartlı vergi muafiyeti",
        "text": "Yatırım şartlı vergi muafiyeti",
        "effects": {
          "inflation": 0.1,
          "support": 1,
          "domesticDebt": -0.6
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform"
        ]
      },
      {
        "id": "C",
        "label": "Sıkı kambiyo denetimi",
        "text": "Sıkı kambiyo denetimi",
        "effects": {
          "inflation": -0.2,
          "support": 2.3,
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
    "id": "tre_20",
    "ministry": "treasury",
    "title": "Yıl Sonu Bütçe Açığı Kapatma",
    "context": "Yıl sonu bütçe açığı kapatılmalı. Vergi, kesinti veya yeni iç borç seçenekleri masada.",
    "options": [
      {
        "id": "A",
        "label": "Her bakanlık bütçesini %10 kes",
        "text": "Her bakanlık bütçesini %10 kes",
        "effects": {
          "inflation": -0.9,
          "gdp": -0.2,
          "domesticDebt": -0.8,
          "support": -0.5,
          "trade": -0.6
        },
        "capital": 1,
        "baraj": 2,
        "tags": [
          "discipline",
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Yeni dolaylı vergiler",
        "text": "Yeni dolaylı vergiler",
        "effects": {
          "inflation": 0.1,
          "support": 1.5,
          "domesticDebt": -0.6,
          "trade": -0.6
        },
        "capital": 1,
        "baraj": 0,
        "tags": [
          "reform",
          "discipline"
        ]
      },
      {
        "id": "C",
        "label": "Ek bütçe çıkarıp borçlan",
        "text": "Ek bütçe çıkarıp borçlan",
        "effects": {
          "inflation": 0.5,
          "support": 2.5,
          "domesticDebt": 1.5,
          "gdp": 0.2,
          "externalDebt": 0.6,
          "trade": -0.6
        },
        "capital": 2,
        "baraj": -3,
        "tags": [
          "populist",
          "sovereignty"
        ]
      }
    ]
  }
];
