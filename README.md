# KÜRSÜ '96 — İktidar Oyunu

3–6 oyuncunun tek ekran başında (veya Discord'da ekran paylaşarak ya da online odada) oynadığı, retro piksel-art / 90'lar gazete-TV estetiğinde eşzamanlı gizli kararlara dayalı bir siyaset simülasyonu prototipi.

Bir ülkenin kabinesini kurar, dört yasama yılı boyunca direktifler, bakanlık kararları, meclis oylamaları ve canlı TV röportajlarıyla ülkeyi yönetirsiniz. Ortak **İktidar Barajı** sıfıra inerse koalisyon çöker ve herkes kaybeder. Dönem sonunda **Seçim Gecesi**'nde en yüksek Siyasi Sermaye skorunu toplayan oyuncu, unvanlı bir gazete manşetiyle kazanır.

> Tüm ülke profilleri, partiler, gazeteler ve kişiler kurgusaldır; gerçek kişi, kurum veya markalarla ilişkisi yoktur. Tüm görseller SVG/CSS ile kod içinde üretilir.

---

## Hızlı Başlangıç

Gereksinim: Node.js 18+ (Vite 6 için 18+ önerilir).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # üretim derlemesi -> dist/
npm run preview   # dist/ önizlemesi
npm test          # Vitest (tüm testler)
```

Tarayıcıda açılan kurulum ekranından ülke, oyuncu sayısı (3–6) ve isimler seçilir; **Meclisi Aç** ile oyun başlar. İlerleme tarayıcının `localStorage`'ına otomatik kaydedilir; sayfa kapansa bile kalınan yerden devam edilir.

### Opsiyonel: AI Edge Function (Supabase)

`.env.example` dosyasını `.env` olarak kopyalayıp yalnızca Supabase bağlantısını doldurun:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

AI sağlayıcı API anahtarları **asla** tarayıcıya gömülmez (`VITE_` öneki kullanılmaz). Yalnızca Supabase Edge Function secrets içinde tutulur:

```bash
supabase secrets set GEMINI_API_KEY=...
# veya
supabase secrets set OPENAI_API_KEY=...
supabase functions deploy ai-policy --no-verify-jwt
```

`supabase/functions/ai-policy` Edge Function'ı üç modda çalışır:

- **Politika Uygulayıcı (`mode: 'policy'`):** Çeyrekte yazılan en fazla 3 politikayı ve ülke özetini değerlendirir; `inflation`, `gdp`, `budget`, `publicSupport`, `loyalty`, `diligence` etkileri ile kısa gazete/sonuç cümlesi döndürür. Dönen sayılar `engine.js` içinde güvenli aralıklara clamp'lenir ve oyunun gerçek state'ine uygulanır.
- **AI Danışman (`mode: 'advisor'`):** HUD'daki AI Danışman butonundan serbest politika önerisi ister (başlık, özet, tahmini etkiler ve riskler).
- **Asgari Ücret Komisyonu (`mode: 'minimum_wage'`):** Girilen teklifin reel değişimini ve sosyal huzur etkisini yorumlar.

Edge Function yapılandırılmamışsa, istek başarısız olursa, zaman aşımına uğrarsa veya geçersiz JSON dönerse oyun sessizce deterministik/kural tabanlı motora veya yedek şablonlara düşer. Oyun her durumda tam çalışır.

---

## Oyun Akışı

Bir dönem **4 yasama yılı** sürer. Her yıl sırasıyla:

| # | Aşama | Ne olur? |
|---|-------|----------|
| 1 | **Cumhurbaşkanı Direktifi** | Cumhurbaşkanı üç hattan birini seçer (Fiyat İstikrarı, Sosyal Devlet, Şeffaflık & Reform). Hat, yıl boyunca hangi bakanlık seçeneklerinin **uyum primi** kazanacağını belirler. |
| 2 | **5 Bakanlık Kararı** | Hazine, Ticaret, İçişleri, Dışişleri ve Eğitim bakanları kendi karar kartlarını yalnızca kendi ekranlarında görür ve A/B/C arasından eşzamanlı, gizli seçim yapar. Bakanlık başına 20 kartlık havuzdan dönemin kartı gelir. Etiket uyumluysa **+1 Siyasi Sermaye, +2 Baraj** primi kazanılır. |
| 3 | **Meclis Oylaması** | Altı koltuğun her biri oy verir (Cumhurbaşkanı **2 oy** ağırlığındadır). Güven oyu kabul edilirse **+4 Baraj, +1 Halk Desteği**; gensoru kabul edilirse **−14 Baraj, −4 Halk Desteği, −1 Sosyal Huzur**. Gensoru kabul edilirse Cumhurbaşkanı yılda bir kez **veto** kullanabilir (maliyet **−2 Baraj**). |
| 4 | **TV Röportajı (Kanal 90)** | Yılın röportaj kartından üç soru gelir; her soruda **Sadakat**, **Fake Muhalefet** veya **Kaçamak / Popülist** balonlarından biri seçilir. Siyasi Sermaye, baraj ve göstergeler etkilenir; oyuncunun unvanı bu dağılıma göre belirlenir. |
| 5 | **Yıl Sonu Gazetesi** | Yılın bilançosu gazete manşetine dönüşür: en güçlü/zayıf kalem, 8 göstergenin önce→sonra tablosu, barajın yıl başı→rüzgâr öncesi→yıl sonu dökümü ve **ekonomik rüzgâr** düzeltmesi (−8…+4 Baraj). |

Aşama 2–4 arası her uygulamadan sonra baraj kontrol edilir; **İktidar Barajı ≤ 0** olursa hükümet düşer (**Hükümet Düştü** son baskısı) ve herkes kaybeder.

### Seçim Gecesi (4. yılın sonunda)

1. **Sandık Açılışı** — yıl sonu gazetesi tamamlanınca başlar.
2. **Siyasi Sermaye Skorları** — her oyuncu için skor dökümü ve sandık payı hesaplanır:
   `skor = 12 + Sermaye×1,25 + Destek×0,35 + Sosyal×0,08 + Eğitim×0,05 + (Baraj−50)×0,15 + Cumhurbaşkanıysa +3 + Uyum×0,4`
   Sandık payı `skor²` ağırlığıyla dağıtılır.
3. **Kral Yapıcı Turu** — ilk turda pay %50'yi geçen yoksa ilk iki finalist dışındaki oyuncular sırayla bir finalisti destekler; kendi skorları finaliste transfer edilir. En yüksek toplam kazanır.
4. **Manşet** — kazananın unvanı, tüm kadronun unvanları, kral yapıcı yıldızları ve gazete manşeti. Buradan **Aynı Kadroyla Tekrar** veya **Yeni Oyun** seçilebilir.

### Başlangıç değerleri ve sabitler

| Sabit | Değer |
|-------|-------|
| Başlangıç Siyasi Sermayesi | 5 / oyuncu |
| Direktif uyum primi | +1 Siyasi Sermaye, +2 Baraj |
| Güven oyu | +4 Baraj, +1 Halk Desteği |
| Gensoru cezası | −14 Baraj, −4 Halk Desteği, −1 Sosyal Huzur |
| Veto maliyeti | −2 Baraj |
| Ekonomik rüzgâr (yıl sonu) | −8 … +4 Baraj |
| Baraj aralığı | Üst sınır 100; alt sınır uygulanmaz (≤ 0 çöküş) |

---

## Ülkeler, Koltuklar ve Göstergeler

### 5 Ülke

| Ülke | Gazete | Ulusal özellik (başlangıç bonusu) |
|------|--------|-----------------------------------|
| Türkiye | Akşam Postası | **Köprü Ekonomisi** — +2 Baraj, +2,0 mia $ Ticaret Dengesi |
| Almanya | Berliner Abendblatt | **İhracat Motoru** — +4 Baraj, +4,0 mia $ Ticaret Dengesi |
| Fransa | Le Journal de Paris | **Kamu Diplomasisi** — +2 Baraj, +3 Sosyal Huzur |
| Kenya | Nairobi Daily | **Kapitülasyon Çıkışı** — +8 Baraj, −4 Dış Borç/GSYH |
| ABD | The Continental Post | **Rezerv Para** — +4 Baraj, −0,4 puan Enflasyon |

### 6 Koltuk ve Oyuncu Paketleri

| Koltuk | Yetki | 6 oyuncu | 5 oyuncu | 4 oyuncu | 3 oyuncu |
|--------|-------|----------|----------|----------|----------|
| Cumhurbaşkanı | Direktif, 2 oy, 1 veto | 1. oyuncu | 1. oyuncu | 1. oyuncu | 1. oyuncu |
| Hazine & Ekonomi | Para, bütçe | 2. oyuncu | 2. oyuncu | 2. oyuncu (Ticaret ile) | 2. oyuncu (Ticaret + Eğitim ile) |
| Ticaret & Sanayi | İhracat, sanayi | 3. oyuncu | 3. oyuncu | 2. oyuncu | 2. oyuncu |
| İçişleri | Güvenlik, sosyal huzur | 4. oyuncu | 4. oyuncu | 3. oyuncu | 3. oyuncu (Dışişleri ile) |
| Dışişleri | Diplomasi, dış borç | 5. oyuncu | 5. oyuncu (Eğitim ile) | 4. oyuncu (Eğitim ile) | 3. oyuncu |
| Eğitim & Sosyal | Eğitim, verimlilik | 6. oyuncu | 5. oyuncu | 4. oyuncu | 2. oyuncu |

Az oyuncuyla oynanırken bakanlıklar çifte görevle birleşir; ancak **meclis oylamasında her koltuk ayrı oy verir** (6 oy, Cumhurbaşkanı 2 ağırlıklı).

### 8 Gösterge

`GSYH Büyümesi` (yıllık %, min −8 / max 12) · `Enflasyon` (%, min −2 / max 200 — düşük iyidir) · `Dış Borç/GSYH` (%) · `İç Borç/GSYH` (%) · `Ticaret Dengesi` (mia $) · `Eğitim & Verimlilik` (0–100) · `Sosyal Huzur` (0–100) · `Halk Desteği` (%)

Metinlerdeki **iktidar barajı, gensoru, bütçe, faiz, enflasyon, ihale, dış borç, sosyal huzur** gibi terimlerin üzerine gelindiğinde veya klavyeyle odaklanıldığında 3–6 kelimelik açıklama balonları çıkar (`src/data/glossary.js` + `TipText`).

### Unvanlar

- Röportaj cevap dağılımına göre: **Sadakatin Sesi** (Sadakat), **Kurnaz Muhalif** (Fake Muhalefet), **Halkın Popülisti** (Kaçamak / Popülist); başlı başına eşitlik varsa **Kamuoyu Sanatçısı**.
- Röportaj yapılmamışsa koltuk bazlı unvan: Kürsünün Sahibi, Bütçe Sihirbazı, Pazar Avcısı, Düzenin Bekçisi, Kadim Diplomat, Fikir İşçisi.

---

## Arayüz ve Kontroller

- **HUD:** ülke, yıl, aşama etiketi, İktidar Barajı göstergesi, **AI Danışman**, **CRT** açma/kapama (tercih `kursu96:crt:v1` anahtarında saklanır), **Nasıl Oynanır?** ve **Oyun Menüsü** (baştan başla / ana menüye dön).
- **Klavye:** Direktif, bakanlık kararı ve röportaj balonlarında `A` / `B` / `C` kısayolları; modal pencerelerde `Esc` ile kapatma. Modal açıkken sahne kısayolları devre dışıdır.
- **Sahneler:** Meclis/Kürsü (SVG pixel-art kürsü, bayraklar, konuşma balonları), Kanal 90 Röportaj Stüdyosu (TV çerçevesi, konuk ve sunucu balonları), Yıl Sonu Gazetesi (masthead, halftone pixel avatar, üç sütun, pull quote, 8 gösterge tablosu, baraj dökümü), Seçim Gecesi (sandık, skor tablosu, kral yapıcı kartları, manşet) ve Hükümet Düştü son baskısı.
- **Erişilebilirlik:** buton içine buton yerleştirilmez (karar/röportaj seçenekleri içerik + ayrı "Uygula / Bu balonu seç" butonudur), terim ipuçları `:focus-visible` / `:focus-within` ile açılır, `aria-label` ve `aria-pressed` kullanılır.
- CRT tarama çizgisi katmanı ve animasyonlar `prefers-reduced-motion` ile azaltılır.

---

## Proje Yapısı

```text
.
├─ index.html
├─ vite.config.js          # Vite + React + Vitest (environment: node)
├─ tailwind.config.js      # renkler, fontlar, pixel gölgeler
├─ .env.example            # opsiyonel Gemini ayarları
└─ src
   ├─ main.jsx             # React kökü, @fontsource importları
   ├─ index.css            # tema, CRT overlay, kağıt dokusu, pixel kenarlıklar
   ├─ App.jsx              # sahne yönlendirme, modallar, CRT, hata toast'ı
   ├─ hooks
   │  └─ useGameSession.js # oyun durumu, güvenli apply(fn), localStorage
   ├─ game
   │  ├─ engine.js         # saf/senkron oyun motoru (tüm fazlar, seçim, çöküş)
   │  ├─ newspaper.js      # gazete manşeti, alt başlık, sütunlar, pull quote
   │  ├─ engine.test.js
   │  └─ newspaper.test.js
   ├─ services
   │  ├─ ai.js             # Gemini REST + yedek şablonlar
   │  └─ ai.test.js
   ├─ utils
   │  ├─ turkish.js        # locative / decline: Türkçe ek yardımcıları
   │  └─ turkish.test.js
   ├─ data
   │  ├─ countries.js      # 5 ülke, başlangıç değerleri, özellik bonusları, asgari ücret
   │  ├─ seats.js          # 6 koltuk, PLAYER_PACKAGES, yardımcılar
   │  ├─ indicators.js     # 8 gösterge, formatlama
   │  ├─ glossary.js       # terim sözlüğü ve metin ayrıştırma
   │  ├─ directives.js     # direktifler, etiketler, uyum primi
   │  ├─ ministryCards.js  # kart havuzu yardımcıları
   │  ├─ interviewCards.js # BUBBLE_TYPES, röportaj kartları
   │  ├─ cards/*.js        # 5 bakanlık × 4 kart × 3 seçenek
   │  └─ data.test.js
   └─ components
      ├─ setup/SetupScreen.jsx
      ├─ parliament/       # ParliamentScene + ParliamentBackdrop
      ├─ interview/        # InterviewScene + StudioBackdrop
      ├─ newspaper/NewspaperScene.jsx
      ├─ election/ElectionNight.jsx
      ├─ collapse/CollapseScene.jsx
      └─ ui/               # GameHud, AiAdvisorModal, HelpModal, MenuModal,
                           # Modal, Flag, PixelAvatar, PowerMeter, Ticker,
                           # TipText, EffectChips
```

### Mimari Notlar

- **Saf motor:** `src/game/engine.js` içindeki tüm fonksiyonlar (`chooseDirective`, `chooseDecision`, `castVote`, `resolveVeto`, `answerInterview`, `publishNewspaper`, `advanceFromNewspaper`, `beginElection`, `openBallot`, `advanceFromCapital`, `castKingmakerVote` …) serileştirilebilir bir `state` alır, klonlar, yeni `state` döndürür; yan etkisi yoktur. Geçersiz hamlelerde Türkçe hata fırlatır.
- **Güvenli oturum:** `useGameSession` motor çağrılarını `apply((state) => ...)` ile sarmalar; hata fırlarsa mevcut durum korunur, hata mesajı `ErrorToast` olarak 6 saniye gösterilir. Hızlı ardışık tıklamalarda güncel durum `gameRef` üzerinden okunur.
- **Sahne yönlendirme:** `App.jsx`, `getScene(game.phase)` sonucuna göre sahneyi seçer. Beklenen veri (röportaj, gazete, seçim, çöküş kaydı) eksikse `FallbackScene` gösterilir.
- **Kalıcılık anahtarları:** `kursu96:game:v1`, `kursu96:setup:v1`, `kursu96:crt:v1`. Kayıtlı oyun `version: 1` ve `getScene(phase) !== 'setup'` koşuluyla yüklenir.
- **Gazete:** `publishNewspaper` yıl sonu verisini (`headline, subhead, columns[3], pullQuote, deltas, bestKey, worstKey, powerStart, powerDelta, powerBeforeDrift, drift, indicators, before, interview, directiveTitle …`) üretip `game.newspaper` alanına yazar; `NewspaperScene` yalnızca sunum yapar.
- **Seçim:** `election` nesnesi `scores`, `topTwo`, `outrightWinnerId`, `kingmakers`, `kingmakerIndex`, `kingmakerVotes`, `transfers`, `finalTotals`, `winnerId`, `runnerUpId`, `method`, `titles`, `kingmakerStars` alanlarını taşır.
- **Veri seti:** Her bakanlık kartının 3 seçeneği vardır; tüm etkiler `src/data/indicators.js` anahtarlarıyla doğrulanır. Testler kart/etiket/ipucu/avatar tutarlılığını denetler.

---

## Testler

```bash
npm test
```

Vitest (node ortamı) ile 7 dosyada 162 test çalışır:

- `src/data/data.test.js` — ülkeler ve Kenya bonusu, 8 gösterge, koltuk paketleri, direktifler, 20 kart × 3 seçenek tutarlılığı, etiket/sözlük kapsamı, röportaj kartları, tüm terim ipuçlarının 3–6 kelime kuralı, pixel avatar sprite boyutları.
- `src/game/engine.test.js` — direktif, kararlar ve uyum primi, güven oyu/gensoru/veto akışları, röportaj, ekonomi rüzgârı, gazete muhasebesi, yıl geçişi, 4 yıllık tam dönem, tüm çöküş tetikleyicileri, salt çoğunluk ve kral yapıcı turları, unvanlar, 3/4/5/6 oyunculu paketler.
- `src/game/newspaper.test.js` — delta hesabı, iyi/kötü kalem sıralaması, manşet kuralları, sütunlar, pull quote.
- `src/services/ai.test.js` — anahtarsız `aiStatus`, `proposePolicy` / `commentOnMinimumWage` yedek şablonları ve tüm dalları, ülke adlarına gelen ekler.
- `src/utils/turkish.test.js` — ülke/şehir adlarında bulunma hâli (`Türkiye’de`, `ABD’de`, `Paris’te`) ve oyuncu adlarında belirtme/iyelik ekleri (`Bora’yı`, `Selin’in`).
- `src/services/room.test.js`, `src/services/ai.test.js`, `src/services/aiPolicyEdge.test.js` — oda fallback uyarıları, AI yedekleri ve Edge Function politika sınırları.
- `src/game/engine.test.js` ayrıca eşzamanlı gizli yıllık/çeyrek kararlar, koltuk bazlı görünüm maskeleme ve kabine durum özetini kapsar.

---

## Çok Oyunculuya Geçiş Notları

Prototip bilinçli olarak "tek ekran / pass-and-play" çalışır; ancak motor ve oturum katmanı uzaktan oyun için hazırlanmıştır:

1. **Tek doğruluk kaynağı sunucu:** `engine.js` saf fonksiyonlarını bir sunucuya (Supabase Edge Function, Node vb.) taşıyın. İstemci yalnızca niyet gönderir (`{ type: 'chooseDecision', optionId: 'A' }`); sunucu doğrular, yeni `state`'i odadaki tüm istemcilere yayınlar.
2. **Oturum soyutlaması:** `useGameSession`'ın sunduğu `game`, `apply(fn)`, `startGame`, `restartSameSetup`, `quitToSetup` sözleşmesini koruyup `apply` gövdesini WebSocket/Supabase Realtime çağrısıyla değiştirmek yeterlidir. Bileşenler yalnızca `props.game` ve callback'lerle konuşur.
3. **Koltuk sahipliği:** `game.players[i].id` ile oturum açan kullanıcıyı eşleştirip yalnızca kendi koltuklarının kararlarını vermesine izin verin. Yıllık ve çeyrek kararlar koltuk bazında eşzamanlıdır; `submitAnnualDecision` / `submitQuarterDecision` sahiplik ve tekrar kontrolü yapar.
4. **Oda kodu ve yeniden bağlanma:** `localStorage` kalıcılığı yerine oda kimliği + sunucu tarafı `state` saklama kullanın; `getScene(state.phase)` ile her istemci aynı sahneyi açar.
5. **AI katmanı:** `src/services/ai.js` çağrılarını sunucu arkasına alın; böylece API anahtarı istemciye sızmez, hız sınırı ve maliyet denetimi sunucuda yapılır.
6. **Gizli bilgi:** Bütçe, yıllık/çeyrek kararlar ve politika metinleri yıl sonuna kadar gizlidir. İstemciye gönderilen durum `getPlayerVisibleState(state, viewerId)` ile maskelenir; başka bakanların kartları, şıkları ve seçimleri yalnızca kabine durumu (`Karar verdi` / `Karar veriyor...`) olarak görünür, ayrıntılar yıl sonu gazetesinde açıklanır.

---

## Teknoloji

- [React 18](https://react.dev/) + [Vite 6](https://vite.dev/) (JSX, derleme adımı yok)
- [Tailwind CSS 3.4](https://tailwindcss.com/) + PostCSS/Autoprefixer
- [Vitest 2](https://vitest.dev/) (`environment: 'node'`)
- [lucide-react](https://lucide.dev/) ikonları
- Yerel yazı tipleri (`@fontsource`): Press Start 2P, VT323, Special Elite, Playfair Display, Barlow Condensed, IBM Plex Sans

## Yayın Notu (GitHub Pages / Oda Modu)

- Vite `base: './'` ayarı GitHub Pages alt dizin yayınları için uygundur (`dist/` içeriğini yayınlayın).
- `.env` içine `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` eklenirse 6 haneli oda kodu ile Supabase Realtime senkronu ve `ai-policy` Edge Function çağrıları (politika, danışman, asgari ücret) açılır.
- Env yoksa uygulama **local-fallback** modunda çalışır (tek cihaz/aynı tarayıcı sekmesi); mevcut tek-cihaz akışı bozulmaz.
