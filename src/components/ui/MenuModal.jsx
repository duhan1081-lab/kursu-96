import { LogOut, RotateCcw, X } from 'lucide-react';
import { COUNTRY_MAP } from '../../data/countries';
import Modal from './Modal';

export default function MenuModal({ open, onClose, game, onRestart, onQuit }) {
  if (!game) return null;
  const country = COUNTRY_MAP[game.countryId];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Yayın Molası"
      kicker="Oyun Menüsü"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={onClose} className="btn-pixel btn-cream !py-2">
            <X size={14} aria-hidden="true" /> Oyuna Devam Et
          </button>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onRestart} className="btn-pixel btn-gold !py-2">
              <RotateCcw size={14} aria-hidden="true" /> Baştan Başla
            </button>
            <button type="button" onClick={onQuit} className="btn-pixel btn-primary !py-2">
              <LogOut size={14} aria-hidden="true" /> Ana Menü
            </button>
          </div>
        </div>
      }
    >
      <p className="text-sm leading-relaxed text-ink/80">
        <strong>{country.name}</strong> dosyası, {game.year}. yasama yılında açık. İlerlemeniz bu cihaza otomatik kaydedilir; sekmeyi kapatsanız bile
        kaldığınız yerden devam edebilirsiniz.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="border-2 border-ink/20 bg-white/40 p-3">
          <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Baştan Başla</div>
          <p className="mt-1 text-xs leading-snug text-ink/70">Aynı ülke, aynı oyuncu sayısı ve isimlerle 1. yıla döner. Yeni isimler için Ana Menü’yü kullanın.</p>
        </div>
        <div className="border-2 border-ink/20 bg-white/40 p-3">
          <div className="font-pixel text-[7px] uppercase tracking-wider text-ink/50">Ana Menü</div>
          <p className="mt-1 text-xs leading-snug text-ink/70">Kurulum ekranına döner; ülke ve oyuncu tercihleriniz hatırlanır. Yeni oyun başlatabilirsiniz.</p>
        </div>
      </div>
    </Modal>
  );
}
