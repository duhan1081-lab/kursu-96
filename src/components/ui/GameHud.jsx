import { CircleHelp, Menu, Monitor, Sparkles } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import { getScene } from '../../game/engine';
import { aiStatus } from '../../services/ai';
import Flag from './Flag';
import { PowerMeter } from './PowerMeter';

const PHASE_LABELS = {
  lobby: 'Lobi',
  president_vote: 'Cumhurbaşkanı Seçimi',
  cabinet_assign: 'Kabine Ataması',
  parliament_budget: 'Bütçe Pazarlığı',
  parliament_directive: 'Cumhurbaşkanı Direktifi',
  parliament_decision: 'Bakanlık Kararı',
  parliament_vote: 'Meclis Oylaması',
  parliament_veto: 'Veto Kararı',
  parliament_result: 'Oylama Sonucu',
  interview_dialogue: 'Canlı Röportaj',
  interview_done: 'Yayın Tamamlandı',
  newspaper: 'Yıl Sonu Gazetesi',
  election_ballot: 'Seçim Gecesi • Sandık',
  election_capital: 'Seçim Gecesi • Siyasi Sermaye',
  election_kingmaker: 'Seçim Gecesi • Kral Yapıcı',
  election_headline: 'Seçim Gecesi • Manşet',
  collapsed: 'Hükümet Düştü',
};

const SCENE_TINT = {
  lobby: 'bg-teal',
  president_election: 'bg-plum',
  cabinet_assign: 'bg-[#5e4a2c]',
  parliament: 'bg-brick',
  interview: 'bg-[#1d3a5c]',
  newspaper: 'bg-[#5e4a2c]',
  election: 'bg-plum',
  collapse: 'bg-ink',
};

export default function GameHud({ game, room, onHelp, onAi, onMenu, crtOn = true, onToggleCrt }) {
  const country = COUNTRY_MAP[game.countryId];
  const scene = getScene(game.phase);
  const ai = aiStatus();
  const phaseLabel = PHASE_LABELS[game.phase] ?? 'Meclis';

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-50 p-2 sm:p-3">
      <div className="pointer-events-auto mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex h-8 items-center gap-1.5 border-2 border-ink bg-paper px-2 font-pixel text-[9px] tracking-wide text-ink shadow-pixelSm">
            <span className="text-brick">K</span>96
          </div>
          <div className="hud-chip !gap-2 !pl-1.5">
            <Flag code={country.flag} className="w-7" title={`${country.name} bayrağı`} />
            <span className="hidden sm:inline">{country.name}</span>
            <span className="sm:hidden">{country.code}</span>
          </div>
          <div className="hud-chip !border-gold/70 !text-gold">
            YIL {game.year}<span className="text-paper/50">/{game.termYears}</span>
          </div>
          {room?.code && <div className="hud-chip !border-teal/70 !text-teal">ODA {room.code}</div>}
          <div className={`hud-chip hidden !border-transparent !text-paper/90 md:inline-flex ${SCENE_TINT[scene] ?? 'bg-ink'}`}>{phaseLabel}</div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <div className="flex h-9 items-center border-2 border-paper/25 bg-ink/90 px-2.5 backdrop-blur-sm">
            <PowerMeter value={game.powerThreshold} compact />
          </div>
          <button type="button" onClick={onAi} className="hud-btn !h-9" title={`AI Danışman — ${ai.label}`}>
            <Sparkles size={13} className="text-gold" aria-hidden="true" />
            <span className="hidden sm:inline">AI Danışman</span>
            <span className="sm:hidden">AI</span>
          </button>
          <button
            type="button"
            onClick={onToggleCrt}
            className={`hud-btn !h-9 !px-2.5 ${crtOn ? '!border-gold/70 !text-gold' : ''}`}
            aria-label={crtOn ? 'CRT tarama efektini kapat' : 'CRT tarama efektini aç'}
            aria-pressed={crtOn}
            title={crtOn ? 'CRT efekti açık — kapat' : 'CRT efekti kapalı — aç'}
          >
            <Monitor size={14} aria-hidden="true" />
          </button>
          <button type="button" onClick={onHelp} className="hud-btn !h-9 !px-2.5" aria-label="Nasıl oynanır?" title="Nasıl oynanır?">
            <CircleHelp size={14} aria-hidden="true" />
          </button>
          <button type="button" onClick={onMenu} className="hud-btn !h-9 !px-2.5" aria-label="Oyun menüsü" title="Oyun menüsü">
            <Menu size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
