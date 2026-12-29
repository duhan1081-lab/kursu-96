import { useMemo, useState } from 'react';
import { Crown, Users, Check, ArrowRight, Shuffle, Shield, AlertTriangle, Lock } from 'lucide-react';
import { describeRoomConnection } from '../../services/room';
import PixelAvatar from '../ui/PixelAvatar';
import { SEAT_MAP } from '../../data/seats';
import { AVATAR_PRESETS } from '../../game/engine';

const AVATAR_LABELS = { president:'Lider', treasury:'Hazine', trade:'Ticaret', interior:'İçişleri', foreign:'Dışişleri', education:'Eğitim', anchor_jale:'Spiker Jale', anchor_tarik:'Spiker Tarık' };
const CABINET_SEATS = ['treasury', 'trade', 'interior', 'foreign', 'education'];

function SlotCard({ slot, index, canEdit, onChange }) {
  const filled = Boolean(slot.name?.trim());
  return (
    <div className={`border-2 p-2 ${filled ? 'border-ink bg-[#fbf5e6]' : 'border-dashed border-ink/30 bg-white/30'}`}>
      <div className="flex items-center gap-2">
        <div className={`${filled ? '' : 'opacity-35 grayscale'}`}>
          <PixelAvatar variant={slot.avatar || AVATAR_PRESETS[index % AVATAR_PRESETS.length]} size={46} title={slot.name || 'Boş slot'} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/45">Slot {index + 1} {slot.isHost ? '• Host' : ''}</div>
          {canEdit ? (
            <input value={slot.name} onChange={(e) => onChange({ name: e.target.value })} maxLength={18} placeholder="Oyuncu adı..." className="mt-1 w-full border border-ink/25 bg-white px-2 py-1 text-sm font-semibold text-ink" />
          ) : (
            <div className={`mt-1 font-news text-lg font-bold uppercase leading-none ${filled ? 'text-ink' : 'text-ink/35'}`}>{filled ? slot.name : 'Boş Silüet'}</div>
          )}
          {canEdit ? (
            <select value={slot.avatar} onChange={(e) => onChange({ avatar: e.target.value })} className="mt-1 w-full border border-ink/20 bg-white px-1 py-1 text-xs text-ink">
              {AVATAR_PRESETS.map((a) => <option key={a} value={a}>{AVATAR_LABELS[a] || a}</option>)}
            </select>
          ) : (
            <div className="mt-1 font-crt text-sm text-ink/50">{AVATAR_LABELS[slot.avatar] || slot.avatar}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LobbyScene({ game, room, localPlayerId = null, onUpdateSlot, onJoinLobby, onStartElection, onCastPresidentVote, onAssignCabinet, onConfirmCabinet, onSkip }) {
  const [joinName, setJoinName] = useState('');
  const [joinAvatar, setJoinAvatar] = useState(AVATAR_PRESETS[1]);
  const lobby = game.lobby;
  const slots = lobby?.slots || [];
  const isHost = !room?.code || room.role === 'host';
  const phase = game.phase;
  const roomMode = Boolean(room?.code);
  const roomConn = describeRoomConnection(room);
  const myPlayerId = roomMode
    ? (localPlayerId || (room?.role === 'host' ? (game.players?.[0]?.id ?? null) : null))
    : null;

  const filledCount = slots.filter((s) => s.name?.trim()).length;

  if (phase === 'president_vote') {
    const pe = game.presidentElection;
    const allVotes = pe?.votes || {};
    const votedCount = Object.keys(allVotes).length;
    const total = game.players.length;
    const counts = {};
    (pe?.candidates || []).forEach((id) => { counts[id] = 0; });
    Object.values(allVotes).forEach((id) => { if (counts[id] !== undefined) counts[id] += 1; });

    return (
      <div className="scene-enter min-h-[100svh] bg-[#efe5cf] text-ink px-4 pb-8 pt-[92px]">
        <div className="mx-auto max-w-5xl">
          <div className="paper-panel p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-ink pb-3">
              <div>
                <div className="kicker">Cumhurbaşkanı Seçimi • {pe?.round === 2 ? '2. Tur' : '1. Tur'}</div>
                <h2 className="mt-1 font-serif text-3xl font-black leading-none">Lider kim olacak?</h2>
                <p className="mt-2 text-sm text-ink/70">Kısa tartışmadan sonra herkes bir aday seçer. 1. turda eşitlik olursa 2. tur yapılır; 2. turda da eşitlik kalırsa sistem eşit adaylar arasından rastgele seçer.</p>
              </div>
              <div className="border-2 border-ink bg-ink px-3 py-2 font-pixel text-[8px] uppercase text-gold">Oy: {votedCount}/{total}</div>
            </div>

            {pe?.tieCandidates?.length > 0 && pe.round === 2 && (
              <div className="mt-3 border-2 border-mustard bg-mustard/15 px-3 py-2 text-sm font-medium text-ink/80">Eşitlik: {pe.tieCandidates.map((id) => game.players.find((p)=>p.id===id)?.name).filter(Boolean).join(', ')} arasında 2. tur.</div>
            )}

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {game.players.map((voter) => {
                const votedFor = allVotes[voter.id];
                const isMine = Boolean(myPlayerId && voter.id === myPlayerId);
                const canVoteThisRow = !roomMode ? true : isMine;
                const showButtons = canVoteThisRow;
                const statusText = roomMode
                  ? (isMine
                      ? (votedFor ? `Oy verdi: ${game.players.find((p)=>p.id===votedFor)?.name ?? ''}` : 'Oy bekleniyor')
                      : (votedFor ? 'Oy verdi' : 'Bekleniyor...'))
                  : (votedFor ? `Oy verdi: ${game.players.find((p)=>p.id===votedFor)?.name ?? ''}` : 'Oy bekleniyor');
                return (
                  <div key={voter.id} className={`border-2 p-3 ${isMine ? 'border-teal bg-teal/5' : 'border-ink/25 bg-white/50'}`}>
                    <div className="flex items-center gap-2">
                      <PixelAvatar variant={voter.avatar || 'president'} size={38} />
                      <div>
                        <div className="font-news text-lg font-bold uppercase leading-none">{voter.name} {isMine ? <span className="text-[11px] font-sans normal-case text-teal">(Sen)</span> : ''}</div>
                        <div className="font-crt text-sm text-ink/55">{statusText}</div>
                      </div>
                    </div>
                    {showButtons && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(pe?.candidates || []).map((candId) => {
                          const cand = game.players.find((p) => p.id === candId);
                          if (!cand) return null;
                          const selected = votedFor === candId;
                          const isSelfCandidate = candId === voter.id;
                          const disabled = Boolean(votedFor) || isSelfCandidate;
                          return (
                            <button
                              key={candId}
                              type="button"
                              disabled={disabled}
                              title={isSelfCandidate ? 'Kendine oy veremezsin' : undefined}
                              onClick={() => onCastPresidentVote?.(voter.id, candId)}
                              className={`border-2 px-2 py-1 text-xs font-semibold ${selected ? 'border-ink bg-ink text-gold' : 'border-ink/25 bg-paper hover:bg-white disabled:cursor-not-allowed disabled:opacity-40'}`}
                            >
                              {cand.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 border-t-2 border-dashed border-ink/25 pt-3">
              <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Anlık Oy Durumu</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {(pe?.candidates || []).map((candId) => {
                  const cand = game.players.find((p) => p.id === candId);
                  return <span key={candId} className="border-2 border-ink/20 bg-white px-2 py-1 font-crt text-sm">{cand?.name}: <strong>{counts[candId] || 0}</strong></span>;
                })}
              </div>
              <p className="mt-3 text-xs text-ink/55">{roomMode ? 'Online oda: yalnızca kendi oyunu kullanabilirsin (kendine oy verilemez).' : 'Tek cihaz / pass-and-play: oylar aynı ekrandan sırayla verilebilir (kendine oy verilemez).'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'cabinet_assign') {
    const president = game.players.find((p) => p.seatIds?.includes('president')) || game.players[0];
    const isPresidentActor = !roomMode || myPlayerId === president.id;
    const assignments = game.cabinetDraft?.assignments || {};
    const countsByPlayer = {};
    game.players.forEach((p) => { countsByPlayer[p.id] = 0; });
    Object.values(assignments).forEach((pid) => { if (pid && countsByPlayer[pid] !== undefined) countsByPlayer[pid] += 1; });

    return (
      <div className="scene-enter min-h-[100svh] bg-[#efe5cf] text-ink px-4 pb-8 pt-[92px]">
        <div className="mx-auto max-w-6xl">
          <div className="paper-panel p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-ink pb-3">
              <div>
                <div className="kicker">Kabine Ataması • Cumhurbaşkanı: {president.name}</div>
                <h2 className="mt-1 font-serif text-3xl font-black leading-none">Bakanlıkları dağıt</h2>
                <p className="mt-2 text-sm text-ink/70">Cumhurbaşkanı bakanlıkları özgürce dağıtır. Aynı oyuncuya birden fazla bakanlık verilebilir (uyarı gösterilir, engellenmez).</p>
              </div>
              <button type="button" disabled={!isPresidentActor} onClick={() => onConfirmCabinet?.()} className="btn-pixel btn-primary !py-3 disabled:cursor-not-allowed disabled:opacity-50"><Check size={14} /> {isPresidentActor ? 'Kabineyi Onayla' : 'Sadece Cumhurbaşkanı Onaylayabilir'}</button>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
              <div className="grid gap-3">
                {CABINET_SEATS.map((seatId) => {
                  const seat = SEAT_MAP[seatId];
                  const assignedId = assignments[seatId] || '';
                  const assigned = game.players.find((p) => p.id === assignedId);
                  return (
                    <div key={seatId} className="border-2 border-ink/25 bg-white/50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <PixelAvatar variant={seat.avatar} size={42} />
                          <div>
                            <div className="font-pixel text-[7px] uppercase tracking-wider text-brick">{seat.title}</div>
                            <div className="font-news text-xl font-bold uppercase leading-none text-ink">{assigned?.name || 'Atanmadı'}</div>
                          </div>
                        </div>
                        <select value={assignedId} disabled={!isPresidentActor} onChange={(e) => onAssignCabinet?.(seatId, e.target.value)} className="border-2 border-ink/25 bg-paper px-2 py-2 text-sm font-semibold text-ink min-w-[180px] disabled:opacity-50">
                          <option value="">Oyuncu seç...</option>
                          {game.players.map((p) => <option key={p.id} value={p.id}>{p.name} {p.id === president.id ? '(Cumhurbaşkanı)' : ''}</option>)}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-2 border-ink/20 bg-[#f7f0df] p-3">
                <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/55">Oyuncu Yükü</div>
                <div className="mt-2 space-y-2">
                  {game.players.map((p) => {
                    const count = countsByPlayer[p.id] || 0;
                    const isPresident = p.id === president.id;
                    return (
                      <div key={p.id} className="flex items-center gap-2 border border-ink/15 bg-white/60 px-2 py-1.5">
                        <PixelAvatar variant={p.avatar || 'president'} size={28} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-news text-sm font-bold uppercase leading-none">{p.name}</div>
                          <div className="font-crt text-sm text-ink/55">{isPresident ? 'Cumhurbaşkanı' : `${count} bakanlık`}</div>
                        </div>
                        {count > 1 && <span className="border border-mustard bg-mustard/15 px-1.5 py-0.5 font-pixel text-[6px] uppercase text-[#8a5a12]">Yükü çok olacak</span>}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs leading-snug text-ink/60">Uyarı sadece bilgilendirme içindir; atama engellenmez.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // lobby phase
  return (
    <div className="scene-enter min-h-[100svh] bg-[#efe5cf] text-ink px-4 pb-8 pt-[92px]">
      <div className="mx-auto max-w-6xl">
        <div className="paper-panel p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-ink pb-3">
            <div>
              <div className="kicker">Lobi • Oda & Oyuncular</div>
              <h2 className="mt-1 font-serif text-3xl font-black leading-none">Kabine toplanıyor</h2>
              <p className="mt-2 text-sm text-ink/70">Oyuncular isim + piksel karakter seçer. Boş slotlar silüet olarak görünür. Oyun başlayınca kura ile Cumhurbaşkanı belirlenir ve doğrudan kabine atamasına geçilir.</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {room?.code && <div className="border-2 border-ink bg-ink px-3 py-2 font-pixel text-[9px] uppercase text-gold">ODA {room.code}</div>}
              {room?.code && (
                <div className={`border-2 px-3 py-2 font-pixel text-[7px] uppercase ${roomConn.tone === 'ok' ? 'border-teal bg-teal/10 text-teal' : roomConn.tone === 'error' ? 'border-brick bg-brick/10 text-brick' : roomConn.tone === 'wait' ? 'border-ink/40 bg-white/60 text-ink/60' : 'border-mustard bg-mustard/10 text-[#8a5a12]'}`}>
                  {roomConn.label}
                </div>
              )}
              <div className="border-2 border-ink/25 bg-white px-3 py-2 font-crt text-base">{filledCount}/{lobby?.capacity ?? slots.length} dolu</div>
            </div>
          </div>
          {room?.code && roomConn.warning && (
            <div className={`mt-3 border-2 px-3 py-2 text-sm ${roomConn.tone === 'error' ? 'border-brick bg-brick/10 text-brick' : 'border-mustard bg-mustard/10 text-[#7a4f10]'}`}>
              {roomConn.warning}
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot, index) => (
              <SlotCard key={slot.id} slot={slot} index={index} canEdit={isHost} onChange={(patch) => onUpdateSlot?.(slot.id, patch)} />
            ))}
          </div>

          {!isHost && !myPlayerId && (
            <div className="mt-4 border-2 border-ink/20 bg-[#f7f0df] p-3">
              <div className="font-pixel text-[7px] uppercase tracking-wider text-brick">Odaya Katıl</div>
              <div className="mt-1 text-xs text-ink/60">{room?.pendingName ? `"${room.pendingName}" slota ekleniyor...` : 'Adını ve piksel karakterini seçip slota gir.'}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <input value={joinName} onChange={(e)=>setJoinName(e.target.value)} maxLength={18} placeholder="Adın" className="border-2 border-ink/25 bg-white px-2 py-1.5 text-sm" />
                <select value={joinAvatar} onChange={(e)=>setJoinAvatar(e.target.value)} className="border-2 border-ink/25 bg-white px-2 py-1.5 text-sm">
                  {AVATAR_PRESETS.map((a)=><option key={a} value={a}>{AVATAR_LABELS[a] || a}</option>)}
                </select>
                <button type="button" onClick={() => onJoinLobby?.({ name: joinName, avatar: joinAvatar })} className="btn-pixel !px-3 !py-2 !text-[8px]">Slota Gir</button>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/25 pt-3">
            <p className="text-xs text-ink/60">Host oyunu başlatınca boş slotlar varsayılan adla doldurulur, 2 turlu seçim atlanır ve kura ile Cumhurbaşkanı seçilir.</p>
            <div className="flex gap-2">
              {isHost && <button type="button" onClick={() => onSkip?.()} className="btn-pixel !px-3 !py-2 !text-[8px] !bg-white !text-ink">Atla</button>}
              <button type="button" disabled={!isHost} onClick={() => onStartElection?.()} className="btn-pixel btn-primary !py-3 disabled:cursor-not-allowed disabled:opacity-50" title={isHost ? 'Oyunu başlat' : 'Sadece host oyunu başlatabilir'}>
                {isHost ? <Crown size={14} /> : <Lock size={14} />} {isHost ? 'Oyunu Başlat (Kura ile Cumhurbaşkanı)' : 'Sadece Host Başlatabilir'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
