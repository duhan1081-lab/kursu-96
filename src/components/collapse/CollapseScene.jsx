import { AlertTriangle, ArrowRight, Gavel, LogOut, RotateCcw, TrendingDown } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { locative } from '../../utils/turkish';
import { INDICATORS, formatIndicatorValue } from '../../data/indicators';
import { SEAT_MAP } from '../../data/seats';
import Flag from '../ui/Flag';
import PixelAvatar from '../ui/PixelAvatar';

function BarajCollapseArt() {
  const bars = Array.from({ length: 10 });
  return (
    <div className="border-[3px] border-ink bg-[#17130f] p-3 text-paper shadow-pixel">
      <div className="flex items-center justify-between gap-2 border-b border-paper/15 pb-2">
        <span className="font-pixel text-[8px] uppercase tracking-wider text-gold">İktidar Barajı</span>
        <span className="inline-flex items-center gap-1.5 border-2 border-brick bg-brick/20 px-2 py-1 font-pixel text-[8px] uppercase leading-none text-[#ff9d91]">
          <AlertTriangle size={11} aria-hidden="true" /> Çöktü
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <div className="font-serif text-6xl font-black leading-none text-brick">0</div>
          <div className="mt-1 font-crt text-lg leading-none text-paper/55">/ 100 dayanıklılık</div>
        </div>
        <TrendingDown size={44} className="text-brick" aria-hidden="true" />
      </div>
      <div className="mt-3 flex gap-[4px]" role="img" aria-label="İktidar Barajı sıfır">
        {bars.map((_, index) => (
          <span key={index} className="h-5 flex-1 border-2 border-ink bg-paper/10 last:border-brick last:bg-brick/30" />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between font-crt text-sm leading-none text-paper/45">
        <span>0 · çöküş</span>
        <span>100 · zirve</span>
      </div>
    </div>
  );
}

export default function CollapseScene({ game, onRestart, onQuit }) {
  const collapse = game.collapse ?? {
    year: game.year,
    reason: 'İktidar Barajı sıfırlandı',
    title: 'HÜKÜMET DÜŞTÜ',
    subtitle: 'Ortak İktidar Barajı sıfırlandı. Koalisyon çöktü; bu masada herkes kaybetti.',
  };
  const country = COUNTRY_MAP[game.countryId];
  const previousEditions = (game.history ?? []).slice(-3).reverse();
  const players = game.players;

  return (
    <div className="scene-enter relative min-h-[100svh] overflow-hidden bg-[#120b0b] pb-10 text-paper">
      {/* Olağanüstü hâl arka planı */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(191,47,36,0.34),transparent_46%),radial-gradient(circle_at_10%_75%,rgba(23,19,15,0.8),transparent_45%),linear-gradient(180deg,#1c0f0d_0%,#0b0706_100%)]" />
        <div className="halftone-light absolute inset-0 opacity-[0.08]" />
        <div className="absolute inset-x-0 top-0 h-1.5 bg-brick" />
        <div className="absolute left-0 top-1/3 h-2 w-full bg-brick/15" />
        <div className="absolute left-0 top-2/3 h-2 w-full bg-brick/10" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-3 pt-[106px] sm:px-5 sm:pt-[112px] lg:pt-[76px]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 border-2 border-brick bg-ink/90 px-3 py-1.5 font-pixel text-[8px] uppercase tracking-[0.14em] text-[#ff9d91] shadow-pixelSm">
            <AlertTriangle size={13} aria-hidden="true" /> Son Baskı • Olağanüstü Yayın
          </div>
          <div className="font-crt text-base leading-none text-paper/60 sm:text-lg">
            {country.capital} • {collapse.year}. Yasama Yılı • {country.name}
          </div>
        </div>

        <article className="newspaper-sheet relative mx-auto w-full px-3.5 py-4 sm:px-7 sm:py-6 lg:px-10 lg:py-7">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b-2 border-ink pb-1.5 font-news text-[13px] font-bold uppercase tracking-[0.14em] text-ink/80 sm:text-sm">
            <span>KÜRSÜ ’96 • Son Dakika Baskısı</span>
            <span className="hidden md:inline">Fiyatı: 1 Siyasi Sermaye</span>
            <span>{country.capital} • 1996 Yayın Dönemi</span>
          </div>

          <header className="flex flex-col items-center py-3 sm:py-4">
            <div className="flex w-full items-center justify-center gap-2.5 sm:gap-4">
              <div className="hidden w-14 shrink-0 -rotate-2 border-2 border-ink shadow-pixelSm sm:block lg:w-16">
                <Flag code={country.flag} title={`${country.name} bayrağı`} />
              </div>
              <h1 className="text-center font-serif text-[30px] font-black uppercase leading-[0.86] tracking-[-0.025em] text-ink sm:text-[52px] lg:text-[68px]">
                {country.newspaper}
              </h1>
              <div className="hidden w-14 shrink-0 rotate-2 border-2 border-ink shadow-pixelSm sm:block lg:w-16">
                <Flag code={country.flag} title={`${country.name} bayrağı`} />
              </div>
            </div>
            <div className="mt-2.5 w-full border-y-[3px] border-double border-ink py-1 text-center font-news text-xs font-bold uppercase tracking-[0.26em] text-ink/75 sm:text-sm">
              Olağanüstü Sayı • Koalisyon Sona Erdi
            </div>
          </header>

          <div className="grid gap-5 border-b-2 border-ink pb-5 lg:grid-cols-12 lg:gap-7">
            <div className="flex flex-col lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 font-news text-lg font-bold uppercase tracking-[0.14em] text-brick">
                <span className="inline-block h-2.5 w-2.5 bg-brick" aria-hidden="true" />
                {collapse.year}. Yılın Şoku
                <span className="border-2 border-brick bg-brick px-2 py-0.5 font-pixel text-[8px] tracking-wider text-paper">SON DAKİKA</span>
              </div>
              <h2 className="mt-2 font-serif text-[52px] font-black uppercase leading-[0.86] tracking-[-0.025em] text-ink sm:text-[82px] xl:text-[104px]">
                {collapse.title}
              </h2>
              <p className="mt-3 border-l-4 border-brick pl-3 font-elite text-[18px] leading-snug text-ink/85 sm:text-[22px]">{collapse.subtitle}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
                <div>
                  <p className="text-[15px] leading-relaxed text-ink/85">
                    <strong>{locative(country.name)}</strong> {collapse.year}. yasama yılı tamamlanamadan <strong>İktidar Barajı</strong> sıfıra indi. {collapse.reason}.
                    Cumhurbaşkanı’nın kürsüsü boş kaldı; bakanlık masaları dağıldı; gazeteler erken baskıya gitti. Anayasa gereği dönem yarıda kesildi ve
                    Seçim Gecesi’ne gidilemedi.
                  </p>
                  <div className="mt-3 border-[3px] border-ink bg-[#f6ddd6] p-3">
                    <div className="flex items-start gap-2">
                      <Gavel size={20} className="mt-0.5 shrink-0 text-brick" aria-hidden="true" />
                      <div>
                        <div className="font-pixel text-[8px] uppercase tracking-wider text-brick">Çöküş Gerekçesi</div>
                        <div className="mt-1 font-serif text-xl font-black leading-tight text-ink">{collapse.reason}</div>
                        <p className="mt-1 text-xs leading-snug text-ink/70">
                          Baraj sıfırlandığında hangi aşamada olursa olsun oyun biter ve bu masadaki herkes kaybeder. Kazanan yoktur; yalnızca kapanan bir
                          dönemin gazetesi vardır.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mx-auto w-full max-w-[220px] rotate-[2deg] border-[5px] border-double border-brick px-3 py-2 text-center text-brick sm:mx-0">
                  <div className="font-pixel text-[11px] uppercase leading-relaxed tracking-wider">ERKEN SEÇİM</div>
                  <div className="my-1 h-[2px] bg-brick" />
                  <div className="font-news text-lg font-bold uppercase leading-none">Dönem Yarıda Kapandı</div>
                  <div className="mt-1 font-crt text-base leading-none">Seçim Gecesi İptal</div>
                </div>
              </div>
            </div>

            <aside className="flex flex-col gap-3 lg:col-span-4">
              <BarajCollapseArt />
              <div className="border-[3px] border-ink bg-white/40 p-3">
                <div className="font-pixel text-[8px] uppercase tracking-wider text-ink/55">Kapanış Tablosu</div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {INDICATORS.slice(0, 6).map((meta) => (
                    <div key={meta.key} className="border border-ink/20 bg-paper/70 px-2 py-1">
                      <div className="truncate font-news text-[13px] font-bold uppercase leading-none text-ink/60">{meta.short}</div>
                      <div className="mt-0.5 font-crt text-lg font-bold leading-none text-ink">{formatIndicatorValue(meta.key, game.indicators[meta.key])}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between border-t-2 border-dashed border-ink/20 pt-2 font-crt text-base leading-none text-ink/60">
                  <span>Kayıtlı yıl sonu gazetesi: {game.history?.length ?? 0}</span>
                  <span className="font-semibold text-brick">Baraj 0</span>
                </div>
              </div>
            </aside>
          </div>

          {/* Kabine ve arşiv */}
          <div className="grid gap-5 pt-4 lg:grid-cols-12 lg:gap-7">
            <section className="lg:col-span-8" aria-label="Düşen kabine">
              <h3 className="flex items-center gap-2 font-news text-xl font-extrabold uppercase leading-none tracking-wide text-brick">
                <span className="inline-block h-2.5 w-2.5 bg-ink" aria-hidden="true" /> Düşen Kabine
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {players.map((player) => {
                  const seat = SEAT_MAP[player.primarySeatId];
                  return (
                    <div key={player.id} className="flex items-center gap-2.5 border-2 border-ink/25 bg-white/35 px-2.5 py-2">
                      <PixelAvatar variant={seat?.avatar ?? 'president'} size={42} title={player.name} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-serif text-lg font-black leading-none text-ink">{player.name}</div>
                        <div className="mt-1 truncate font-news text-sm font-bold uppercase leading-none text-ink/60">
                          {player.seatIds.map((id) => SEAT_MAP[id]?.short ?? id).join(' + ')}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-pixel text-[6px] uppercase tracking-wider text-ink/40">Sermaye</div>
                        <div className="font-crt text-xl font-bold leading-none text-brick">{player.politicalCapital}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="lg:col-span-4" aria-label="Arşiv">
              <h3 className="flex items-center gap-2 font-news text-xl font-extrabold uppercase leading-none tracking-wide text-brick">
                <span className="inline-block h-2.5 w-2.5 bg-ink" aria-hidden="true" /> Bu Döneme Ait Manşetler
              </h3>
              {previousEditions.length > 0 ? (
                <ul className="mt-2.5 space-y-2">
                  {previousEditions.map((entry) => (
                    <li key={entry.year} className="border-l-4 border-ink bg-white/30 px-2.5 py-1.5">
                      <div className="font-crt text-sm leading-none text-ink/55">{entry.year}. Yıl • Baraj {Math.round(entry.powerThreshold)}</div>
                      <div className="mt-0.5 font-serif text-base font-black leading-tight text-ink">“{entry.headline}”</div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 border-l-4 border-ink bg-white/30 px-2.5 py-2 text-sm leading-snug text-ink/65">
                  Bu dönemde henüz yıl sonu gazetesi çıkmamıştı. İlk sayı, kapanış haberi oldu.
                </p>
              )}
              <p className="mt-3 border-2 border-dashed border-ink/30 px-2.5 py-2 font-elite text-[14px] leading-snug text-ink/70">
                “Baraj sıfırlanınca kürsü boş kalır, kameralar susar; geriye yalnızca manşet kalır.”
              </p>
            </section>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-1.5 border-t-[3px] border-double border-ink pt-2.5 text-center font-news text-sm font-semibold uppercase tracking-wider text-ink/55 sm:flex-row sm:text-left">
            <span>{country.newspaper} • Son Dakika Baskısı</span>
            <span>Haber: Meclis Muhabirleri • Tüm benzerlikler kurgusaldır</span>
          </div>
        </article>

        <div className="mx-auto mt-5 flex max-w-[1220px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="border-l-4 border-[#ff9d91] bg-black/25 px-3 py-2 font-crt text-lg leading-tight text-paper/70 sm:max-w-2xl">
            <strong className="text-[#ff9d91]">Bu masada herkes kaybetti.</strong> Aynı kadroyu aynı ülkeye geri gönderip 1. yıldan yeni bir sayfa
            açabilir ya da kurulum ekranına dönüp yeni bir kabine kurabilirsiniz.
          </p>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onRestart} className="btn-pixel btn-gold !py-3">
              <RotateCcw size={15} aria-hidden="true" /> Aynı Kadroyla Tekrar <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button type="button" onClick={onQuit} className="btn-pixel btn-cream !py-3">
              <LogOut size={15} aria-hidden="true" /> Ana Menü
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
