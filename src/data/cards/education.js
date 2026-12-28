export const EDUCATION_CARDS = [
  {
    "id": "edu_01",
    "ministry": "education",
    "title": "Üniversite Harç & Yurt Krizi",
    "context": "Üniversite harç ve yurt krizi büyüdü. Eğitim & verimlilik ile sosyal huzur baskı altında.",
    "options": [
      {
        "id": "A",
        "label": "Yurt kapasitesini artır + burs zammı",
        "text": "Yurt kapasitesini artır + burs zammı",
        "effects": {
          "education": 3,
          "social": 1.3,
          "domesticDebt": 1.6,
          "support": 2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Özel yurtlara tavan fiyat",
        "text": "Özel yurtlara tavan fiyat",
        "effects": {
          "education": 2,
          "domesticDebt": 0.3,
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
        "label": "Harç/kredi sistemine dön",
        "text": "Harç/kredi sistemine dön",
        "effects": {
          "social": -1,
          "domesticDebt": -0.2,
          "externalDebt": 0.6,
          "education": 1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "populist"
        ],
        "delayed": {
                  "inYears": 1,
                  "label": "Program Maliyeti",
                  "effects": {
                            "domesticDebt": 0.6,
                            "inflation": 0.2
                  },
                  "baraj": -1
        }
      }
    ]
  },
  {
    "id": "edu_02",
    "ministry": "education",
    "title": "Müfredat & Ders Saati Reformu",
    "context": "Müfredat reformu tartışılıyor. Eğitim & verimlilik ve beyin göçü riski masada.",
    "options": [
      {
        "id": "A",
        "label": "Bilim/teknoloji ağırlıklı yeni müfredat",
        "text": "Bilim/teknoloji ağırlıklı yeni müfredat",
        "effects": {
          "education": 3,
          "social": 1,
          "domesticDebt": 1,
          "support": 1.3
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Mevcut programı koru",
        "text": "Mevcut programı koru",
        "effects": {
          "education": 2,
          "domesticDebt": 0.3,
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
        "label": "Mesleki eğitimi öne al",
        "text": "Mesleki eğitimi öne al",
        "effects": {
          "social": -1,
          "support": 0.30000000000000004,
          "domesticDebt": -0.5,
          "education": 1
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
    "id": "edu_03",
    "ministry": "education",
    "title": "Öğretmen Atama & Maaş Pazarlığı",
    "context": "Öğretmen atama/maaş pazarlığı sertleşti. Eğitim kalitesi ve bütçe açığı çarpışıyor.",
    "options": [
      {
        "id": "A",
        "label": "Geniş atama + ek zam",
        "text": "Geniş atama + ek zam",
        "effects": {
          "education": 3,
          "social": 1.3,
          "domesticDebt": 1.6,
          "support": 2,
          "trade": 0.6,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare",
          "growth"
        ]
      },
      {
        "id": "B",
        "label": "Sözleşmeli/performans modeli",
        "text": "Sözleşmeli/performans modeli",
        "effects": {
          "education": 2,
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
        "label": "Emeklilik/kadro kaydırması",
        "text": "Emeklilik/kadro kaydırması",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "trade": 0.6,
          "gdp": 0.1,
          "education": 1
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
    "id": "edu_04",
    "ministry": "education",
    "title": "Beyin Göçü & Doktor/Mühendis Çıkışı",
    "context": "Beyin göçü hızlandı; doktor ve mühendis çıkışı artıyor. Eğitim & verimlilik alarm veriyor.",
    "options": [
      {
        "id": "A",
        "label": "Vergi indirimi + yüksek maaş paketi",
        "text": "Vergi indirimi + yüksek maaş paketi",
        "effects": {
          "education": 2.7,
          "social": 1,
          "domesticDebt": 0.4,
          "support": 1,
          "inflation": -0.1,
          "gdp": 0.1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare",
          "discipline"
        ]
      },
      {
        "id": "B",
        "label": "Zorunlu hizmet şartı",
        "text": "Zorunlu hizmet şartı",
        "effects": {
          "education": 1.7,
          "domesticDebt": 0.3,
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
        "label": "Serbest bırak, yurtdışı ağı kur",
        "text": "Serbest bırak, yurtdışı ağı kur",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.7,
          "gdp": 0.1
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
    "id": "edu_05",
    "ministry": "education",
    "title": "Devlet Hastanelerinde Randevu Kuyruğu",
    "context": "Devlet hastanelerinde randevu kuyruğu uzadı. Sosyal huzur ve halk desteği düşebilir.",
    "options": [
      {
        "id": "A",
        "label": "Yeni şehir hastanesi / ek bütçe",
        "text": "Yeni şehir hastanesi / ek bütçe",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Özel hastaneden hizmet alımı",
        "text": "Özel hastaneden hizmet alımı",
        "effects": {
          "education": 1.2,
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
        "label": "Mesai dışı/vardiya sistemi",
        "text": "Mesai dışı/vardiya sistemi",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_06",
    "ministry": "education",
    "title": "İlaç & Tıbbi Malzeme Kur Krizi",
    "context": "İlaç kur krizi eczaneleri vurdu. Enflasyon, bütçe ve sağlık erişimi dengesi lazım.",
    "options": [
      {
        "id": "A",
        "label": "İlaç kurunu güncelle",
        "text": "İlaç kurunu güncelle",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Yerli ilaç teşviki",
        "text": "Yerli ilaç teşviki",
        "effects": {
          "education": 1.2,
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
        "label": "Sabit kuru koru",
        "text": "Sabit kuru koru",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_07",
    "ministry": "education",
    "title": "Okul Öncesi / Kreş & Kadın İstihdamı",
    "context": "Kreş açığı kadın istihdamını frenliyor. Eğitim & verimlilik ile demografi etkileniyor.",
    "options": [
      {
        "id": "A",
        "label": "Her mahalleye ücretsiz kreş",
        "text": "Her mahalleye ücretsiz kreş",
        "effects": {
          "education": 2.2,
          "social": 1.3,
          "domesticDebt": 1.6,
          "support": 2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "İşverenlere vergi muafiyeti",
        "text": "İşverenlere vergi muafiyeti",
        "effects": {
          "education": 1.2,
          "social": 0.3,
          "domesticDebt": 0.3,
          "support": 1,
          "inflation": -0.1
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
        "label": "Ertele",
        "text": "Ertele",
        "effects": {
          "social": -0.7,
          "support": 1.5,
          "domesticDebt": 0.1,
          "externalDebt": -0.8,
          "education": 0.2
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "welfare",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "edu_08",
    "ministry": "education",
    "title": "Emeklilik Yaşı & Prim Dengesi",
    "context": "Emeklilik yaşı/prim dengesi bozuldu. Aktüerya açığı bütçe ve sosyal huzuru tehdit ediyor.",
    "options": [
      {
        "id": "A",
        "label": "Erken emeklilik kapısını aç",
        "text": "Erken emeklilik kapısını aç",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Kademeli yaş artışı",
        "text": "Kademeli yaş artışı",
        "effects": {
          "education": 1.2,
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
        "label": "Tamamlayıcı emeklilik zorunluluğu",
        "text": "Tamamlayıcı emeklilik zorunluluğu",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_09",
    "ministry": "education",
    "title": "Yapay Zeka & Okulda Teknoloji Yasağı",
    "context": "Okulda yapay zeka yasağı tartışılıyor. Eğitim & verimlilik ile düzen arasında seçim var.",
    "options": [
      {
        "id": "A",
        "label": "İlk/ortaokulda sert yasak",
        "text": "İlk/ortaokulda sert yasak",
        "effects": {
          "education": 2.2,
          "social": 0.2,
          "domesticDebt": 1,
          "support": 0.7
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare",
          "order"
        ]
      },
      {
        "id": "B",
        "label": "Kontrollü ders içi kullanım",
        "text": "Kontrollü ders içi kullanım",
        "effects": {
          "education": 1.2,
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
        "label": "Tam serbesti",
        "text": "Tam serbesti",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_10",
    "ministry": "education",
    "title": "Özel Okul Ücretleri & Devlet Desteği",
    "context": "Özel okul ücretleri veliyi zorluyor. Sosyal huzur ve eğitim erişimi için karar lazım.",
    "options": [
      {
        "id": "A",
        "label": "Tavan fiyat koy",
        "text": "Tavan fiyat koy",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1,
          "inflation": 0.2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Devlet okullarını güçlendirip özel dest…",
        "text": "Devlet okullarını güçlendirip özel desteği kes",
        "effects": {
          "education": 1.2,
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
        "label": "Kupon/teşvik sistemi",
        "text": "Kupon/teşvik sistemi",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_11",
    "ministry": "education",
    "title": "Genç İşsizliği & İlk İş Teşviki",
    "context": "Genç işsizliği yükseliyor. Sübvansiyon ve eğitim & verimlilik paketleri masada.",
    "options": [
      {
        "id": "A",
        "label": "1 yıl sigorta primini devlet ödesin",
        "text": "1 yıl sigorta primini devlet ödesin",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Staj + meslek kursu zorunluluğu",
        "text": "Staj + meslek kursu zorunluluğu",
        "effects": {
          "education": 1.2,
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
        "label": "Kamu alımını şişir",
        "text": "Kamu alımını şişir",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_12",
    "ministry": "education",
    "title": "Merkezi Sınavda Şaibe / Sızıntı İddiası",
    "context": "Merkezi sınavda sızıntı iddiası güveni sarstı. Usulsüzlük algısı sosyal huzuru etkiler.",
    "options": [
      {
        "id": "A",
        "label": "Sınavı iptal et + soruşturma",
        "text": "Sınavı iptal et + soruşturma",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1.4
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare",
          "reform"
        ]
      },
      {
        "id": "B",
        "label": "Sadece şüpheli oturumu yenile",
        "text": "Sadece şüpheli oturumu yenile",
        "effects": {
          "education": 1.2,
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
        "label": "İddiayı reddet",
        "text": "İddiayı reddet",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_13",
    "ministry": "education",
    "title": "Üniversite Özerkliği & Rektör Ataması",
    "context": "Üniversite özerkliği/rektör ataması tartışılıyor. Kuvvetler ayrılığı ve reform baskısı var.",
    "options": [
      {
        "id": "A",
        "label": "Akademi içi seçim",
        "text": "Akademi içi seçim",
        "effects": {
          "education": 3,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Merkezden atama",
        "text": "Merkezden atama",
        "effects": {
          "education": 2,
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
        "label": "Ortak kurul",
        "text": "Ortak kurul",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 1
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
    "id": "edu_14",
    "ministry": "education",
    "title": "Köy Okullarının Kapatılması / Taşımalı Eğitim",
    "context": "Köy okulları kapanıyor; taşımalı eğitim yoruyor. Demografi ve eğitim & verimlilik etkilenir.",
    "options": [
      {
        "id": "A",
        "label": "Köy okullarını yeniden aç",
        "text": "Köy okullarını yeniden aç",
        "effects": {
          "education": 3,
          "social": 1,
          "domesticDebt": 1,
          "support": 1.5,
          "trade": -0.6
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare",
          "sovereignty"
        ]
      },
      {
        "id": "B",
        "label": "Taşımalı + yurt modeli",
        "text": "Taşımalı + yurt modeli",
        "effects": {
          "education": 2,
          "domesticDebt": 0.3,
          "trade": -0.6,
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
        "label": "Dijital/hibrit sınıf",
        "text": "Dijital/hibrit sınıf",
        "effects": {
          "social": -1,
          "support": 0.8,
          "domesticDebt": -0.5,
          "trade": -0.6,
          "education": 1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "sovereignty",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "edu_15",
    "ministry": "education",
    "title": "Kültürel Miras & Müze/Tiyatro Bütçesi",
    "context": "Müze/tiyatro bütçesi kısılıyor. Kültürel reform ve sosyal huzur arasında tercih günü.",
    "options": [
      {
        "id": "A",
        "label": "Bütçeyi artır + ücretsiz günler",
        "text": "Bütçeyi artır + ücretsiz günler",
        "effects": {
          "education": 2.2,
          "social": 1.3,
          "domesticDebt": 1.6,
          "support": 2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Sponsorluğa aç",
        "text": "Sponsorluğa aç",
        "effects": {
          "education": 1.2,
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
        "label": "Kısa vadede kıs",
        "text": "Kısa vadede kıs",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_16",
    "ministry": "education",
    "title": "Aşı Karşıtlığı & Salgın Hazırlığı",
    "context": "Aşı karşıtlığı salgın riskini büyütüyor. Sosyal huzur ve halk sağlığı için net mesaj lazım.",
    "options": [
      {
        "id": "A",
        "label": "Zorunlu takvim + sert kampanya",
        "text": "Zorunlu takvim + sert kampanya",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Gönüllü ama bilgilendirme ağırlıklı",
        "text": "Gönüllü ama bilgilendirme ağırlıklı",
        "effects": {
          "education": 1.2,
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
        "label": "Doktor/aileye bırak",
        "text": "Doktor/aileye bırak",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.7,
          "gdp": 0.1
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
    "id": "edu_17",
    "ministry": "education",
    "title": "Spor Tesisleri & Uluslararası Turnuva Adaylığı",
    "context": "Uluslararası turnuva adaylığı bütçe istiyor. Halk desteği ve bütçe açığı dengesi aranıyor.",
    "options": [
      {
        "id": "A",
        "label": "Agresif bütçe ayır",
        "text": "Agresif bütçe ayır",
        "effects": {
          "education": 2.2,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Sadece mevcut tesisleri yenile",
        "text": "Sadece mevcut tesisleri yenile",
        "effects": {
          "education": 1.2,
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
        "label": "Çekil",
        "text": "Çekil",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 0.2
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
    "id": "edu_18",
    "ministry": "education",
    "title": "Sosyal Yardım & Nakit Destek Şartları",
    "context": "Sosyal yardım şartları tartışılıyor. Bütçe açığı ile sosyal huzur arasında denge lazım.",
    "options": [
      {
        "id": "A",
        "label": "Kapsamı genişlet",
        "text": "Kapsamı genişlet",
        "effects": {
          "education": 2.2,
          "social": 1.3,
          "domesticDebt": 1.6,
          "support": 2
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "İşe yerleşme şartına bağla",
        "text": "İşe yerleşme şartına bağla",
        "effects": {
          "education": 1.2,
          "social": 0.3,
          "domesticDebt": 0.9,
          "support": 1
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
        "label": "Mevcut sınırı koru",
        "text": "Mevcut sınırı koru",
        "effects": {
          "social": -0.7,
          "domesticDebt": 0.1,
          "education": 0.2,
          "support": 1
        },
        "capital": 1,
        "baraj": -3,
        "tags": [
          "welfare",
          "populist"
        ]
      }
    ]
  },
  {
    "id": "edu_19",
    "ministry": "education",
    "title": "Bilimsel Araştırma (Ar-Ge) Fonları",
    "context": "Ar-Ge fonları kısıldı; araştırmacılar tepki gösteriyor. Eğitim & verimlilik ve beyin göçü riski var.",
    "options": [
      {
        "id": "A",
        "label": "Fonu ikiye katla",
        "text": "Fonu ikiye katla",
        "effects": {
          "education": 3,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Sadece sanayi odaklı projeler",
        "text": "Sadece sanayi odaklı projeler",
        "effects": {
          "education": 2,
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
        "label": "Fonu kıs",
        "text": "Fonu kıs",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 1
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
    "id": "edu_20",
    "ministry": "education",
    "title": "Yıl Sonu Eğitim & Sağlık Karnesi",
    "context": "Yıl sonu eğitim-sağlık karnesi çıkıyor. Sosyal huzur ve reform hikayesi seçilecek.",
    "options": [
      {
        "id": "A",
        "label": "Tarihi yatırım sunumu",
        "text": "Tarihi yatırım sunumu",
        "effects": {
          "education": 3,
          "social": 1,
          "domesticDebt": 1,
          "support": 1
        },
        "capital": 1,
        "baraj": 1,
        "tags": [
          "welfare"
        ]
      },
      {
        "id": "B",
        "label": "Uzun vadeli hedef takvimi",
        "text": "Uzun vadeli hedef takvimi",
        "effects": {
          "education": 2,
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
        "label": "Faturayı bütçe/Hazine'ye kes",
        "text": "Faturayı bütçe/Hazine'ye kes",
        "effects": {
          "social": -1,
          "domesticDebt": -0.5,
          "education": 1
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
