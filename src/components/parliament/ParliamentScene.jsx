import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Gavel, ShieldCheck, Sparkles, Tv, Vote } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { INDICATORS, formatIndicatorValue } from '../../data/indicators';
import { SEATS, SEAT_MAP, describeSeatList } from '../../data/seats';
import { ALIGN_BONUS, TAG_LABELS, getDirectiveChoices } from '../../data/directives';
import { getCardForSeat } from '../../data/ministryCards';
import { isPolicySubmitKey } from '../../utils/policyInput';
import {
  CENSURE_PENALTY,
  CONFIDENCE_BONUS,
  POLICY_TEXT_SLOTS,
  QUARTERS_PER_YEAR,
  VETO_COST,
  getActiveVoter,
  getAnnualDecisionView,
  getMinisterMetricRows,
  getMicroPoliciesView,
  getPlayerBySeat,
  getPresident,
  getQuarterProgress,
  getQuarterView,
  isAligned,
} from '../../game/engine';
import EffectChips from '../ui/EffectChips';
import Flag from '../ui/Flag';
import PixelAvatar from '../ui/PixelAvatar';
import Ticker from '../ui/Ticker';
import TipText from '../ui/TipText';
import ParliamentBackdrop from './ParliamentBackdrop';

const LETTERS = ['A', 'B', 'C'];

const VOTER_GROUPS_UI = [
  { key: 'workers', label: 'İşçiler', short: 'İŞÇ' },
  { key: 'business', label: 'İşveren', short: 'İŞV' },
  { key: 'retirees', label: 'Emekliler', short: 'EMK' },
  { key: 'youth', label: 'Gençler', short: 'GNÇ' },
  { key: 'bureaucracy', label: 'Bürokrasi', short: 'BÜRO' },
];

function VoterGroupBadges({ groups, deltaMap, compact = false }) {
  if (!groups) return null;
  return (
    <div className={`flex flex-wrap gap-1 ${compact ? '' : 'gap-1.5'}`}>
      {VOTER_GROUPS_UI.map((g) => {
        const value = Math.round(groups[g.key] ?? 50);
        const delta = deltaMap?.[g.key];
        const deltaText = delta ? (delta > 0 ? `+${delta}` : `${delta}`) : null;
        const tone = value < 35 ? 'border-[#8c3229] bg-[#3a1b18] text-[#ffb4aa]' : value < 50 ? 'border-[#8a6a1e] bg-[#3a2e12] text-[#ffd27a]' : 'border-[#3e6b3a] bg-[#1f3520] text-[#b9e7b1]';
        return (
          <span key={g.key} className={`inline-flex items-center gap-1 border px-1.5 py-0.5 font-crt text-[12px] leading-none ${tone}`} title={`${g.label}: ${value}/100`}>
            <span className="font-pixel text-[6px] uppercase tracking-wide">{g.short}</span>
            <span>{value}</span>
            {deltaText && <span className={delta > 0 ? 'text-[#b9e7b1]' : 'text-[#ffb4aa]'}>{deltaText}</span>}
          </span>
        );
      })}
    </div>
  );
}

const PHASE_BOARD = {
  parliament_budget: { kicker: 'BÜTÇE PAZARLIĞI', title: 'Hazine tahsisleri masada', tag: 'Bütçe Aşaması' },
  parliament_directive: { kicker: 'CUMHURBAŞKANI DİREKTİFİ', title: 'Yılın hattı belirleniyor', tag: 'Direktif Aşaması' },
  parliament_president: { kicker: 'LİDER KARARI', title: 'Cumhurbaşkanı kürsüde', tag: 'Lider Kararı' },
  parliament_decision: { kicker: 'EŞZAMANLI GİZLİ KARARLAR', title: 'Bakanlar kendi kararını veriyor', tag: 'Karar Aşaması' },
  parliament_vote: { kicker: 'MECLİS OYLAMASI', title: 'Gensoru mu, güven mi?', tag: 'Oylama Aşaması' },
  parliament_veto: { kicker: 'CUMHURBAŞKANI VETOSU', title: 'Yıllık veto hakkı masada', tag: 'Veto Aşaması' },
  parliament_result: { kicker: 'OYLAMA SONUCU', title: 'Meclis kararını verdi', tag: 'Sonuç' },
};

function getSpeakerInfo(game, actorId = null) {
  const president = getPresident(game);
  const presidentSeat = SEAT_MAP.president;

  if (game.phase === 'parliament_budget') {
    const treasuryPlayer = getPlayerBySeat(game, 'treasury');
    return {
      seat: SEAT_MAP.treasury,
      player: treasuryPlayer,
      line: 'Yıl başı bütçe masası açık. Kimi kısmalı, kime yatırım yapmalı? Bütçe kararı sadakati ve karar etkisini belirler.',
    };
  }
  if (game.phase === 'parliament_directive') {
    return {
      seat: presidentSeat,
      player: president,
      line: 'Kabineyi bu yıl hangi hatla yöneteceğiz? Direktifi seçin; bakanlar ona göre icraat yapacak.',
    };
  }
  if (game.phase === 'parliament_president' || game.phase === 'parliament_decision') {
    const annualView = getAnnualDecisionView(game, actorId);
    const ownPending = annualView.myPendingCards[0];
    const ownDecided = annualView.myDecidedCards[0];
    if (ownPending) {
      return {
        seat: ownPending.seat,
        player: ownPending.player,
        line: `“${ownPending.card.title}” masamda. Kararımı diğer bakanları beklemeden gizlice verebilirim.`,
      };
    }
    if (ownDecided) {
      return {
        seat: ownDecided.seat,
        player: ownDecided.player,
        line: 'Kendi kararımı verdim. Diğer kabine üyelerinin gizli imzaları bekleniyor.',
      };
    }
    return {
      seat: presidentSeat,
      player: president,
      line: 'Kabine üyeleri kendi gizli kararlarını eşzamanlı veriyor.',
    };
  }
  if (game.phase === 'parliament_vote') {
    const voter = getActiveVoter(game);
    if (voter) {
      return {
        seat: voter.seat,
        player: voter.player,
        line: `Meclis toplandı. ${voter.weight === 2 ? 'İki oyumla' : 'Oyumla'} güven mi, gensoru mu? Karar bende.`,
      };
    }
  }
  if (game.phase === 'parliament_veto') {
    return {
      seat: presidentSeat,
      player: president,
      line: 'Gensoru kabul edildi. Yıllık veto hakkımı kullanıyor muyum? Bu karar hükümetin kaderini belirleyecek.',
    };
  }
  if (game.phase === 'parliament_result') {
    const outcome = game.parliamentResult?.outcome;
    return {
      seat: presidentSeat,
      player: president,
      line:
        outcome === 'confidence'
          ? 'Meclis hükümete güvendi. Şimdi söz sırada kameralarda; gazeteciler kapıda bekliyor.'
          : outcome === 'veto'
            ? 'Veto gensoruyu durdurdu. Bedeli barajdan düştü ama hükümet ayakta.'
            : 'Gensoru geçti, yara büyük. Toparlanmak için anlatacak bir hikâyemiz olmalı.',
    };
  }
  return { seat: presidentSeat, player: president, line: 'Meclis kürsüsü yayında.' };
}

function TurnBoard({ game, country }) {
  const board = PHASE_BOARD[game.phase] ?? PHASE_BOARD.parliament_directive;
  return (
    <div className="mx-auto mb-2.5 flex w-full max-w-4xl items-center justify-between gap-2 border-[3px] border-gold/80 bg-[#120e0b]/95 px-2.5 py-2 shadow-[4px_4px_0_rgba(0,0,0,0.55)] sm:px-4">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <span className="h-2.5 w-2.5 animate-blink border border-ink bg-gold" />
        <span className="hidden h-2.5 w-2.5 border border-ink bg-gold sm:block" />
      </div>
      <div className="min-w-0 flex-1 text-center">
        <div className="font-pixel text-[7px] uppercase tracking-[0.16em] text-gold sm:text-[8px]">
          {board.kicker} <span className="text-paper/40">•</span> {game.year}. YASAMA YILI
        </div>
        <div className="mt-1 truncate font-serif text-lg font-black leading-none text-paper sm:text-2xl">{board.title}</div>
      </div>
      <div className="flex items-center gap-2">
        <Flag code={country.flag} className="hidden w-8 sm:block" title={`${country.name} bayrağı`} />
        <span className="hidden border-2 border-paper/25 px-2 py-1 font-pixel text-[7px] uppercase leading-none text-paper/75 md:inline-block">
          {board.tag}
        </span>
      </div>
    </div>
  );
}

function DirectiveSummary({ game }) {
  const directive = game.directive;
  return (
    <div className="border-2 border-gold/55 bg-gold/10 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-pixel text-[7px] uppercase tracking-wider text-gold">Cumhurbaşkanı Direktifi</span>
        {directive && (
          <span className="border border-gold/50 bg-ink px-1.5 py-0.5 font-crt text-sm leading-none text-gold">
            Uyum: {TAG_LABELS[directive.alignTag] ?? directive.alignTag}
          </span>
        )}
      </div>
      {directive ? (
        <>
          <div className="mt-1 font-news text-lg font-bold uppercase leading-none text-paper">{directive.title}</div>
          <p className="mt-1 text-xs leading-snug text-paper/65">{directive.desc}</p>
          <EffectChips className="mt-2" effects={directive.effects} baraj={directive.baraj} compact />
          <p className="mt-1.5 text-[11px] font-medium leading-snug text-gold/90">
            Bu etiketli bakan kararları: +{ALIGN_BONUS.capital} Siyasi Sermaye, +{ALIGN_BONUS.baraj} Baraj.
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-xs leading-snug text-paper/65">
          Henüz yayımlanmadı. Sağdaki üç hattan biri seçilecek; bakan kararlarının uyum primi buna göre belirlenecek.
        </p>
      )}
    </div>
  );
}

function CabinetStrip({ game, activeSeatId, activePlayerId }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/45">Kabine Locası</span>
        <span className="font-crt text-sm leading-none text-paper/45">6 koltuk • sadakat görünür</span>
      </div>
      <div className="grid grid-cols-6 gap-1">
        {SEATS.map((seat) => {
          const player = getPlayerBySeat(game, seat.id);
          const isActive = seat.id === activeSeatId;
          const loyalty = game.seatLoyalty?.[seat.id] ?? 65;
          const loyaltyTone = loyalty < 35 ? 'text-[#ff9d91]' : loyalty < 55 ? 'text-[#ffd27a]' : 'text-[#9bd493]';
          return (
            <div
              key={seat.id}
              title={`${seat.title} — ${player?.name ?? '—'} | Sadakat: ${loyalty}/100`}
              className={`flex min-w-0 flex-col items-center border-2 px-0.5 pb-1 pt-1.5 ${isActive ? 'border-gold bg-gold/15' : 'border-paper/10 bg-black/25'}`}
            >
              <PixelAvatar variant={seat.avatar} size={28} framed={false} title={seat.short} />
              <span className={`mt-1 w-full truncate text-center font-news text-[10px] font-bold uppercase leading-none ${isActive ? 'text-gold' : 'text-paper/65'}`}>
                {seat.short}
              </span>
              <span className={`mt-0.5 w-full truncate text-center font-crt text-[12px] leading-none ${player?.id === activePlayerId ? 'text-gold' : 'text-paper/40'}`}>
                {player?.name ?? '—'}
              </span>
              <span className={`mt-0.5 font-crt text-[11px] leading-none ${loyaltyTone}`}>Sad {loyalty}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StagePanel({ game, speaker, activeSeatId, activePlayerId }) {
  const player = speaker.player;
  return (
    <aside className="dark-panel relative flex flex-col gap-3 bg-[#17130f]/90 p-3 sm:p-4 xl:sticky xl:top-[68px] xl:self-start">
      <div className="speech-bubble bg-paper px-3.5 py-3 text-ink">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-brick">{speaker.seat.title}</span>
          <span className="font-crt text-sm leading-none text-ink/50">SÖZ: {player?.name}</span>
        </div>
        <p className="mt-1.5 font-elite text-[15px] leading-snug sm:text-base">{speaker.line}</p>
      </div>

      <div className="mt-3 flex items-end gap-3">
        <div className="relative shrink-0">
          <div className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(237,193,90,0.5),transparent_68%)] blur-md" aria-hidden="true" />
          <PixelAvatar variant={speaker.seat.avatar} size={96} className="relative z-10" title={`${player?.name} — ${speaker.seat.title}`} />
        </div>
        <div className="min-w-0 pb-0.5">
          <div className="font-pixel text-[7px] uppercase tracking-[0.14em] text-gold">{speaker.seat.role}</div>
          <div className="mt-1.5 font-serif text-2xl font-black leading-none text-paper sm:text-[28px]">{player?.name ?? '—'}</div>
          <div className="mt-1 font-news text-base font-semibold uppercase leading-tight text-paper/70">{speaker.seat.title}</div>
          {player && player.seatIds.length > 1 && (
            <div className="mt-1.5 inline-block border border-paper/25 bg-black/30 px-1.5 py-1 font-crt text-sm leading-none text-gold">
              Çifte görev: {describeSeatList(player.seatIds)}
            </div>
          )}
          <div className="mt-1.5 font-crt text-base leading-none text-paper/60">
            Siyasi Sermaye: <span className="text-gold">{player?.politicalCapital ?? 0}</span>
            {player?.stats?.vetoUses > 0 && <span className="ml-2 text-paper/45">Veto kullanımı: {player.stats.vetoUses}</span>}
          </div>
        </div>
      </div>

      <DirectiveSummary game={game} />
      <CabinetStrip game={game} activeSeatId={activeSeatId} activePlayerId={activePlayerId} />
    </aside>
  );
}

function OptionCard({ letter, title, description, effects, baraj, capital, aligned, badge, actionLabel, onSelect, hotkey, note, extra, disabled = false }) {
  return (
    <article
      className={`flex h-full flex-col border-[3px] border-ink bg-[#fbf5e6] p-3 shadow-pixelSm transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-pixel ${
        aligned ? 'ring-[3px] ring-[#c28a22] ring-offset-2 ring-offset-paper' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center border-[3px] border-ink bg-ink font-pixel text-[11px] text-gold">{letter}</span>
        <div className="flex flex-col items-end gap-1">
          {aligned && (
            <span className="inline-flex items-center gap-1 border-2 border-[#9a6b16] bg-[#f8e8b5] px-1.5 py-0.5 font-pixel text-[6px] uppercase leading-tight tracking-wide text-[#5b3e08]">
              <Check size={9} aria-hidden="true" /> Direktife Uygun
            </span>
          )}
          {badge && <span className="border-2 border-ink/25 bg-paper px-1.5 py-0.5 font-crt text-sm leading-none text-ink/65">{badge}</span>}
        </div>
      </div>
      <h4 className="mt-2 font-news text-[22px] font-bold uppercase leading-[0.94] text-ink">{title}</h4>
      <p className="mt-1.5 text-[13px] leading-snug text-ink/75">{description}</p>
      {extra}
      <div className="mt-2.5 border-t-2 border-dashed border-ink/20 pt-2">
        <EffectChips effects={effects} baraj={baraj} capital={capital} compact />
      </div>
      {aligned && (
        <div className="mt-2 bg-[#f8e8b5] px-2 py-1 text-[11px] font-semibold leading-snug text-[#5b3e08]">
          Uyum primi: +{ALIGN_BONUS.capital} Siyasi Sermaye, +{ALIGN_BONUS.baraj} Baraj
        </div>
      )}
      {note && <p className="mt-2 text-[11px] italic leading-snug text-ink/55">{note}</p>}
      <div className="mt-auto pt-3">
        <button type="button" disabled={disabled} onClick={onSelect} className="btn-pixel btn-primary w-full !py-2 !text-[9px] disabled:cursor-not-allowed disabled:opacity-50">
          {actionLabel}
          <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-paper/50 px-1 font-pixel text-[7px] text-paper/90">{hotkey}</span>
        </button>
      </div>
    </article>
  );
}

function VoteTally({ game, showRemaining = true }) {
  const vote = game.vote;
  const ballots = vote?.ballots ?? [];
  const confidence = ballots.filter((b) => b.ballot === 'confidence').reduce((sum, b) => sum + b.weight, 0);
  const censure = ballots.filter((b) => b.ballot === 'censure').reduce((sum, b) => sum + b.weight, 0);
  const remaining = (vote?.order?.length ?? 6) - ballots.length;

  return (
    <div className="flex flex-col border-[3px] border-ink bg-[#17130f] p-3 text-paper">
      <div className="flex items-center justify-between gap-2 border-b border-paper/15 pb-2">
        <span className="font-pixel text-[8px] uppercase tracking-wider text-gold">Oylama Tablosu</span>
        <span className="font-crt text-sm leading-none text-paper/55">Toplam 7 ağırlık</span>
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <div className="border-2 border-[#4a7a45] bg-[#1f3520] p-2">
          <div className="font-pixel text-[7px] uppercase tracking-wide text-[#9bd493]">Güven</div>
          <div className="mt-1 font-serif text-3xl font-black leading-none text-[#b9e7b1]">{confidence}</div>
        </div>
        <div className="border-2 border-[#8c3229] bg-[#3a1b18] p-2">
          <div className="font-pixel text-[7px] uppercase tracking-wide text-[#ff9d91]">Gensoru</div>
          <div className="mt-1 font-serif text-3xl font-black leading-none text-[#ffb4aa]">{censure}</div>
        </div>
      </div>
      <div className="mt-2.5 flex min-h-[24px] flex-col gap-1">
        {ballots.length === 0 && <span className="font-crt text-base leading-tight text-paper/45">Henüz oy kullanılmadı. İlk söz Cumhurbaşkanı’nın (2 oy).</span>}
        {ballots.map((ballot, index) => {
          const seat = SEAT_MAP[ballot.seatId];
          return (
            <div key={`${ballot.seatId}-${index}`} className="flex items-center justify-between gap-2 border-b border-dashed border-paper/10 pb-1 last:border-0 last:pb-0">
              <span className="truncate font-news text-sm font-semibold uppercase leading-none text-paper/75">
                {seat.short} <span className="text-paper/40">• {game.players.find((p) => p.id === ballot.playerId)?.name}</span>
              </span>
              <span className={`inline-flex shrink-0 items-center gap-1 border px-1.5 py-0.5 font-pixel text-[7px] uppercase leading-none ${
                ballot.ballot === 'confidence' ? 'border-[#4a7a45] bg-[#1f3520] text-[#b9e7b1]' : 'border-[#8c3229] bg-[#3a1b18] text-[#ffb4aa]'
              }`}>
                {ballot.ballot === 'confidence' ? 'Güven' : 'Gensoru'} • {ballot.weight} oy
              </span>
            </div>
          );
        })}
      </div>
      {showRemaining && remaining > 0 && (
        <div className="mt-auto border-t border-paper/15 pt-2 font-crt text-base leading-tight text-paper/50">
          Sırada {remaining} koltuk var. Gensoru için 4 ağırlık gerekiyor.
        </div>
      )}
    </div>
  );
}

function MinisterMetricsPanel({ game }) {
  const rows = getMinisterMetricRows(game);
  const riskCount = rows.filter((r) => r.coupRisk).length;
  return (
    <details className="mx-auto mb-2.5 w-full max-w-4xl border-2 border-paper/15 bg-[#120e0b]/90 px-3 py-2">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Bakan Metrikleri {riskCount > 0 ? `• ${riskCount} risk` : ''}</span>
        <span className="font-crt text-[12px] leading-none text-paper/40">Sadakat • Halk Desteği • Çalışkanlık (aç/kapat)</span>
      </summary>
      <div className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.seatId}
            className={`flex items-center justify-between gap-2 border px-2 py-1 font-crt text-[12px] leading-none ${
              row.coupRisk ? 'border-brick bg-brick/20 text-[#ffb4aa]' : 'border-paper/10 bg-black/20 text-paper/70'
            }`}
            title={row.coupRisk ? `Darbe/muhtıra riski: ${Math.round(row.riskScore)}` : `${row.seatTitle} — ${row.playerName ?? 'boş'}`}
          >
            <span className="truncate font-news text-sm font-semibold uppercase leading-none text-paper/80">{row.seatLabel}</span>
            <span>
              Sad {row.loyalty} • Dest {Math.round(row.publicSupport)} • Çlk {Math.round(row.diligence)}
              {row.coupRisk ? ' • RİSK' : ''}
            </span>
          </div>
        ))}
      </div>
    </details>
  );
}

function QuarterPanel({
  game,
  localPlayerId,
  effectiveActorId,
  seatPlayers,
  deviceActorId,
  onDeviceActorChange,
  showDeviceSelector = false,
  online = false,
  onQuarterDecision,
  onPolicyText,
  onResolveQuarter,
  onAdvanceQuarter,
  onQuarterEvent,
  onSavePolicyDraft,
  isHost = true,
}) {
  const progress = getQuarterProgress(game);
  const viewActorId = effectiveActorId || '__none__';
  const qView = getQuarterView(game, viewActorId);
  const [policyText, setPolicyText] = useState('');
  const [policyFeedback, setPolicyFeedback] = useState(null);
  const [submittingPolicy, setSubmittingPolicy] = useState(false);
  useEffect(() => {
    setPolicyText('');
    setPolicyFeedback(null);
    setSubmittingPolicy(false);
  }, [effectiveActorId, game.id, game.year, progress.quarter]);
  useEffect(() => {
    if (typeof qView?.policyDraft === 'string') setPolicyText(qView.policyDraft);
  }, [qView?.policyDraft]);
  const myPlayer = seatPlayers.find((player) => player.id === effectiveActorId) || null;
  const mySeatIds = new Set(myPlayer?.seatIds ?? []);
  const myPolicyCount = effectiveActorId ? (progress.policyCounts[effectiveActorId] ?? 0) : 0;
  const myPolicyEntries = effectiveActorId ? (qView.myPolicyTexts?.[effectiveActorId] ?? []) : [];
  const myCards = qView.myCards ?? [];
  const cabinetStatus = qView.cabinetStatus ?? [];
  const resolution = qView.resolution;
  const resolutionKey = resolution ? `${resolution.year}-${resolution.quarter}` : null;
  const [dismissedResolutionKey, setDismissedResolutionKey] = useState(null);
  const showResolutionModal = Boolean(resolution && progress.resolved && resolutionKey && dismissedResolutionKey !== resolutionKey);
  const canWrite = Boolean(myPlayer) && Boolean(effectiveActorId) && myPolicyCount < POLICY_TEXT_SLOTS && !progress.resolved;
  const hiddenChoices = game.quarterSession?.hiddenChoiceCount ?? 0;
  const hiddenWriters = game.quarterSession?.hiddenPolicyWriterCount ?? 0;

  const submitPolicy = async () => {
    if (submittingPolicy) return;
    const clean = policyText.trim();
    if (!canWrite || !effectiveActorId || clean.length < 10) return;
    if (typeof onPolicyText !== 'function') {
      setPolicyFeedback({
        type: 'error',
        message: 'Politika kaydetme servisi kullanılamıyor. Yazdığın metin korunuyor.',
      });
      return;
    }
    setSubmittingPolicy(true);
    setPolicyFeedback(null);
    try {
      const result = await onPolicyText(clean, effectiveActorId);
      if (result === null || result === false) {
        setPolicyFeedback({
          type: 'error',
          message: 'Politika metni kaydedilemedi. Yazdığın metin korunuyor; lütfen tekrar dene.',
        });
        return;
      }
      setPolicyText('');
      const nextCount = Math.min(POLICY_TEXT_SLOTS, myPolicyCount + 1);
      setPolicyFeedback({
        type: 'success',
        message: `Politika metni kaydedildi (${nextCount}/${POLICY_TEXT_SLOTS}). İçerik yıl sonuna kadar gizli kalır.`,
      });
    } catch (err) {
      const detail = err?.message ? ` (${err.message})` : '';
      setPolicyFeedback({
        type: 'error',
        message: `Politika metni kaydedilemedi${detail}. Yazdığın metin korunuyor; lütfen tekrar dene.`,
      });
    } finally {
      setSubmittingPolicy(false);
    }
  };

  const handlePolicyKeyDown = (event) => {
    if (!isPolicySubmitKey(event)) return;
    event.preventDefault();
    void submitPolicy();
  };

  return (
    <div className="mx-auto mb-2.5 w-full max-w-4xl border-2 border-paper/15 bg-[#120e0b]/95 px-3 py-2.5 text-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper/10 pb-2">

            {(qView?.theme || qView?.event || qView?.leakTeaser || qView?.myGoal) && (
        <div className="mb-2 flex flex-col gap-2 border border-paper/10 bg-black/25 p-2">
          <div className="flex flex-wrap items-center gap-2">
            {qView?.theme?.label && <span className="border border-gold/35 bg-gold/10 px-2 py-0.5 font-pixel text-[7px] uppercase tracking-wider text-gold">Gündem: {qView?.theme?.label}</span>}
            {qView?.leakTeaser && <span className="font-crt text-sm text-paper/60">{qView.leakTeaser}</span>}
          </div>
          {qView?.myGoal?.title && <div className="font-body text-[12px] text-paper/75">Kişisel hedef: <span className="text-paper">{qView?.myGoal?.title}</span></div>}
          {qView?.event?.card && !qView?.event?.chosenOptionId && (
            <div className="border border-brick/35 bg-brick/10 p-2">
              <p className="font-pixel text-[7px] uppercase tracking-wider text-brick">Olay: {qView.event.card.title}</p>
              <p className="mt-1 font-body text-[12px] text-paper/75">{qView.event.card.desc}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(qView.event.card.options || []).map((opt) => (
                  <button key={opt.id} type="button" onClick={() => onQuarterEvent?.(opt.id, effectiveActorId)} className="border-2 border-paper/25 bg-black/20 px-2 py-1 font-pixel text-[7px] uppercase tracking-wider text-paper hover:border-gold hover:text-gold">{opt.label}</button>
                ))}
              </div>
            </div>
          )}
          {qView?.event?.chosenLabel && <div className="font-body text-[12px] text-paper/70">Olay yanıtı: <span className="text-paper">{qView.event.chosenLabel}</span></div>}
          {qView?.guided && !qView?.resolved && <div className="font-body text-[12px] text-paper/65">İpucu: Yüksek riskli seçenek barajı daha sert etkiler.</div>}
          {qView?.resolution?.decisionBreakdown?.length > 0 && (
            <details className="border border-paper/10 bg-black/20 p-2">
              <summary className="cursor-pointer font-pixel text-[7px] uppercase tracking-wider text-gold">Karar dökümü ({qView.resolution.decisionBreakdown.length})</summary>
              <div className="mt-2 space-y-1">
                {qView.resolution.decisionBreakdown.slice(0,6).map((row, i) => (
                  <p key={row.stepId || i} className="font-body text-[11px] text-paper/75">{row.title}: <span className="text-paper">{row.label}</span></p>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-gold">Çeyrek kararları</span>
          <span className="font-crt text-[11px] leading-none text-paper/45">Amaç: barajı koru, {game.termYears} yılı tamamla</span>
          <span className="border border-paper/20 bg-black/30 px-1.5 py-0.5 font-crt text-sm leading-none text-paper/70">
            {progress.quarter}/{QUARTERS_PER_YEAR}. Çeyrek
          </span>
          <span className="border border-paper/20 bg-black/30 px-1.5 py-0.5 font-crt text-sm leading-none text-paper/70">
            Karar {progress.decisionCount}/{progress.decisionTotal}
          </span>
          <span className="border border-paper/20 bg-black/30 px-1.5 py-0.5 font-crt text-sm leading-none text-paper/70">
            Politika {progress.policyCount}/{progress.policyTotalNeeded}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showDeviceSelector && seatPlayers.length > 0 && (
            <label className="flex items-center gap-1.5 font-crt text-sm leading-none text-paper/55">
              Ekrandaki oyuncu
              <select
                value={deviceActorId || effectiveActorId || ''}
                onChange={(event) => onDeviceActorChange?.(event.target.value)}
                className="border border-paper/25 bg-[#1c1512] px-1.5 py-1 text-paper"
              >
                {seatPlayers.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {effectiveActorId && myPlayer && (
            <span className="border border-teal/50 bg-teal/10 px-1.5 py-1 font-crt text-sm leading-none text-[#9bd493]">
              {online ? `Ekranın: ${myPlayer.name}` : `Bu cihazda: ${myPlayer.name}`}
            </span>
          )}
        </div>
      </div>

      {(hiddenChoices > 0 || hiddenWriters > 0) && (
        <p className="mt-1.5 border-l-2 border-gold/60 pl-2 font-crt text-[12px] leading-snug text-paper/50">
          Fog of War: {hiddenChoices} gizli çeyrek seçimi ve {hiddenWriters} gizli politika yazarı yıl sonuna kadar saklı. Yıl sonu gazetesinde
          toplu olarak açıklanır.
        </p>
      )}

      <div className="mt-2 border-2 border-paper/10 bg-black/15 p-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Senin Karar Kartların</span>
          <span className="font-crt text-[11px] leading-none text-paper/40">Sadece senin koltukların</span>
        </div>
        {myCards.length > 0 ? (
          <div className="mt-1.5 grid gap-1.5 md:grid-cols-2">
            {myCards.map((card) => (
              <div key={card.id} className="border border-paper/25 bg-black/25 px-2 py-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-news text-sm font-bold uppercase leading-none text-paper/85">
                    {card.title} <span className="font-crt text-[11px] normal-case text-paper/40">• {card.seat?.short ?? card.seatId}</span>
                  </span>
                  {card.chosen && (
                    <span className="border border-teal/40 bg-teal/15 px-1.5 py-0.5 font-crt text-[11px] leading-none text-[#9bd493]">
                      Seçtiğin: {card.chosen.label}
                    </span>
                  )}
                </div>
                {!card.decided && (
                  <>
                    <p className="mt-1 font-crt text-[12px] leading-snug text-paper/55">{card.prompt}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {card.options.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          disabled={progress.resolved || card.decided}
                          onClick={() => onQuarterDecision?.(card.id, option.id, effectiveActorId)}
                          className="border border-paper/20 bg-black/25 px-1.5 py-0.5 font-crt text-[12px] leading-none text-paper/70 hover:bg-black/45 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span className="block">{option.label}</span>
                          {option.risk?.label && <span className="mt-0.5 block font-body text-[10px] normal-case tracking-normal opacity-75">{option.risk.label}</span>}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 font-crt text-[12px] leading-snug text-paper/50">
            {effectiveActorId ? 'Bu ekranda görüntülenecek aktif karar kartı yok.' : 'Karar kartını görmek için ekrandaki oyuncuyu seç.'}
          </p>
        )}
      </div>

      <details className="mt-2 border-2 border-paper/10 bg-black/15 px-2 py-1.5">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-1.5 [&::-webkit-details-marker]:hidden">
          <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Kabine Karar Durumu ({cabinetStatus.filter((r) => r.status === 'done').length}/{cabinetStatus.length})</span>
          <span className="font-crt text-[11px] leading-none text-paper/40">aç/kapat</span>
        </summary>
        <div className="mt-1.5 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {cabinetStatus.map((row) => {
            const own = mySeatIds.has(row.seatId);
            const done = row.status === 'done';
            return (
              <div
                key={row.seatId}
                className={`flex items-center justify-between gap-2 border px-2 py-1 font-crt text-[12px] leading-none ${
                  own ? 'border-gold/40 bg-gold/10 text-paper/80' : 'border-paper/10 bg-black/20 text-paper/60'
                }`}
              >
                <span className="min-w-0 truncate">
                  <strong className="font-news text-sm uppercase">{row.seatShort ?? row.seatId}</strong>
                  <span className="ml-1.5 text-paper/45">{row.playerName ?? '—'}</span>
                  {own && <span className="ml-1.5 text-gold">(Sen)</span>}
                </span>
                <span className={`shrink-0 border px-1.5 py-0.5 ${done ? 'border-teal/40 bg-teal/15 text-[#9bd493]' : 'border-gold/30 bg-gold/5 text-[#ffd27a]'}`}>
                  {row.statusLabel ?? (done ? 'Karar verdi' : 'Karar veriyor...')}
                </span>
              </div>
            );
          })}
        </div>
      </details>

      <div className="mt-2 grid gap-2 border-t border-paper/10 pt-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">
              Politika Yazımı • {myPlayer?.name ?? 'Oyuncu'} ({myPolicyCount}/{POLICY_TEXT_SLOTS})
            </span>
            <span className="font-crt text-[11px] leading-none text-paper/40">AI varsa Edge, yoksa yerel motor</span>
          </div>
          <textarea
            value={policyText}
            onChange={(event) => {
              setPolicyText(event.target.value);
              if (policyFeedback?.type === 'error') setPolicyFeedback(null);
            }}
            onKeyDown={handlePolicyKeyDown}
            disabled={!canWrite || submittingPolicy}
            maxLength={600}
            rows={2}
            aria-label="Politika metni"
            placeholder={canWrite ? 'Bu çeyrek için politika metnini yaz (10–600 karakter)...' : progress.resolved ? 'Çeyrek çözümlendi.' : 'Bu çeyrek için 3 politika metni tamamlandı.'}
            className="mt-1 w-full resize-y border border-paper/20 bg-black/30 px-2 py-1.5 text-[13px] leading-snug text-paper placeholder:text-paper/30 disabled:opacity-50"
          />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-crt text-[11px] leading-none text-paper/40">
              {policyText.trim().length}/600 karakter • Enter: gönder • Shift+Enter: yeni satır
            </span>
            <button
              type="button"
              disabled={!canWrite || submittingPolicy || policyText.trim().length === 0}
              onClick={() => onSavePolicyDraft(policyText, effectiveActorId)}
              className="btn-pixel !py-1.5 !text-[8px] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Taslağı Kaydet
            </button>
            {showDeviceSelector && (
              <button
                type="button"
                onClick={() => {
                  if (seatPlayers.length > 0) {
                    const idx = seatPlayers.findIndex((p) => p.id === effectiveActorId);
                    const next = seatPlayers[(idx + 1) % seatPlayers.length];
                    if (next) onDeviceActorChange?.(next.id);
                  }
                }}
                className="btn-pixel !py-1.5 !text-[8px]"
              >
                Sırayı Devret
              </button>
            )}
            <button
              type="button"
              disabled={!canWrite || submittingPolicy || policyText.trim().length < 10}
              onClick={() => void submitPolicy()}
              className="btn-pixel !py-1.5 !text-[8px] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {submittingPolicy ? 'Gönderiliyor...' : 'Politika Metnini Gönder'}
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            {policyFeedback && (
              <div
                role={policyFeedback.type === 'error' ? 'alert' : 'status'}
                className={`mt-1.5 border-2 px-2 py-1.5 font-crt text-[12px] leading-snug ${
                  policyFeedback.type === 'error'
                    ? 'border-brick/50 bg-brick/15 text-[#ffb4aa]'
                    : 'border-teal/50 bg-teal/15 text-[#9bd493]'
                }`}
              >
                {policyFeedback.message}
              </div>
            )}
          </div>
          {myPolicyEntries.length > 0 && (
            <div className="mt-1.5 grid gap-1">
              {myPolicyEntries.map((entry) => (
                <div key={entry.slot} className="border border-paper/10 bg-black/20 px-2 py-1 font-crt text-[12px] leading-tight text-paper/65">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-gold">{entry.slot}. politika</span>
                    <span className="border border-teal/40 bg-teal/15 px-1.5 py-0.5 font-pixel text-[6px] uppercase tracking-wider text-[#9bd493]">
                      Kaydedildi
                    </span>
                  </div>
                  <span className="mt-0.5 block">
                    {entry.text.slice(0, 120)}
                    {entry.text.length > 120 ? '…' : ''}
                  </span>
                  <span className="block text-paper/35">{entry.engine === 'ai-hook' ? 'AI değerlendirmesi' : 'Kural tabanlı değerlendirme'} • {entry.note}</span>
                  {entry.aiFallback && (
                    <span
                      role="status"
                      className="mt-1 block border-l-2 border-[#ffcc80] pl-1.5 font-crt text-[11px] leading-snug text-[#ffcc80]"
                    >
                      AI uyarısı: {entry.fallbackReason || 'AI değerlendirmesi alınamadı; kural tabanlı motor kullanıldı.'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-2 border-l-0 border-paper/10 md:border-l md:pl-2">
          <div>
            <div className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Çeyrek Durumu</div>
            {progress.resolved && resolution ? (
              <div className="mt-1.5 border border-teal/40 bg-teal/10 px-2 py-1.5 font-crt text-[12px] leading-snug text-paper/75">
                <strong className="text-[#9bd493]">{resolution.quarter}. çeyrek çözümlendi.</strong> {resolution.decisionCount} karar +{' '}
                {resolution.policyTextCount} politika metni uygulandı.
                {resolution.packageNeutralCount > 0 && (
                  <span className="block text-paper/50">
                    AI değerlendirmesi: {resolution.aiEvaluationCount ?? resolution.evaluatedPolicyTextCount ?? 0} kayıt •{' '}
                    {resolution.packageNeutralCount} paket kaydı nötr (ek etki yok)
                  </span>
                )}
                <span className="block text-paper/50">
                  Baraj {resolution.baraj > 0 ? '+' : ''}
                  {resolution.baraj} • Motor: {(resolution.engines || []).join(', ') || 'kural tabanlı'}
                </span>
                {resolution.aiFallback && (
                  <span role="alert" className="mt-1 block border-l-2 border-[#ffcc80] pl-1.5 text-[#ffcc80]">
                    AI uyarısı: AI değerlendirmesi alınamadı; {resolution.fallbackCount ?? resolution.policyTextCount} politika kaydı için
                    kural tabanlı motor kullanıldı.
                  </span>
                )}
                {(resolution.policyNotes || []).length > 0 && (
                  <span className="mt-1 block border-l-2 border-gold/50 pl-1.5 text-paper/60">
                    AI notu: {resolution.policyNotes[0].note}
                  </span>
                )}
                <span className="block text-paper/45">Seçimlerin kimliği yıl sonunda gazetede açıklanacak.</span>
                <button type="button" onClick={() => setDismissedResolutionKey(null)} className="mt-2 border border-gold/40 bg-gold/10 px-2 py-1 font-pixel text-[7px] uppercase tracking-wider text-gold hover:bg-gold/20">Sonuç Raporunu Aç</button>
              </div>
            ) : (
              <p className="mt-1.5 font-crt text-[12px] leading-snug text-paper/50">
                Her çeyrekte en az {progress.decisionTotal} karar ve her bakan/Cumhurbaşkanı için {POLICY_TEXT_SLOTS} politika metni gerekir.
                {!progress.ready ? ' Tamamlanınca host çeyreği çözümleyebilir.' : ' Tüm adımlar tamam; çözümlenebilir.'}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {!progress.resolved ? (
              <button
                type="button"
                disabled={!progress.ready || !isHost}
                onClick={onResolveQuarter}
                className="btn-pixel btn-gold !py-2 !text-[8px] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Çeyreği Çözümle
              </button>
            ) : progress.quarter < QUARTERS_PER_YEAR ? (
              <button
                type="button"
                disabled={!isHost}
                onClick={onAdvanceQuarter}
                className="btn-pixel btn-primary !py-2 !text-[8px] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {progress.quarter + 1}. Çeyreğe Geç
              </button>
            ) : (
              <span className="border border-paper/20 px-2 py-1 font-crt text-[12px] leading-none text-paper/50">Yılın son çeyreği tamamlandı.</span>
            )}
            {!isHost && <span className="self-center font-crt text-[11px] leading-none text-paper/40">Çözümleme/geçiş yetkisi hostta.</span>}
          </div>
        </div>
      </div>

      {showResolutionModal && resolution && (() => {
        const presidentName = game.players?.find((p) => p.id === game.seats?.president)?.name || 'Cumhurbaşkanı';
        const baraj = Number(resolution.baraj ?? 0);
        const totalEffects = resolution.totalEffects || {};
        const effectRows = INDICATORS
          .map((ind) => {
            const delta = Number(totalEffects[ind.id] ?? 0);
            const current = game.indicators?.[ind.id];
            return { ...ind, delta, current };
          })
          .filter((row) => row.delta !== 0 || ['gdp', 'inflation', 'unemployment', 'support', 'stability', 'budget'].includes(row.id))
          .slice(0, 8);
        const mood = baraj <= -2 ? 'bad' : baraj < 1 ? 'mid' : 'good';
        const quote = mood === 'bad'
          ? 'DÜZGÜN YAPIN İŞİNİZİ! Bu gidişle ülkeyi değil, birbirimizi yiyeceğiz.'
          : mood === 'mid'
            ? 'Toparlanın. Ülke sabır taşı değil, ben de değilim.'
            : 'İyi iş çıkardınız. Ama gevşemek yok, gözüm üzerinizde.';
        const quoteTone = mood === 'bad' ? 'border-brick bg-brick/10 text-[#ffb4aa]' : mood === 'mid' ? 'border-gold/40 bg-gold/10 text-[#ffe6a6]' : 'border-teal/40 bg-teal/10 text-[#b9e7b1]';
        return (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 px-3 py-4">
            <div className="max-h-[90svh] w-full max-w-2xl overflow-auto border-[3px] border-ink bg-[#f4ecd8] text-ink shadow-pixelLg">
              <div className="flex items-start justify-between gap-3 border-b-[3px] border-ink bg-[#e8dbc0] px-4 py-3">
                <div>
                  <div className="font-pixel text-[8px] uppercase tracking-wider text-brick">Çeyrek Sonu Raporu • {resolution.year}. Yıl / {resolution.quarter}. Çeyrek</div>
                  <h3 className="mt-1 font-serif text-2xl font-black leading-none">Hepinizin kararlarının sonucu</h3>
                  <p className="mt-1 font-crt text-sm text-ink/60">{resolution.decisionCount} karar + {resolution.policyTextCount} politika metni uygulandı.</p>
                </div>
                <button type="button" onClick={() => setDismissedResolutionKey(resolutionKey)} className="border-2 border-ink bg-paper px-2 py-1 font-pixel text-[7px] uppercase">Kapat</button>
              </div>

              <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="border-2 border-ink/15 bg-white/55 p-3">
                  <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/55">Gösterge Etkileri</div>
                  <div className="mt-2 space-y-1.5">
                    {effectRows.map((row) => {
                      const d = row.delta;
                      const up = d > 0;
                      const down = d < 0;
                      const good = row.goodDirection === 'up' ? up : row.goodDirection === 'down' ? down : false;
                      const bad = row.goodDirection === 'up' ? down : row.goodDirection === 'down' ? up : false;
                      return (
                        <div key={row.id} className="flex items-center justify-between gap-2 border-b border-ink/10 pb-1 text-sm">
                          <span className="min-w-0 truncate font-semibold text-ink/80">{row.label}</span>
                          <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-crt ${good ? 'text-[#2f6a2b]' : bad ? 'text-brick' : 'text-ink/55'}`}>{d > 0 ? '+' : ''}{formatIndicatorValue(row.id, d)}</span>
                            <span className="font-crt text-ink/45">→ {formatIndicatorValue(row.id, row.current ?? 0)}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="border-2 border-ink/15 bg-white/55 p-3">
                    <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/55">İktidar Barajı</div>
                    <div className={`mt-2 font-pixel text-2xl ${baraj >= 0 ? 'text-[#2f6a2b]' : 'text-brick'}`}>{baraj > 0 ? '+' : ''}{baraj}</div>
                    <div className="mt-1 font-crt text-sm text-ink/55">Mevcut baraj: {Math.round(game.powerThreshold)}</div>
                    <div className="mt-2 font-crt text-sm text-ink/60">Halk Desteği: {formatIndicatorValue('support', game.indicators?.support ?? 0)} • GSYH: {formatIndicatorValue('gdp', game.indicators?.gdp ?? 0)}</div>
                  </div>

                  <div className={`border-2 p-3 ${quoteTone}`}>
                    <div className="font-pixel text-[7px] uppercase tracking-wider">Cumhurbaşkanı {presidentName}</div>
                    <p className="mt-2 font-news text-lg font-bold leading-snug">“{quote}”</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 px-4 py-3">
                <span className="font-crt text-sm text-ink/55">Sonraki adıma geçmeden önce tabloyu inceleyin.</span>
                <button type="button" onClick={() => setDismissedResolutionKey(resolutionKey)} className="btn-pixel btn-primary !py-2 !text-[8px]">Tamam, Devam</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default function ParliamentScene({
  game,
  localPlayerId = null,
  onBudget,
  onPolicy,
  onMicroPolicy,
  onDirective,
  onPresidentDecision,
  onDecision,
  onVote,
  onVeto,
  onProceedInterview,
  onQuarterDecision,
  onPolicyText,
  onResolveQuarter,
  onAdvanceQuarter,
  onOpenAi,
  keyboardEnabled = true,
  isHost = true,
  online = false,
}) {
  const country = COUNTRY_MAP[game.countryId];
  const seatPlayers = (game.players || []).filter((player) => Array.isArray(player.seatIds) && player.seatIds.length > 0);
  const [deviceActorId, setDeviceActorId] = useState('');
  const showDeviceSelector = !online && !localPlayerId;
  const fallbackActorId = seatPlayers[0]?.id ?? null;
  const validDeviceActorId = seatPlayers.some((player) => player.id === deviceActorId) ? deviceActorId : fallbackActorId;
  const effectiveActorId = localPlayerId || (showDeviceSelector ? validDeviceActorId : null);
  const viewActorId = effectiveActorId || '__none__';
  const effectivePlayer = effectiveActorId ? seatPlayers.find((player) => player.id === effectiveActorId) ?? null : null;
  const mySeatIdSet = new Set(effectivePlayer?.seatIds ?? []);
  const speaker = getSpeakerInfo(game, viewActorId);
  const directiveOptions = useMemo(() => getDirectiveChoices(game.year, { shuffleSeed: game.shuffleSeed }), [game.year, game.shuffleSeed]);
  const [budgetDraft, setBudgetDraft] = useState(() => {
    const base = {};
    for (const seatId of ['treasury','trade','interior','foreign','education']) {
      base[seatId] = game.budget?.allocations?.[seatId]?.level ?? 'normal';
    }
    return base;
  });
  const [policyDraft, setPolicyDraft] = useState(() => ({ ...(game.policySettings || {}) }));
  useEffect(() => {
    if (game.phase === 'parliament_budget') {
      const base = {};
      for (const seatId of ['treasury','trade','interior','foreign','education']) base[seatId] = game.budget?.allocations?.[seatId]?.level ?? 'normal';
      setBudgetDraft(base);
      setPolicyDraft({ ...(game.policySettings || {}) });
    }
  }, [game.phase, game.year]);
  const annualView = useMemo(() => getAnnualDecisionView(game, viewActorId), [game, viewActorId]);
  const microView = useMemo(() => getMicroPoliciesView(game, viewActorId), [game, viewActorId]);
  const [microFeedback, setMicroFeedback] = useState(null);
  const microFeedbackTimerRef = useRef(null);
  useEffect(() => () => {
    if (microFeedbackTimerRef.current) {
      window.clearTimeout(microFeedbackTimerRef.current);
      microFeedbackTimerRef.current = null;
    }
  }, []);
  const showMicroFeedback = (type, message) => {
    if (microFeedbackTimerRef.current) {
      window.clearTimeout(microFeedbackTimerRef.current);
      microFeedbackTimerRef.current = null;
    }
    setMicroFeedback({ type, message });
    microFeedbackTimerRef.current = window.setTimeout(() => {
      setMicroFeedback(null);
      microFeedbackTimerRef.current = null;
    }, 2200);
  };
  const handleMicroPolicyClick = async (seatId, policyId, optionId, visible) => {
    if (!visible) return;
    try {
      const result = await onMicroPolicy?.(seatId, policyId, optionId, effectiveActorId);
      if (result === null || result === undefined || result === false) {
        showMicroFeedback('error', 'Mikro politika ayarı kaydedilemedi. Lütfen tekrar deneyin.');
        return;
      }
      showMicroFeedback('success', 'Gizli mikro politika ayarı kaydedildi (yıl sonu açılır).');
    } catch (err) {
      const detail = err?.message ? ` (${err.message})` : '';
      showMicroFeedback('error', `Mikro politika ayarı kaydedilemedi${detail}. Lütfen tekrar deneyin.`);
    }
  };
  const annualPendingCards = annualView.myPendingCards ?? [];
  const annualDecidedCards = annualView.myDecidedCards ?? [];
  const annualCabinetStatus = annualView.cabinetStatus ?? [];
  const annualCabinetDone = annualCabinetStatus.filter((row) => row.done >= row.total).length;
  const actingPlayerId = effectiveActorId;
  const activeVoter = game.phase === 'parliament_vote' ? getActiveVoter(game) : null;
  const isMyVoteTurn = !online ? true : !localPlayerId || !activeVoter ? true : activeVoter.player?.id === localPlayerId;
  const isPresidentActor = !actingPlayerId || game.seats?.president === actingPlayerId;
  const isTreasuryActor = !actingPlayerId || game.seats?.treasury === actingPlayerId;
  const activeSeatId = annualPendingCards[0]?.seatId ?? activeVoter?.seatId ?? 'president';

  const triggerHotkey = (key) => {
    const index = LETTERS.indexOf(key.toUpperCase());
    if (index < 0) return;
    if (game.phase === 'parliament_directive') {
      if (!isPresidentActor) return;
      const option = directiveOptions[index];
      if (option) onDirective(option.id);
    } else if (game.phase === 'parliament_president' || game.phase === 'parliament_decision') {
      const pendingCard = annualPendingCards[0];
      if (!pendingCard) return;
      const option = pendingCard.card?.options?.[index];
      if (option) onDecision?.(option.id, pendingCard.seatId, effectiveActorId);
    } else if (game.phase === 'parliament_vote') {
      if (!isMyVoteTurn) return;
      if (index === 0) onVote('confidence');
      if (index === 1) onVote('censure');
    } else if (game.phase === 'parliament_veto') {
      if (!isPresidentActor) return;
      if (index === 0) onVeto(true);
      if (index === 1) onVeto(false);
    }
  };

  useEffect(() => {
    if (!keyboardEnabled) return undefined;
    const handler = (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const key = event.key.toLowerCase();
      if (!['a', 'b', 'c'].includes(key)) return;
      const blocked = ['parliament_directive', 'parliament_president', 'parliament_decision', 'parliament_vote', 'parliament_veto'];
      if (!blocked.includes(game.phase)) return;
      if (key === 'c' && !['parliament_directive', 'parliament_president', 'parliament_decision'].includes(game.phase)) return;
      event.preventDefault();
      triggerHotkey(key);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [keyboardEnabled, game.phase, annualPendingCards, activeVoter, directiveOptions, onDirective, onDecision, onVote, onVeto, isPresidentActor, isMyVoteTurn, effectiveActorId]);

  const tickerItems = useMemo(() => {
    const items = [];
    items.push({ text: `${country.name} • ${game.year}. yasama yılı • İktidar Barajı ${Math.round(game.powerThreshold)}/100` });
    if (game.directive) items.push({ text: `Cumhurbaşkanı direktifi: “${game.directive.title}” yürürlükte`, hot: true });
    if (annualView.active) {
      items.push({ text: `Gizli kararlar: ${annualCabinetDone}/${annualCabinetStatus.length} kabine üyesi karar verdi • ayrıntılar yıl sonunda`, hot: true });
    }
    if (game.phase === 'parliament_vote' && activeVoter) {
      items.push({ text: `Oylama sırası: ${activeVoter.seat.title} — ${activeVoter.player.name} (${activeVoter.weight} oy)`, hot: true });
    }
    if (game.phase === 'parliament_veto') items.push({ text: 'Gensoru kabul edildi! Cumhurbaşkanı’nın yıllık veto hakkı masada', hot: true });
    if (game.phase === 'parliament_result') items.push({ text: `Meclis sonucu: ${game.parliamentResult?.outcome === 'confidence' ? 'Güven oyu' : game.parliamentResult?.outcome === 'veto' ? 'Veto' : 'Gensoru kabul'}`, hot: true });
    items.push({ text: `Enflasyon ${formatIndicatorValue('inflation', game.indicators.inflation)} • GSYH ${formatIndicatorValue('gdp', game.indicators.gdp)} • Halk Desteği ${formatIndicatorValue('support', game.indicators.support)}` });
    items.push({ text: 'Kulis notu: Direktifle uyumlu bakan kararları +2 Baraj, +1 Siyasi Sermaye kazandırır' });
    items.push({ text: 'Terimlerin üzerine gelin veya dokunun: kısa açıklamalar açılır' });
    return items;
  }, [country.name, game.year, game.powerThreshold, game.directive, game.phase, game.parliamentResult, game.indicators, annualView.active, annualCabinetDone, annualCabinetStatus.length, activeVoter]);

  return (
    <div className="scene-enter relative min-h-[100svh] w-full overflow-hidden bg-[#1a1110]">
      <ParliamentBackdrop flagCode={country.flag} />

      <div className="relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col px-2.5 pb-0 pt-[92px] sm:px-4 sm:pt-[96px] lg:px-5 lg:pt-[64px]">
        <TurnBoard game={game} country={country} />

                {game.lastEffectChain && (
          <div className="mx-auto mb-2.5 w-full max-w-4xl border-2 border-gold/50 bg-[#1b160f]/95 px-3 py-2 shadow-[3px_3px_0_rgba(0,0,0,0.45)]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-pixel text-[7px] uppercase tracking-wider text-gold">Etki Zinciri</span>
              <span className="font-crt text-sm leading-tight text-paper/85">{game.lastEffectChain.source}</span>
              <span className="text-paper/35">-&gt;</span>
              <span className="font-crt text-sm leading-tight text-[#9bd493]">{game.lastEffectChain.immediate}</span>
              {game.lastEffectChain.delayed && (
                <>
                  <span className="text-paper/35">-&gt;</span>
                  <span className="font-crt text-sm leading-tight text-[#ffcc80]">{game.lastEffectChain.delayed}</span>
                </>
              )}
            </div>
          </div>
        )}

        {game.voterGroups && (
          <div className="mx-auto mb-2.5 w-full max-w-4xl border-2 border-paper/15 bg-[#120e0b]/90 px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-pixel text-[7px] uppercase tracking-wider text-paper/55">Seçmen Blokları</span>
              {game.lastVoterDelta?.reason && <span className="font-crt text-[12px] leading-none text-paper/40">Son tepki: {game.lastVoterDelta.reason}</span>}
            </div>
            <div className="mt-1.5">
              <VoterGroupBadges groups={game.voterGroups} deltaMap={game.lastVoterDelta?.groups} compact />
            </div>
          </div>
        )}

        <MinisterMetricsPanel game={game} />

        <QuarterPanel
          game={game}
          localPlayerId={localPlayerId}
          effectiveActorId={effectiveActorId}
          seatPlayers={seatPlayers}
          deviceActorId={validDeviceActorId}
          onDeviceActorChange={setDeviceActorId}
          showDeviceSelector={showDeviceSelector}
          online={online}
          onQuarterDecision={onQuarterDecision}
          onPolicyText={onPolicyText}
          onResolveQuarter={onResolveQuarter}
          onAdvanceQuarter={onAdvanceQuarter}
          isHost={isHost}
        />

        <div className="grid flex-1 items-start gap-3 xl:grid-cols-[330px_minmax(0,1fr)]">
          <StagePanel game={game} speaker={speaker} activeSeatId={activeSeatId} activePlayerId={speaker.player?.id} />

          {/* SAĞ ÇALIŞMA ALANI */}

          {game.phase === 'parliament_budget' && (
            <section className="paper-panel p-3 sm:p-4" aria-label="Bütçe pazarlığı">
              <div className="flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-ink pb-3">
                <div>
                  <div className="kicker">Yıl Başı Bütçe Pazarlığı • Hazine & Ekonomi</div>
                  <h2 className="mt-1 font-serif text-[28px] font-black leading-none sm:text-4xl">Bütçe tahsisleri ve politika kademeleri</h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-snug text-ink/70">
                    Hazine her bakanlığa <strong>Kıs / Normal / Yüksek</strong> bütçe verir. Kısılan bakanlığın karar etkisi törpülenir ve sadakati düşer; yüksek bütçe sadakati artırır ama yıl sonunda bütçe açığı faturası doğurabilir.
                  </p>
                </div>
                <div className="border-2 border-ink bg-[#fbf5e6] px-2.5 py-2 font-crt text-base leading-tight text-ink/65">
                  {game.year}. yıl başı<br /><span className="text-ink/45">Hazine onayı gerekir</span>
                </div>
              </div>

              <div className="mt-3 grid gap-2.5">
                {['treasury','trade','interior','foreign','education'].map((seatId) => {
                  const seat = SEAT_MAP[seatId];
                  const player = game.players.find((p) => p.seatIds.includes(seatId));
                  const req = game.budget?.requests?.[seatId] ?? 'normal';
                  const level = budgetDraft[seatId] ?? 'normal';
                  const policyDef = { treasury:{title:'Mali Duruş',options:[{id:'austerity',label:'Kemer Sıkma'},{id:'balanced',label:'Dengeli'},{id:'expansion',label:'Genişleme'}]}, trade:{title:'Ticaret Hattı',options:[{id:'protection',label:'Korumacı'},{id:'balanced',label:'Dengeli'},{id:'open',label:'Serbestleşme'}]}, interior:{title:'İç Güvenlik',options:[{id:'hardline',label:'Sert Güvenlik'},{id:'balanced',label:'Dengeli'},{id:'liberal',label:'Özgürlükçü'}]}, foreign:{title:'Dış Politika',options:[{id:'inward',label:'İçe Dönük'},{id:'balanced',label:'Dengeli'},{id:'outward',label:'Dışa Açık'}]}, education:{title:'Sosyal Politika',options:[{id:'saving',label:'Tasarruf'},{id:'balanced',label:'Dengeli'},{id:'invest',label:'Yatırım'}]} }[seatId];
                  const policyValue = policyDraft[seatId] ?? game.policySettings?.[seatId] ?? 'balanced';
                  const canEditSeat = !localPlayerId || game.seats?.[seatId] === localPlayerId;
                  return (
                    <div key={seatId} className="border-2 border-ink bg-[#fbf5e6] p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-pixel text-[7px] uppercase tracking-wider text-brick">{seat.title}</div>
                          <div className="font-news text-lg font-bold uppercase leading-none text-ink">{player?.name ?? '—'} <span className="text-ink/40">• Talep: {req === 'boost' ? 'Yüksek' : req === 'cut' ? 'Kıs' : 'Normal'}</span></div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {['cut','normal','boost'].map((lvl) => (
                            <button key={lvl} type="button" disabled={!isTreasuryActor} onClick={() => setBudgetDraft((d) => ({ ...d, [seatId]: lvl }))} className={`border-2 px-2 py-1 font-pixel text-[7px] uppercase disabled:cursor-not-allowed disabled:opacity-45 ${level===lvl ? 'border-ink bg-ink text-gold' : 'border-ink/25 bg-paper text-ink/70 hover:bg-white'}`}>
                              {lvl==='cut'?'Kıs':lvl==='boost'?'Yüksek':'Normal'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="font-crt text-sm text-ink/55">Politika kademesi:</span>
                        {policyDef.options.map((opt) => (
                          <button key={opt.id} type="button" disabled={!canEditSeat} onClick={() => { setPolicyDraft((d) => ({ ...d, [seatId]: opt.id })); onPolicy?.(seatId, opt.id); }} className={`border px-2 py-0.5 font-crt text-sm disabled:cursor-not-allowed disabled:opacity-45 ${policyValue===opt.id ? 'border-teal bg-teal/10 text-teal' : 'border-ink/20 bg-white/60 text-ink/60 hover:bg-white'}`}>
                            {opt.label}
                          </button>
                        ))}
                        <span className="ml-auto font-crt text-sm text-ink/45">Sadakat: {game.seatLoyalty?.[seatId] ?? 65}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs leading-snug text-ink/60">Not: Bütçe kısıntısı ilgili bakanın bu yılki karar etkisini törpüler. Yüksek bütçe 1 yıl sonra küçük bütçe açığı faturası oluşturabilir.</p>
                <div className="flex flex-wrap items-center gap-2">
                  {localPlayerId && !isTreasuryActor && (
                    <span className="font-crt text-sm leading-none text-brick">Bütçeyi yalnızca Hazine Bakanı onaylayabilir.</span>
                  )}
                  <button type="button" disabled={!isTreasuryActor} onClick={() => onBudget?.({ allocations: Object.fromEntries(Object.entries(budgetDraft).map(([k,v]) => [k, { level: v, condition: null, note: 'Hazine onayı' }])) })} className="btn-pixel btn-primary !py-3 disabled:cursor-not-allowed disabled:opacity-50">
                    Bütçeyi Onayla ve Direktife Geç
                  </button>
                </div>
              </div>
            </section>
          )}
          {/* Kurum & Mikro Politikalar */}
          <details className="paper-panel p-3 sm:p-4" aria-label="Kurum ve mikro politikalar">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <div className="flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-ink pb-3">
                <div>
                  <div className="kicker">Democracy 4 Tarzı • Kurum & Mikro Politikalar</div>
                  <h2 className="mt-1 font-serif text-[24px] font-black leading-none sm:text-3xl">Bakanlık kurum ayarları <span className="font-crt text-base font-normal text-ink/45">(aç/kapat)</span></h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-snug text-ink/70">
                    Sadece kendi bakanlığını düzenlersin; diğerleri yıl sonuna kadar gizli.
                  </p>
                </div>
                {microFeedback ? (
                  <div
                    role={microFeedback.type === 'error' ? 'alert' : 'status'}
                    className={`border-2 px-2.5 py-2 font-crt text-sm ${
                      microFeedback.type === 'error'
                        ? 'border-brick/50 bg-brick/10 text-brick'
                        : 'border-teal/40 bg-teal/10 text-teal'
                    }`}
                  >
                    {microFeedback.type === 'error' && <AlertTriangle size={13} className="mr-1 inline" aria-hidden="true" />}
                    {microFeedback.message}
                  </div>
                ) : null}
              </div>
            </summary>
            <div className="mt-3 grid gap-2.5 lg:grid-cols-2">
              {['treasury','trade','interior','foreign','education'].map((seatId) => {
                const seat = SEAT_MAP[seatId];
                const row = microView?.[seatId];
                const canEdit = !localPlayerId || game.seats?.[seatId] === localPlayerId;
                const visible = row?.visible && canEdit;
                return (
                  <div key={seatId} className={`border-2 p-2.5 ${visible ? 'border-ink bg-[#fbf5e6]' : 'border-ink/15 bg-[#efe7d2]/70 opacity-85'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-pixel text-[7px] uppercase tracking-wider text-brick">{seat.title}</div>
                        <div className="font-news text-base font-bold uppercase leading-none text-ink">{row?.title || seat.short}</div>
                      </div>
                      {!visible && <span className="border border-ink/20 bg-ink/5 px-2 py-1 font-pixel text-[6px] uppercase tracking-wider text-ink/45">Kilitli / Fog of War</span>}
                    </div>
                    <div className="mt-2 space-y-2">
                      {(row?.policies || []).map((policy) => (
                        <div key={policy.id} className="flex flex-wrap items-center gap-1.5">
                          <span className="min-w-[120px] font-crt text-sm text-ink/60">{policy.title}:</span>
                          {visible ? policy.options.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={!visible}
                              onClick={() => {
                                void handleMicroPolicyClick(seatId, policy.id, opt.id, visible);
                              }}
                              className={`border px-2 py-0.5 font-crt text-sm ${policy.selectedOptionId === opt.id ? 'border-teal bg-teal/10 text-teal' : 'border-ink/20 bg-white/60 text-ink/60 hover:bg-white'}`}
                            >
                              {opt.label}
                            </button>
                          )) : <span className="font-crt text-sm text-ink/35">Gizli (yıl sonunda açılır)</span>}
                        </div>
                      ))}
                      {!row?.policies?.length && <div className="font-crt text-sm text-ink/35">Bu bakanlık için ayar yok.</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </details>

          {game.phase === 'parliament_directive' && (
            <section className="paper-panel p-3 sm:p-4" aria-label="Cumhurbaşkanı direktifi seçimi">
              <div className="flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-ink pb-3">
                <div>
                  <div className="kicker">Cumhurbaşkanı Direktifi • {speaker.player?.name}</div>
                  <h2 className="mt-1 font-serif text-[28px] font-black leading-none sm:text-4xl">Yılın hattını seç</h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-snug text-ink/70">
                    Direktif, yıl boyunca bakanlık kararlarının yönünü belirler. Aynı etiketi taşıyan kararlar <strong>uyum primi</strong> kazandırır.
                    Her yıl üç farklı hat masaya gelir; seçim Cumhurbaşkanı’na aittir.
                  </p>
                </div>
                <div className="hidden items-center gap-2 border-2 border-ink bg-[#fbf5e6] px-2.5 py-2 sm:flex">
                  <Flag code={country.flag} className="w-9" />
                  <div className="font-crt text-base leading-tight text-ink/65">
                    {country.name}
                    <br />
                    <span className="text-ink/45">{game.year}/{game.termYears}. yıl</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 grid gap-2.5 md:grid-cols-3">
                {directiveOptions.map((directive, index) => (
                  <OptionCard
                    key={directive.id}
                    letter={LETTERS[index]}
                    title={directive.title}
                    description={<TipText text={directive.desc} />}
                    effects={directive.effects}
                    baraj={directive.baraj}
                    capital={0}
                    badge={`Uyum etiketi: ${TAG_LABELS[directive.alignTag] ?? directive.alignTag}`}
                    note={`Bu yıl “${TAG_LABELS[directive.alignTag] ?? directive.alignTag}” etiketli bakan kararları ekstra +${ALIGN_BONUS.capital} Sermaye ve +${ALIGN_BONUS.baraj} Baraj kazandırır.`}
                    actionLabel="Direktifi Yayımla"
                    hotkey={LETTERS[index]}
                    disabled={!isPresidentActor}
                    onSelect={() => onDirective(directive.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {annualView.active && (
            <section className="paper-panel p-3 sm:p-4" aria-label="Eşzamanlı gizli bakanlık kararları">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b-[3px] border-ink pb-3">
                <div className="min-w-0">
                  <div className="kicker">
                    Eşzamanlı Gizli Kararlar • {annualCabinetDone}/{annualCabinetStatus.length} kabine üyesi karar verdi
                  </div>
                  <h2 className="mt-1 font-serif text-[28px] font-black leading-none sm:text-[34px]">
                    {annualPendingCards.length > 0
                      ? annualPendingCards.length > 1
                        ? 'Kendi kararlarını ver'
                        : 'Kendi kararını ver'
                      : 'Kararın kaydedildi'}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-snug text-ink/75">
                    Her kabine üyesi yalnızca kendi karar kartını ve A/B/C seçeneklerini görür. Diğer bakanların soruları, şıkları ve seçimleri
                    yıl sonu gazetesine kadar gizli kalır.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-ink px-2 py-1 font-pixel text-[7px] uppercase tracking-wider text-gold">
                    Gizli Karar
                  </span>
                  <span className="border-2 border-ink/25 bg-[#fbf5e6] px-2 py-1 font-crt text-sm leading-none text-ink/60">
                    Kendi kartın • diğerleri gizli
                  </span>
                </div>
              </div>

              {annualPendingCards.length > 0 ? (
                <div className="mt-3 grid gap-3">
                  {annualPendingCards.map((item) => (
                    <article key={item.seatId} className="border-[3px] border-ink bg-[#fbf5e6] p-3 shadow-pixelSm">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-pixel text-[7px] uppercase tracking-wider text-brick">
                            {item.seat.title} • {item.player?.name ?? effectivePlayer?.name ?? 'Oyuncu'} (Sen)
                          </div>
                          <h3 className="mt-1 font-serif text-[26px] font-black leading-none text-ink">
                            <TipText text={item.card.title} />
                          </h3>
                          <p className="mt-1.5 max-w-2xl text-sm leading-snug text-ink/70">
                            <TipText text={item.card.context} />
                          </p>
                        </div>
                        {item.card.id === 'treasury_asgari_ucret' && (
                          <button
                            type="button"
                            onClick={() => onOpenAi?.('wage')}
                            className="inline-flex items-center gap-1.5 border-2 border-teal bg-teal/10 px-2 py-1 text-xs font-semibold text-teal transition-colors hover:bg-teal hover:text-paper"
                          >
                            <Sparkles size={12} aria-hidden="true" /> Asgari ücret komisyonu yorumu al
                          </button>
                        )}
                      </div>
                      <div className="mt-3 grid gap-2.5 md:grid-cols-3">
                        {item.card.options.map((option, index) => {
                          const aligned = isAligned(option, game.directive);
                          const totalBaraj = (option.baraj ?? 0) + (aligned ? ALIGN_BONUS.baraj : 0);
                          const totalCapital = (option.capital ?? 0) + (aligned ? ALIGN_BONUS.capital : 0);
                          return (
                            <OptionCard
                              key={option.id}
                              letter={LETTERS[index]}
                              title={option.label}
                              description={<TipText text={option.text} />}
                              effects={option.effects}
                              baraj={totalBaraj}
                              capital={totalCapital}
                              aligned={aligned}
                              badge={game.directive ? `Etiket: ${option.tags.map((tag) => TAG_LABELS[tag] ?? tag).join(' / ')}` : null}
                              actionLabel="Bu Kararı Uygula"
                              hotkey={LETTERS[index]}
                              disabled={!effectiveActorId}
                              onSelect={() => onDecision?.(option.id, item.seatId, effectiveActorId)}
                            />
                          );
                        })}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-3 border-2 border-ink/20 bg-[#fbf5e6] px-3 py-2 text-sm leading-snug text-ink/70">
                  {effectiveActorId
                    ? 'Bu yılki kararın kaydedildi. Diğer kabine üyelerinin gizli imzaları bekleniyor; ayrıntılar yıl sonu gazetesinde açıklanacak.'
                    : 'Karar kartını görmek için ekrandaki oyuncuyu seç.'}
                </p>
              )}

              {annualDecidedCards.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {annualDecidedCards.map((item) => (
                    <span key={item.seatId} className="border-2 border-teal/50 bg-teal/10 px-2 py-1 font-crt text-sm leading-none text-ink/75">
                      <strong className="text-[#2f5b2b]">{item.seat.short}:</strong> Seçtiğin: {item.chosen?.label ?? 'Kaydedildi'}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 border-t-2 border-dashed border-ink/20 pt-2.5">
                <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/55">Kabine Karar Durumu</div>
                <div className="mt-1.5 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                  {annualCabinetStatus.map((row) => {
                    const own = mySeatIdSet.has(row.seatId);
                    const done = row.status === 'done';
                    return (
                      <div
                        key={row.seatId}
                        className={`flex items-center justify-between gap-2 border-2 px-2 py-1 font-crt text-sm leading-none ${
                          own ? 'border-ink bg-[#fbf5e6] text-ink/80' : 'border-ink/15 bg-white/50 text-ink/60'
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          <strong className="font-news text-base uppercase">{row.seatShort ?? row.seatId}</strong>
                          <span className="ml-1.5 text-ink/45">{row.playerName ?? '—'}</span>
                          {own && <span className="ml-1.5 font-pixel text-[6px] uppercase text-brick">(Sen)</span>}
                        </span>
                        <span className={`shrink-0 border px-1.5 py-0.5 ${done ? 'border-[#3e6b3a] bg-[#e8f0dd] text-[#2f5b2b]' : 'border-[#9a6b16] bg-[#fbf2d8] text-[#6b470c]'}`}>
                          {row.statusLabel ?? (done ? 'Karar verdi' : 'Karar veriyor...')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {game.phase === 'parliament_vote' && activeVoter && (
            <section className="paper-panel p-3 sm:p-4" aria-label="Meclis güven oylaması">
              <div className="border-b-[3px] border-ink pb-3">
                <div className="kicker">
                  Meclis Güven Oylaması • Oy veren: {activeVoter.player.name} ({activeVoter.seat.title})
                </div>
                <h2 className="mt-1 font-serif text-[28px] font-black leading-none sm:text-4xl">
                  <TipText text="Güven mi, gensoru mu?" />
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-snug text-ink/70">
                  Bakanlar kararlarını imzaladı; şimdi Meclis hükümete güvenoyu veriyor. Her koltuk bir oy,{' '}
                  <strong>Cumhurbaşkanı iki oy</strong> kullanır. Gensoru çoğunluğu sağlarsa baraj sarsılır; Cumhurbaşkanı yıllık veto hakkıyla bunu
                  durdurabilir.
                </p>
              </div>
              <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="grid content-start gap-3 sm:grid-cols-2">
                  <article className="flex h-full flex-col border-[3px] border-ink bg-[#f1f6e8] p-3.5 shadow-pixelSm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-8 w-8 items-center justify-center border-[3px] border-ink bg-[#2f5b2b] font-pixel text-[11px] text-paper">A</span>
                      <ShieldCheck size={24} className="text-[#2f5b2b]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-2 font-news text-2xl font-bold uppercase leading-none text-ink">Güven Oyu</h3>
                    <p className="mt-1.5 text-[13px] leading-snug text-ink/75">
                      Hükümetin arkasında dur. Bakanların kararları siyasi himaye kazanır; piyasa ve sokak “istikrar sürüyor” mesajı alır.
                    </p>
                    <div className="mt-2.5 border-t-2 border-dashed border-ink/20 pt-2">
                      <EffectChips effects={CONFIDENCE_BONUS.effects} baraj={CONFIDENCE_BONUS.baraj} compact />
                    </div>
                    <button type="button" disabled={!isMyVoteTurn} onClick={() => onVote('confidence')} className="btn-pixel mt-auto w-full !border-[#173a17] !bg-[#3e6b3a] !py-2.5 !text-paper !shadow-[4px_4px_0_#173a17] hover:!bg-[#4a7d45] disabled:opacity-50">
                      Güven Oyu Ver <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-paper/50 px-1 font-pixel text-[7px]">A</span>
                    </button>
                    <div className="mt-2 text-center font-crt text-sm leading-none text-ink/50">{activeVoter.player.name} • {activeVoter.weight} oy ağırlığı</div>
                  </article>

                  <article className="flex h-full flex-col border-[3px] border-ink bg-[#fbede7] p-3.5 shadow-pixelSm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-8 w-8 items-center justify-center border-[3px] border-ink bg-brick font-pixel text-[11px] text-paper">B</span>
                      <Gavel size={24} className="text-brick" aria-hidden="true" />
                    </div>
                    <h3 className="mt-2 font-news text-2xl font-bold uppercase leading-none text-ink">Gensoru</h3>
                    <p className="mt-1.5 text-[13px] leading-snug text-ink/75">
                      Hükümeti Meclis önünde hesaba çek. Gensoru çoğunluk kazanırsa ağır yara açar; Cumhurbaşkanı’nın vetosu varsa top onun ayağına düşer.
                    </p>
                    <div className="mt-2.5 border-t-2 border-dashed border-ink/20 pt-2">
                      <EffectChips effects={CENSURE_PENALTY.effects} baraj={CENSURE_PENALTY.baraj} compact />
                    </div>
                    <button type="button" disabled={!isMyVoteTurn} onClick={() => onVote('censure')} className="btn-pixel mt-auto w-full !border-[#4a0f0b] !bg-brick !py-2.5 !text-paper !shadow-[4px_4px_0_#4a0f0b] hover:!bg-[#d13a2b] disabled:opacity-50">
                      Gensoruya Oy Ver <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-paper/50 px-1 font-pixel text-[7px]">B</span>
                    </button>
                    <div className="mt-2 text-center font-crt text-sm leading-none text-ink/50">{activeVoter.player.name} • {activeVoter.weight} oy ağırlığı</div>
                  </article>
                </div>
                <VoteTally game={game} />
              </div>
            </section>
          )}

          {game.phase === 'parliament_veto' && (
            <section className="paper-panel p-3 sm:p-4" aria-label="Cumhurbaşkanı veto kararı">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b-[3px] border-ink pb-3">
                <div>
                  <div className="kicker">Cumhurbaşkanı Veto Kararı • {speaker.player?.name}</div>
                  <h2 className="mt-1 font-serif text-[28px] font-black leading-none sm:text-4xl">Gensoru kabul edildi. Veto edilecek mi?</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-snug text-ink/70">
                    Meclis çoğunluğu hükümete güvenoyu vermedi. Cumhurbaşkanı’nın <strong>yılda bir kez</strong> kullanabildiği veto hakkı, gensoruyu
                    düşürebilir; ancak siyasi gerginliğin bedeli barajdan düşer.
                  </p>
                </div>
                <span className="border-2 border-ink bg-ink px-2.5 py-1.5 font-pixel text-[8px] uppercase tracking-wider text-gold">Veto hakkı: 1 / 1</span>
              </div>
              <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="grid content-start gap-3 sm:grid-cols-2">
                  <article className="flex h-full flex-col border-[3px] border-ink bg-[#fbf2d8] p-3.5 shadow-pixelSm ring-[3px] ring-[#c28a22] ring-offset-2 ring-offset-paper">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-8 w-8 items-center justify-center border-[3px] border-ink bg-gold font-pixel text-[11px] text-ink">A</span>
                      <Gavel size={24} className="text-[#8a5a12]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-2 font-news text-2xl font-bold uppercase leading-none text-ink">Vetoyu Kullan</h3>
                    <p className="mt-1.5 text-[13px] leading-snug text-ink/75">
                      Gensoruyu geçersiz kıl. Hükümet ayakta kalır, yıllık veto hakkı yanar; muhalefet “Meclis’in iradesi ezildi” diyecek.
                    </p>
                    <div className="mt-2.5 border-t-2 border-dashed border-ink/20 pt-2">
                      <EffectChips effects={VETO_COST.effects} baraj={VETO_COST.baraj} compact />
                    </div>
                    <button type="button" disabled={!isPresidentActor} onClick={() => onVeto(true)} className="btn-pixel btn-gold mt-auto w-full !py-2.5 disabled:cursor-not-allowed disabled:opacity-50">
                      Vetoyu Kullan <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-ink/50 px-1 font-pixel text-[7px]">A</span>
                    </button>
                    <div className="mt-2 text-center font-crt text-sm leading-none text-ink/50">Veto hakkı bu yıl için tükenir.</div>
                  </article>

                  <article className="flex h-full flex-col border-[3px] border-ink bg-[#fbede7] p-3.5 shadow-pixelSm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-8 w-8 items-center justify-center border-[3px] border-ink bg-brick font-pixel text-[11px] text-paper">B</span>
                      <Vote size={24} className="text-brick" aria-hidden="true" />
                    </div>
                    <h3 className="mt-2 font-news text-2xl font-bold uppercase leading-none text-ink">Vetoyu Kullanma</h3>
                    <p className="mt-1.5 text-[13px] leading-snug text-ink/75">
                      Meclis’in kararına saygı göster. Gensoru yürürlüğe girer, hükümet ağır yara alır; veto hakkı bir sonraki yıl için saklanır.
                    </p>
                    <div className="mt-2.5 border-t-2 border-dashed border-ink/20 pt-2">
                      <EffectChips effects={CENSURE_PENALTY.effects} baraj={CENSURE_PENALTY.baraj} compact />
                    </div>
                    <button type="button" disabled={!isPresidentActor} onClick={() => onVeto(false)} className="btn-pixel btn-primary mt-auto w-full !py-2.5 disabled:cursor-not-allowed disabled:opacity-50">
                      Vetoyu Kullanma <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-paper/50 px-1 font-pixel text-[7px]">B</span>
                    </button>
                    <div className="mt-2 text-center font-crt text-sm leading-none text-ink/50">Gensoru sonucu doğrudan uygulanır.</div>
                  </article>
                </div>
                <VoteTally game={game} showRemaining={false} />
              </div>
            </section>
          )}

          {game.phase === 'parliament_result' && (
            <section className="paper-panel p-3 sm:p-5" aria-label="Oylama sonucu">
              {(() => {
                const result = game.parliamentResult;
                const outcome = result?.outcome;
                const tone =
                  outcome === 'confidence'
                    ? { bg: 'bg-[#e8f0dd]', border: 'border-[#3e6b3a]', text: 'text-[#2f5b2b]', kicker: 'GÜVEN OYU KABUL EDİLDİ', title: 'Hükümet Güven Aldı', desc: 'Meclis çoğunluğu hükümetin arkasında durdu. Bakanların kararları siyasi himaye kazanırken sokakta ve piyasada “istikrar sürüyor” havası esti.' }
                    : outcome === 'veto'
                      ? { bg: 'bg-[#fbf2d8]', border: 'border-[#9a6b16]', text: 'text-[#6b470c]', kicker: 'CUMHURBAŞKANI VETOSU', title: 'Gensoru Düştü', desc: 'Cumhurbaşkanı yıllık veto hakkını kullanarak gensoruyu geçersiz kıldı. Hükümet ayakta; ancak Meclis kulislerinde gerginlik ve barajda 2 puanlık yıpranma var.' }
                      : { bg: 'bg-[#fbede7]', border: 'border-brick', text: 'text-brick', kicker: 'GENSORU KABUL EDİLDİ', title: 'Hükümet Ağır Yara Aldı', desc: 'Meclis çoğunluğu hükümete güvenoyu vermedi. Bakanların yıllık kararları siyasi olarak sarsıldı; baraj sert biçimde düştü, sokak ve kamuoyu tedirgin.' };
                return (
                  <>
                    <div className={`border-[3px] ${tone.border} ${tone.bg} p-4 sm:p-5`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className={`font-pixel text-[8px] uppercase tracking-[0.14em] ${tone.text}`}>{tone.kicker}</div>
                          <h2 className="mt-2 font-serif text-4xl font-black leading-none text-ink sm:text-5xl">{tone.title}</h2>
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/75">{tone.desc}</p>
                          <div className="mt-3">
                            <EffectChips effects={result?.finalEffects} baraj={result?.finalBarajDelta ?? 0} />
                          </div>
                        </div>
                        <div className="rotate-[-3deg] border-[4px] border-double border-current px-3 py-2 text-center" style={{ color: outcome === 'confidence' ? '#2f5b2b' : outcome === 'veto' ? '#8a5a12' : '#7f1d17' }}>
                          <div className="font-pixel text-[10px] uppercase tracking-wider">{game.parliamentResult?.confidenceWeight} – {game.parliamentResult?.censureWeight}</div>
                          <div className="mt-1 font-news text-sm font-bold uppercase leading-none">Güven – Gensoru</div>
                        </div>
                      </div>
                      <div className="mt-4 grid gap-2 border-t-2 border-dashed border-ink/20 pt-3 sm:grid-cols-2">
                        {game.decisions.slice(-2).map((decision) => (
                          <div key={`${decision.cardId}-${decision.optionId}`} className="flex items-start gap-2 border-2 border-ink/15 bg-white/40 px-2.5 py-2 text-xs leading-snug">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-ink font-pixel text-[8px] text-gold">{decision.optionId}</span>
                            <span>
                              <strong className="font-semibold">{decision.cardTitle}:</strong> {decision.optionLabel}
                              <span className="block font-crt text-sm leading-none text-ink/55">{SEAT_MAP[decision.seatId].short} • {decision.playerId.replace('p', 'Oyuncu ')}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                      <p className="text-xs leading-snug text-ink/60">
                        Sırada <strong>Röportaj Stüdyosu</strong> var: canlı yayında üç zor soru ve üç balon tipi. Kameralar açılmadan önce kararınızı gözden geçirin.
                      </p>
                      <button type="button" onClick={onProceedInterview} className="btn-pixel btn-primary shrink-0 !py-3">
                        <Tv size={16} aria-hidden="true" /> Röportaj Stüdyosu’na Geç <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </>
                );
              })()}
            </section>
          )}
        </div>

        <div className="-mx-2.5 mt-3 sm:-mx-4 lg:-mx-5">
          <Ticker items={tickerItems} label="MECLİS KÜRSÜSÜ" tone="ink" />
        </div>
      </div>
    </div>
  );
}
