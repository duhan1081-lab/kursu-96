import { useMemo, useState } from 'react';
import { ArrowRight, Check, CircleHelp, Landmark, Sparkles, Tv, Users } from 'lucide-react';
import { COUNTRIES, COUNTRY_MAP, TERM_YEARS, getCountryStart } from '../../data/countries';
import { SEAT_MAP, describeSeatList, seatsForPlayerCount } from '../../data/seats';
import { formatIndicatorValue } from '../../data/indicators';
import { aiStatus } from '../../services/ai';
import { describeRoomConnection } from '../../services/room';
import Flag from '../ui/Flag';
import PixelAvatar from '../ui/PixelAvatar';

const FLOW = [
  { no: '01', title: 'Direktif & Karar', desc: 'Cumhurbaşkanı çizgiyi belirler, bakanlar A/B/C kararlarını imzalar.' },
  { no: '02', title: 'Meclis Oylaması', desc: 'Gensoru mu, güven mi? Cumhurbaşkanının oyu 2, vetosu yılda 1.' },
  { no: '03', title: 'TV Röportajı', desc: 'Canlı yayında 3 soru: Sadakat, Fake Muhalefet ya da Kaçamak.' },
  { no: '04', title: 'Gazete & Seçim', desc: 'Yıl sonu manşeti, 8 gösterge ve sandık açılışıyla final.' },
];

const DEFAULT_NAMES = ['Oyuncu 1', 'Oyuncu 2', 'Oyuncu 3', 'Oyuncu 4', 'Oyuncu 5', 'Oyuncu 6'];

function HeroBroadcast() {
  return (
    <div className="relative mx-auto hidden h-[282px] w-full max-w-[500px] lg:block" aria-hidden="true">
      <div className="absolute inset-x-3 top-4 h-[236px] rotate-1 border-[3px] border-ink bg-[#efe5cf] p-4 text-ink shadow-[8px_8px_0_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-between border-b-2 border-ink pb-2 font-news text-[11px] font-bold uppercase tracking-[0.22em]">
          <span>Meclis Gazetesi</span>
          <span>Özel Sayı • 1996</span>
        </div>
        <div className="mt-3 font-serif text-[34px] font-black uppercase leading-[0.92]">
          Sandığın Galibi:
          <br />
          <span className="bg-brick px-1 text-paper">Kurnaz Muhalif</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 border-t-2 border-ink/70 pt-2 text-[10px] font-semibold leading-tight">
          <span>Enflasyon ▼ 2,4</span>
          <span>Baraj ▲ +4</span>
          <span>Halk Desteği ▲ +1</span>
        </div>
      </div>
      <div className="absolute left-0 top-0 -rotate-3 border-[3px] border-paper/80 bg-[#1b1612] p-3 shadow-pixel">
        <div className="halftone-light flex items-end gap-2 bg-[#2b2119] px-4 pb-0 pt-4">
          <PixelAvatar variant="treasury" size={74} framed={false} />
          <PixelAvatar variant="president" size={94} framed={false} />
          <PixelAvatar variant="foreign" size={72} framed={false} />
        </div>
        <div className="mt-2 flex items-center justify-between font-pixel text-[7px] uppercase tracking-wider text-gold">
          <span>Kabine Yayında</span>
          <span className="flex items-center gap-1 text-[#ff8b7e]">
            <span className="h-1.5 w-1.5 animate-blink rounded-full bg-onair" /> Canlı
          </span>
        </div>
      </div>
      <div className="speech-bubble absolute right-0 top-10 max-w-[190px] rotate-2 bg-paper px-3 py-2 text-left font-elite text-[13px] leading-snug text-ink">
        “Bu yıl direktif benim, oyların ikisi de benim!”
        <span className="mt-0.5 block font-pixel text-[6px] uppercase tracking-wider text-brick">Cumhurbaşkanı</span>
      </div>
      <div className="absolute bottom-2 right-6 -rotate-2 border-[3px] border-ink bg-brick px-4 py-2 text-paper shadow-pixel">
        <div className="font-pixel text-[8px] uppercase tracking-wider text-gold">3–6 Oyuncu • Tek Ekran</div>
        <div className="mt-1 font-news text-lg font-bold uppercase leading-none">Discord’da Konuş, Eşzamanlı Oyna</div>
      </div>
      <div className="absolute bottom-9 left-4 rotate-[-5deg] border-2 border-gold bg-ink px-3 py-1.5 font-pixel text-[8px] uppercase tracking-wider text-gold shadow-pixelSm">
        Yıl Sonu Gazetesi
      </div>
    </div>
  );
}

const AVATAR_PRESETS = ['president','treasury','trade','interior','foreign','education','anchor_jale','anchor_tarik'];
const AVATAR_LABELS = { president:'Lider', treasury:'Hazine', trade:'Ticaret', interior:'İçişleri', foreign:'Dışişleri', education:'Eğitim', anchor_jale:'Spiker Jale', anchor_tarik:'Spiker Tarık' };

export default function SetupScreen({ onStart, onStartLobby, initialSetup, onOpenHelp, room, onHostRoom, onJoinRoom, onLeaveRoom }) {
  const [countryId, setCountryId] = useState(initialSetup?.countryId ?? 'tr');
  const [playerCount, setPlayerCount] = useState(initialSetup?.playerCount ?? 6);
  const [mode, setMode] = useState(initialSetup?.mode ?? 'standard');
  const [guided, setGuided] = useState(Boolean(initialSetup?.guided));
  const [names, setNames] = useState(() => {
    const base = [...DEFAULT_NAMES];
    (initialSetup?.playerNames ?? []).forEach((name, index) => {
      if (index < base.length) base[index] = name;
    });
    return base;
  });
  const defaultAvatarsFor = (count) => seatsForPlayerCount(count).map((ids) => SEAT_MAP[ids[0]]?.avatar || 'president');
  const [avatars, setAvatars] = useState(() => {
    const base = defaultAvatarsFor(initialSetup?.playerCount ?? 6);
    const saved = initialSetup?.playerAvatars ?? [];
    saved.forEach((a, i) => { if (i < base.length && typeof a === 'string' && a) base[i] = a; });
    while (base.length < 6) base.push(AVATAR_PRESETS[base.length % AVATAR_PRESETS.length]);
    return base;
  });

  const country = COUNTRY_MAP[countryId] ?? COUNTRIES[0];
  const effective = useMemo(() => getCountryStart(countryId), [countryId]);
  const seatPackages = useMemo(() => seatsForPlayerCount(playerCount), [playerCount]);
  const ai = aiStatus();
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinAvatar, setJoinAvatar] = useState(AVATAR_PRESETS[1]);
  const [roomBusy, setRoomBusy] = useState(false);
  const [roomMsg, setRoomMsg] = useState('');

  const roomConn = describeRoomConnection(room);

  const buildStartPayload = () => ({
    countryId,
    playerCount,
    playerNames: names.slice(0, playerCount).map((name, index) => name.trim() || DEFAULT_NAMES[index]),
    playerAvatars: avatars.slice(0, playerCount),
    hostName: (names[0] || '').trim() || DEFAULT_NAMES[0],
    hostAvatar: avatars[0],
    roomCode: room?.code ?? null,
    mode,
    guided,
    policyTextSlots: mode === 'quick' ? 1 : 3,
  });

  const handleHostRoom = async () => {
    try {
      setRoomBusy(true);
      setRoomMsg('');
      const meta = await onHostRoom?.(buildStartPayload());
      if (meta?.code) setRoomMsg(`Oda kuruldu: ${meta.code}`);
    } catch (e) {
      setRoomMsg(String(e?.message || e));
    } finally {
      setRoomBusy(false);
    }
  };
  const handleJoinRoom = async () => {
    try {
      setRoomBusy(true); setRoomMsg('');
      const meta = await onJoinRoom?.(roomCodeInput, { name: joinName, avatar: joinAvatar });
      if (meta?.code) setRoomMsg(`Odaya bağlandın: ${meta.code}`);
    }
    catch (e) { setRoomMsg(String(e?.message || e)); }
    finally { setRoomBusy(false); }
  };

  const handlePlayerCountChange = (count) => {
    setPlayerCount(count);
    setAvatars(() => {
      const next = defaultAvatarsFor(count);
      while (next.length < 6) next.push(AVATAR_PRESETS[next.length % AVATAR_PRESETS.length]);
      return next;
    });
  };

  const handleNameChange = (index, value) => {
    setNames((prev) => prev.map((name, i) => (i === index ? value : name)));
  };
  const handleAvatarChange = (index, value) => {
    setAvatars((prev) => prev.map((a, i) => (i === index ? value : a)));
  };

  const handleStart = () => {
    const payload = buildStartPayload();
    if (onStartLobby) onStartLobby(payload);
    else onStart(payload);
  };

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-coal text-paper">
      {/* Sabit arka plan dokusu */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(191,47,36,0.28),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(214,162,61,0.16),transparent_35%),linear-gradient(180deg,#17130f_0%,#0f0c0a_100%)]" />
        <div className="halftone-light absolute inset-0 opacity-[0.09]" />
        <div className="absolute left-0 right-0 top-0 h-1.5 bg-brick" />
        <div className="absolute -right-20 top-24 h-72 w-72 rotate-12 border-[10px] border-paper/5" />
        <div className="absolute -left-24 bottom-10 h-80 w-80 -rotate-12 border-[10px] border-paper/5" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1420px] px-4 pb-10 sm:px-6 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-paper/15 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border-[3px] border-ink bg-brick font-pixel text-[10px] text-paper shadow-pixelSm">K96</div>
            <div>
              <div className="font-pixel text-[9px] uppercase tracking-[0.18em] text-paper">Kürsü '96</div>
              <div className="font-crt text-base leading-none text-gold">Meclis Yayınları • Siyaset Simülatörü</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-2 border-2 border-paper/20 px-3 py-1.5 font-pixel text-[8px] uppercase text-paper/70 sm:inline-flex">
              <span className={`h-2 w-2 rounded-full ${ai.configured ? 'bg-[#7fbf76]' : 'bg-mustard'}`} />
              AI: {ai.label}
            </span>
            {onOpenHelp && (
              <button type="button" onClick={onOpenHelp} className="hud-btn">
                <CircleHelp size={13} aria-hidden="true" /> Nasıl Oynanır?
              </button>
            )}
          </div>
        </header>

        <section className="grid items-center gap-6 pb-7 pt-7 lg:grid-cols-[1.04fr_0.96fr] lg:pb-9 lg:pt-10">
          <div>
            <div className="mb-4 inline-flex rotate-[-1deg] items-center gap-2 border-2 border-ink bg-gold px-3 py-1.5 font-pixel text-[8px] uppercase tracking-wider text-ink shadow-pixelSm">
              <Tv size={13} aria-hidden="true" /> Retro Siyaset Simülasyonu • 1996 Yayın Dönemi
            </div>
            <h1 className="font-pixel text-[42px] leading-[1.12] text-paper text-shadow-pixel sm:text-[62px] lg:text-[76px]">
              KÜRSÜ<span className="text-gold">'96</span>
            </h1>
            <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-1">
              <p className="font-serif text-2xl font-bold italic text-gold sm:text-3xl">İktidar Oyunu</p>
              <p className="max-w-md font-crt text-lg leading-tight text-paper/65">
                Beş ülke. Altı koltuk. Tek ortak baraj. Gazeteler hazır, kameralar açık.
              </p>
            </div>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-paper/80">
              Discord’da sesli konuşurken ekranı paylaşın; kararlarınızı eşzamanlı ve gizli verin. <strong className="font-semibold text-paper">Cumhurbaşkanı</strong> direktif
              yayımlar, bakanlar bütçeyi, sokakları ve diplomasiyi yönetir. Yıl sonunda gazete manşetleriyle yüzleşir, dönem bitiminde sandık
              başına geçersiniz. <strong className="font-semibold text-gold">İktidar Barajı</strong> sıfırlanırsa koalisyon çöker: herkes kaybeder.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['3–6 oyuncu', 'Eşzamanlı gizli kararlar', '5 ülke', '8 gösterge', '4 yıllık dönem', 'Duolingo tarzı terim ipuçları'].map((chip) => (
                <span key={chip} className="border-2 border-paper/20 bg-black/20 px-2.5 py-1 text-xs font-semibold text-paper/85">
                  {chip}
                </span>
              ))}
            </div>
          </div>
          <HeroBroadcast />
        </section>

        <section className="mb-7 grid gap-2 border-y-2 border-paper/15 py-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Oyun akışı">
          {FLOW.map((step, index) => (
            <div key={step.no} className="relative flex gap-3 px-2 py-1.5 xl:px-4">
              <div className="font-pixel text-lg leading-none text-brick">{step.no}</div>
              <div>
                <div className="font-news text-xl font-bold uppercase leading-none tracking-wide text-paper">{step.title}</div>
                <div className="mt-1 max-w-xs text-xs leading-snug text-paper/60">{step.desc}</div>
              </div>
              {index < FLOW.length - 1 && (
                <ArrowRight className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-paper/25 xl:block" size={16} aria-hidden="true" />
              )}
            </div>
          ))}
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
          {/* Ülke seçimi */}
          <div>
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <div className="kicker text-gold">Adım 01</div>
                <h2 className="mt-1 font-serif text-3xl font-black text-paper">Hangi ülkeyi yöneteceksiniz?</h2>
              </div>
              <span className="hidden items-center gap-1.5 font-crt text-base text-paper/55 sm:flex">
                <Landmark size={14} aria-hidden="true" /> Ulusal özellikler açılışta uygulanır
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {COUNTRIES.map((item) => {
                const selected = item.id === countryId;
                const stats = getCountryStart(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCountryId(item.id)}
                    aria-pressed={selected}
                    className={`group relative overflow-hidden border-[3px] border-ink p-4 text-left transition-all duration-150 ${
                      selected
                        ? 'translate-x-[-2px] translate-y-[-2px] bg-paper text-ink shadow-[6px_6px_0_#d6a23d]'
                        : 'bg-[#211b16] text-paper shadow-[4px_4px_0_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:border-gold/80'
                    }`}
                  >
                    {selected && (
                      <div className="absolute right-0 top-0 flex items-center gap-1 bg-gold px-2.5 py-1.5 font-pixel text-[7px] uppercase tracking-wider text-ink">
                        <Check size={10} aria-hidden="true" /> Seçildi
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <div className="w-16 shrink-0 -rotate-2 border-2 border-ink shadow-pixelSm transition-transform group-hover:rotate-0">
                        <Flag code={item.flag} title={`${item.name} bayrağı`} />
                      </div>
                      <div className="min-w-0 pr-14">
                        <div className={`font-serif text-[26px] font-black leading-none ${selected ? 'text-ink' : 'text-paper'}`}>{item.name}</div>
                        <div className={`mt-1 font-pixel text-[7px] uppercase tracking-wider ${selected ? 'text-brick' : 'text-gold'}`}>
                          {item.capital} • {item.code} • {item.termYears} Yıl
                        </div>
                      </div>
                    </div>
                    <p className={`mt-3 text-[13px] leading-snug ${selected ? 'text-ink/75' : 'text-paper/65'}`}>{item.blurb}</p>
                    <div className={`mt-3 border-t-2 border-dashed px-2.5 py-2 ${selected ? 'border-ink/25 bg-[#f7edc9]' : 'border-paper/15 bg-black/25'}`}>
                      <div className="flex items-start gap-1.5">
                        <Sparkles size={13} className={`mt-0.5 shrink-0 ${selected ? 'text-brick' : 'text-gold'}`} aria-hidden="true" />
                        <div>
                          <div className={`font-news text-lg font-bold uppercase leading-none ${selected ? 'text-ink' : 'text-paper'}`}>
                            {item.trait.name}
                          </div>
                          <div className={`mt-1 text-xs leading-snug ${selected ? 'text-ink/70' : 'text-paper/60'}`}>{item.trait.desc}</div>
                          <div className={`mt-1.5 inline-block px-1.5 py-0.5 font-crt text-sm leading-none ${selected ? 'bg-ink text-gold' : 'bg-gold/15 text-gold'}`}>
                            {item.trait.bonusText}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <div className={`border-2 px-1 py-1.5 ${selected ? 'border-ink/20 bg-white/35' : 'border-paper/10 bg-black/20'}`}>
                        <div className={`font-pixel text-[6px] uppercase tracking-wide ${selected ? 'text-ink/55' : 'text-paper/45'}`}>Enflasyon</div>
                        <div className={`mt-1 font-news text-lg font-bold leading-none ${selected ? 'text-brick' : 'text-paper'}`}>
                          {formatIndicatorValue('inflation', stats.indicators.inflation)}
                        </div>
                      </div>
                      <div className={`border-2 px-1 py-1.5 ${selected ? 'border-ink/20 bg-white/35' : 'border-paper/10 bg-black/20'}`}>
                        <div className={`font-pixel text-[6px] uppercase tracking-wide ${selected ? 'text-ink/55' : 'text-paper/45'}`}>Baraj</div>
                        <div className={`mt-1 font-news text-lg font-bold leading-none ${selected ? 'text-ink' : 'text-gold'}`}>{stats.powerThreshold}</div>
                      </div>
                      <div className={`border-2 px-1 py-1.5 ${selected ? 'border-ink/20 bg-white/35' : 'border-paper/10 bg-black/20'}`}>
                        <div className={`font-pixel text-[6px] uppercase tracking-wide ${selected ? 'text-ink/55' : 'text-paper/45'}`}>GSYH</div>
                        <div className={`mt-1 font-news text-lg font-bold leading-none ${selected ? 'text-ink' : 'text-paper'}`}>
                          {formatIndicatorValue('gdp', stats.indicators.gdp)}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Oyun kurulumu */}
          <div className="paper-panel p-4 sm:p-5 lg:sticky lg:top-4">
            <div className="flex items-start justify-between gap-3 border-b-[3px] border-ink pb-3">
              <div>
                <div className="kicker">Adım 02 • Oyun Kurulumu</div>
                <h2 className="mt-1 font-serif text-3xl font-black leading-none">Kabineyi kur</h2>
              </div>
              <div className="flex items-center gap-2 border-2 border-ink bg-paper px-2 py-1 shadow-pixelSm">
                <Flag code={country.flag} className="w-8" />
                <span className="font-pixel text-[8px] uppercase">{country.code}</span>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-news text-lg font-bold uppercase leading-none">
                  <Users size={15} aria-hidden="true" /> Kaç oyuncu?
                </span>
                <span className="font-crt text-base leading-none text-ink/60">3–6 kişi • aynı ekran</span>
              </div>
              <div className="mb-4">
                <p className="font-pixel text-[8px] uppercase tracking-wider text-ink/55">Oyun Modu</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { id: 'quick', label: 'Hızlı', desc: '2 yıl • 1 metin' },
                    { id: 'standard', label: 'Standart', desc: '4 yıl • 3 metin' },
                    { id: 'epic', label: 'Uzun', desc: '6 yıl • 3 metin' },
                  ].map((m) => {
                    const active = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMode(m.id)}
                        className={`min-w-0 border-2 px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-brick bg-[#fff3c4] text-ink shadow-pixelSm'
                            : 'border-ink/20 bg-white/45 text-ink/70 hover:border-ink/40 hover:bg-white/70'
                        }`}
                      >
                        <p className="whitespace-nowrap font-pixel text-[8px] uppercase tracking-[0.08em] text-ink">{m.label}</p>
                        <p className={`mt-1 whitespace-nowrap font-crt text-sm leading-none ${active ? 'text-ink/70' : 'text-ink/55'}`}>{m.desc}</p>
                      </button>
                    );
                  })}
                </div>
                <label className="mt-2 flex items-center gap-2 font-body text-[12px] text-ink">
                  <input type="checkbox" checked={guided} onChange={(e) => setGuided(e.target.checked)} />
                  Rehberli mod
                </label>
              </div>

              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Oyuncu sayısı">
                {[3, 4, 5, 6].map((count) => {
                  const active = playerCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => handlePlayerCountChange(count)}
                      aria-pressed={active}
                      className={`min-w-0 border-[3px] border-ink py-2.5 font-pixel text-xs leading-none transition-all ${
                        active ? 'bg-ink text-gold shadow-none' : 'bg-white/55 text-ink shadow-pixelSm hover:bg-white'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs leading-snug text-ink/65">
                {playerCount === 6
                  ? '6 oyuncu: her koltuk ayrı. Cumhurbaşkanı, Hazine, Ticaret, İçişleri, Dışişleri ve Eğitim & Sosyal.'
                  : `${playerCount} oyuncu: bazı bakanlıklar çifte görevle birleşir; tüm koltuklar yine masada.`}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              {seatPackages.map((seatIds, index) => {
                const primary = SEAT_MAP[seatIds[0]];
                return (
                  <div key={index} className="flex items-center gap-2 border-2 border-ink/20 bg-white/45 p-1.5">
                    <PixelAvatar variant={avatars[index] || primary.avatar} size={38} title={`${primary.short} avatarı`} />
                    <div className="hidden min-w-0 flex-1 sm:block">
                      <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Oyuncu {index + 1}</div>
                      <div className="truncate font-news text-base font-bold uppercase leading-none text-ink">{describeSeatList(seatIds)}</div>
                    </div>
                    <label className="min-w-0 w-28 sm:w-32">
                      <span className="sr-only">Oyuncu {index + 1} avatarı</span>
                      <select value={avatars[index]} onChange={(e) => handleAvatarChange(index, e.target.value)} className="w-full border-2 border-ink/20 bg-paper px-1 py-1.5 text-xs font-semibold text-ink">
                        {AVATAR_PRESETS.map((a) => <option key={a} value={a}>{AVATAR_LABELS[a] || a}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0 flex-1 sm:max-w-[40%]">
                      <span className="sr-only">Oyuncu {index + 1} adı</span>
                      <input
                        type="text"
                        value={names[index] ?? ''}
                        onChange={(event) => handleNameChange(index, event.target.value)}
                        maxLength={18}
                        placeholder={`Oyuncu ${index + 1}`}
                        className="w-full border-2 border-ink/30 bg-paper px-2 py-1.5 text-sm font-semibold text-ink placeholder:text-ink/35 focus:border-ink focus:outline-none"
                      />
                    </label>
                  </div>
                );
              })}
              {playerCount < 6 && (
                <p className="border-l-4 border-mustard bg-mustard/15 px-2.5 py-1.5 text-xs font-medium leading-snug text-ink/75">
                  Çifte görev: aynı oyuncu birden fazla bakanlığın karar kartını art arda imzalar. Cumhurbaşkanı her zaman tek koltuktur.
                </p>
              )}
            </div>

            <div className="mt-4 border-t-2 border-dashed border-ink/30 pt-3">
              <div className="mb-3 flex items-center justify-between gap-2 text-xs font-semibold text-ink/70">
                <span>{country.name} • {TERM_YEARS} yasama yılı • {ai.configured ? 'AI Edge açık' : 'AI yedek şablonlarda'}</span>
                <span className="font-crt text-base">1 oy = 1 koltuk ağırlığı</span>
              </div>
              <div className="mb-3 border-2 border-ink/25 bg-[#f7f0df] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-pixel text-[7px] uppercase tracking-wider text-brick">Oda (Çoklu Cihaz / Realtime)</div>
                    <div className="mt-1 text-xs leading-snug text-ink/65">Oda Kur: 6 haneli oda açar ve lobiye geçer. Katıl: kod + ad + piksel karakterle host'un lobisine bağlanır.</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {room?.code && <span className="border-2 border-ink bg-ink px-2 py-1 font-pixel text-[8px] text-gold">{room.code}</span>}
                    <span className={`border-2 px-2 py-1 font-pixel text-[7px] uppercase ${roomConn.tone === 'ok' ? 'border-teal bg-teal/10 text-teal' : roomConn.tone === 'error' ? 'border-brick bg-brick/10 text-brick' : roomConn.tone === 'wait' ? 'border-ink/40 bg-white/60 text-ink/60' : 'border-mustard bg-mustard/10 text-[#8a5a12]'}`}>
                      {roomConn.label}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" disabled={roomBusy} onClick={handleHostRoom} className="btn-pixel !px-3 !py-2 !text-[8px] !bg-[#2f5b2b] !text-paper">Oda Kur</button>
                  <input value={roomCodeInput} onChange={(e) => setRoomCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6 haneli kod" className="w-32 border-2 border-ink/25 bg-white px-2 py-1 font-crt text-base text-ink" />
                  <input value={joinName} onChange={(e) => setJoinName(e.target.value)} maxLength={18} placeholder="Adın (katılım)" className="w-32 border-2 border-ink/25 bg-white px-2 py-1 text-sm text-ink" />
                  <select value={joinAvatar} onChange={(e) => setJoinAvatar(e.target.value)} className="border-2 border-ink/25 bg-white px-1 py-1 text-sm text-ink">
                    {AVATAR_PRESETS.map((a) => <option key={a} value={a}>{AVATAR_LABELS[a] || a}</option>)}
                  </select>
                  <button type="button" disabled={roomBusy} onClick={handleJoinRoom} className="btn-pixel !px-3 !py-2 !text-[8px]">Katıl</button>
                  {room?.code && <button type="button" disabled={roomBusy} onClick={() => { onLeaveRoom?.(); setRoomMsg('Oda bağlantısı bırakıldı.'); }} className="btn-pixel !px-3 !py-2 !text-[8px] !bg-[#8c3229] !text-paper">Ayrıl</button>}
                </div>
                {(roomMsg || room?.code) && <div className="mt-2 font-crt text-sm text-ink/60">{roomMsg || `Aktif oda: ${room.code} (${roomConn.label})`}</div>}
                {roomConn.warning && <div className="mt-1 text-xs text-[#8a5a12]">{roomConn.warning}</div>}
                {!roomConn.connected && roomConn.tone === 'error' && <div className="mt-1 text-xs text-brick">Oda kurulunca bağlantı yeniden denenecek; bağlanamazsa yerel yedeğe düşer.</div>}
              </div>

              <button type="button" onClick={handleStart} className="btn-pixel btn-primary group w-full !py-3.5 !text-[12px]">
                Meclisi Aç
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-ink/55">
                <span>Kayıt bu cihazda otomatik tutulur.</span>
                <span>İlk açılış: {country.name} • {playerCount} oyuncu</span>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t-2 border-paper/15 pt-4 text-center text-[11px] text-paper/45 sm:flex-row sm:text-left">
          <span>KÜRSÜ '96 — v0.1 MVP • Tüm ülke, oyuncu ve olaylar kurgusaldır.</span>
          <span className="font-crt text-base leading-none text-paper/55">Yayın akışı: Meclis Kürsüsü → Röportaj Stüdyosu → Yıl Sonu Gazetesi → Seçim Gecesi</span>
        </footer>
      </div>
    </div>
  );
}
