import { useEffect, useState } from 'react';
import { LogOut, Radio, RefreshCw } from 'lucide-react';
import PixelAvatar from '../ui/PixelAvatar';
import { describeRoomConnection } from '../../services/room';

export default function RoomWaitScene({ room, onLeave, onRetry }) {
  const [dots, setDots] = useState('.');
  const conn = describeRoomConnection(room);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDots((value) => (value.length >= 3 ? '.' : `${value}.`));
    }, 450);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-[#efe5cf] px-4 py-8 text-ink">
      <div className="paper-panel w-full max-w-xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink pb-3">
          <div>
            <div className="kicker">Online Oda • Katılım</div>
            <h1 className="mt-1 font-serif text-3xl font-black leading-none">Host'un lobisi bekleniyor{dots}</h1>
          </div>
          <div className="border-2 border-ink bg-ink px-3 py-2 font-pixel text-[10px] uppercase tracking-wider text-gold">
            ODA {room.code}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 border-2 border-ink/20 bg-white/55 p-3">
          <PixelAvatar variant={room.pendingAvatar || 'treasury'} size={64} />
          <div className="min-w-0 flex-1">
            <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/45">Katılımcı</div>
            <div className="truncate font-news text-2xl font-bold uppercase leading-tight text-ink">
              {room.pendingName || 'İsim bekleniyor'}
            </div>
            <div className="mt-1 font-crt text-base text-ink/60">Host odayı başlattığında bu ekran otomatik olarak lobiye geçer.</div>
          </div>
        </div>

        <div
          className={`mt-4 border-2 px-3 py-2 font-pixel text-[8px] uppercase tracking-wider ${
            conn.tone === 'ok'
              ? 'border-teal bg-teal/10 text-teal'
              : conn.tone === 'error'
                ? 'border-brick bg-brick/10 text-brick'
                : conn.tone === 'wait'
                  ? 'border-ink/40 bg-white/60 text-ink/60'
                  : 'border-mustard bg-mustard/10 text-[#8a5a12]'
          }`}
        >
          {conn.label}
        </div>

        {conn.warning && (
          <div className={`mt-2 border-2 px-3 py-2 text-sm ${conn.tone === 'error' ? 'border-brick bg-brick/10 text-brick' : 'border-mustard bg-mustard/10 text-[#7a4f10]'}`}>
            {conn.warning}
            {!conn.connected && room.configured && (
              <div className="mt-1">Supabase anahtarlarını (sb_publishable_... dahil) ve GitHub Pages build env değerlerini kontrol et.</div>
            )}
          </div>
        )}

        <div className="mt-4 border-t-2 border-dashed border-ink/25 pt-3 text-xs leading-relaxed text-ink/60">
          <div className="flex items-start gap-2">
            <Radio size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Bu cihaz kendi lobisini oluşturmaz. 6 haneli oda kodu ile Supabase Realtime kanalına bağlanır ve host'un kapasite / slot /
              oyuncu bilgisini içeren son state snapshot'ını ister.
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => onRetry?.()} className="btn-pixel !px-3 !py-2 !text-[8px] !bg-white !text-ink">
            <RefreshCw size={13} aria-hidden="true" /> Snapshot'ı Yeniden İste
          </button>
          <button type="button" onClick={() => onLeave?.()} className="btn-pixel !px-3 !py-2 !text-[8px] !bg-[#8c3229] !text-paper">
            <LogOut size={13} aria-hidden="true" /> Odayı Terk Et
          </button>
        </div>
      </div>
    </div>
  );
}
