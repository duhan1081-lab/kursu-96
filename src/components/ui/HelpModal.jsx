import { CheckCircle2, MousePointerClick, Scale, Sparkles, Vote, VoteIcon } from 'lucide-react';
import { SEATS, PLAYER_PACKAGES, describeSeatList } from '../../data/seats';
import { INDICATORS } from '../../data/indicators';
import { getDirectiveChoices, ALIGN_BONUS } from '../../data/directives';
import Modal from './Modal';
import PixelAvatar from './PixelAvatar';

export default function HelpModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Kürsüye Hoş Geldiniz" kicker="Nasıl Oynanır? • 2 Dakikada Öğren" wide>
      <div className="space-y-6 text-sm leading-relaxed text-ink/85">
        <section className="grid gap-3 border-b-2 border-dashed border-ink/25 pb-5 sm:grid-cols-3">
          <div className="border-2 border-ink/20 bg-white/40 p-3">
            <div className="flex items-center gap-2 font-news text-xl font-bold uppercase leading-none">
              <MousePointerClick size={17} aria-hidden="true" /> Eşzamanlı Gizli Kararlar
            </div>
            <p className="mt-1.5 text-[13px]">
              Tek ekranı paylaşın; Discord’da tartışın. Her bakan kendi karar kartını yalnızca kendi ekranında görür, kararlar eşzamanlı verilir ve seçimler yıl sonu gazetesinde açıklanır.
            </p>
          </div>
          <div className="border-2 border-ink/20 bg-white/40 p-3">
            <div className="flex items-center gap-2 font-news text-xl font-bold uppercase leading-none">
              <Vote size={17} aria-hidden="true" /> Bir Yıl = 4 Adım
            </div>
            <p className="mt-1.5 text-[13px]">
              <strong>1)</strong> Cumhurbaşkanı direktifi, <strong>2)</strong> 5 bakanlık kararı, <strong>3)</strong> meclis güven oylaması,{' '}
              <strong>4)</strong> TV röportajı ve yıl sonu gazetesi.
            </p>
          </div>
          <div className="border-2 border-ink/20 bg-white/40 p-3">
            <div className="flex items-center gap-2 font-news text-xl font-bold uppercase leading-none">
              <Scale size={17} aria-hidden="true" /> Ortak Kader
            </div>
            <p className="mt-1.5 text-[13px]">
              <strong>İktidar Barajı</strong> 0 olursa koalisyon çöker ve <strong>herkes kaybeder</strong>. Dönem sonunda en yüksek Siyasi Sermaye
              seçimi kazanır.
            </p>
          </div>
        </section>

        <section>
          <h3 className="font-serif text-xl font-black">Altı Koltuk, Tek Kabine</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {SEATS.map((seat) => (
              <div key={seat.id} className="flex items-start gap-2.5 border-2 border-ink/20 bg-white/40 p-2.5">
                <PixelAvatar variant={seat.avatar} size={44} title={seat.title} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-news text-lg font-bold uppercase leading-none">{seat.title}</span>
                    {seat.id === 'president' && (
                      <span className="bg-brick px-1.5 py-0.5 font-pixel text-[6px] uppercase tracking-wide text-paper">2 oy + 1 veto</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-ink/70">{seat.blurb}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {seat.powers.map((power) => (
                      <span key={power} className="border border-ink/20 bg-paper px-1.5 py-0.5 font-crt text-sm leading-none text-ink/70">
                        {power}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 font-crt text-base leading-none text-ink/65">
            {Object.entries(PLAYER_PACKAGES).map(([count, packs]) => (
              <span key={count} className="border border-ink/20 bg-paper px-2 py-1">
                {count} oyuncu: {packs.map((ids) => describeSeatList(ids)).join(' / ')}
              </span>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="border-l-4 border-brick bg-white/35 p-3">
            <h3 className="font-news text-xl font-bold uppercase leading-none">Cumhurbaşkanı Direktifi</h3>
            <p className="mt-1.5 text-[13px]">
              Her yıl 3 direktiften biri seçilir. Bir bakanın kararı direktifin etiketiyle uyuşursa o oyuncu{' '}
              <strong>+{ALIGN_BONUS.capital} Siyasi Sermaye</strong> ve <strong>+{ALIGN_BONUS.baraj} İktidar Barajı</strong> kazanır. Kartlardaki “Direktife
              uygun” rozetine bakın.
            </p>
            <div className="mt-2 font-crt text-base leading-tight text-ink/65">
              Örnek 1. yıl direktifleri: {getDirectiveChoices(1).map((item) => item.title).join(' • ')}
            </div>
          </div>
          <div className="border-l-4 border-navylane bg-white/35 p-3">
            <h3 className="flex items-center gap-1.5 font-news text-xl font-bold uppercase leading-none">
              <VoteIcon size={16} aria-hidden="true" /> Güven Oylaması ve Veto
            </h3>
            <p className="mt-1.5 text-[13px]">
              Her koltuk <strong>Güven</strong> ya da <strong>Gensoru</strong> oyu verir; Cumhurbaşkanının oyu 2 sayılır. Gensoru kazanırsa baraj −14 düşer,
              destek −4 erir. Cumhurbaşkanı yılda bir kez <strong>veto</strong> ederek gensoruyu düşürebilir (maliyeti −2 baraj). Güven kazanırsa +4 baraj,
              +1 destek gelir.
            </p>
          </div>
          <div className="border-l-4 border-plum bg-white/35 p-3">
            <h3 className="font-news text-xl font-bold uppercase leading-none">Röportaj: Üç Balon</h3>
            <p className="mt-1.5 text-[13px]">
              Canlı yayında 3 soru gelir; her soruda bir balon seçersiniz:
            </p>
            <ul className="mt-1.5 space-y-1 text-[13px]">
              <li>
                <span className="bg-[#dcebf7] px-1 font-semibold text-[#173a5c]">Sadakat</span> — lideri savunur; baraj ve sermaye kazandırır.
              </li>
              <li>
                <span className="bg-[#f8e6cf] px-1 font-semibold text-[#69360d]">Fake Muhalefet</span> — muhalif görünür, sistemi sarsmaz; küçük tavizler.
              </li>
              <li>
                <span className="bg-[#f7ddea] px-1 font-semibold text-[#5b1a3a]">Kaçamak / Popülist</span> — soruyu saptırır; çok destek, yüksek fatura.
              </li>
            </ul>
          </div>
          <div className="border-l-4 border-sage bg-white/35 p-3">
            <h3 className="font-news text-xl font-bold uppercase leading-none">Seçim Gecesi</h3>
            <p className="mt-1.5 text-[13px]">
              Sandık açılır, her oyuncunun <strong>Siyasi Sermaye skoru</strong> hesaplanır (sermaye + halk desteği + sosyal huzur + eğitim + baraj + koltuk
              ağırlığı + direktif uyumu). İlk turda %50’yi geçen varsa kazanır. Yoksa ilk iki finalist kalır; diğer oyuncular{' '}
              <strong>kral yapıcı</strong> olarak siyasi sermaye ağırlıklarıyla tercih yapar. Kazanan, röportaj tarzına göre bir unvanla gazete manşetine çıkar.
            </p>
          </div>
        </section>

        <section>
          <h3 className="font-serif text-xl font-black">8 Çekirdek Gösterge</h3>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
            {INDICATORS.map((item) => (
              <div key={item.key} className="border-2 border-ink/20 bg-white/35 px-2.5 py-2">
                <div className="font-news text-base font-bold uppercase leading-none">{item.label}</div>
                <div className="mt-1 flex items-center gap-1 text-xs text-ink/65">
                  {item.good === 'up' ? '▲ yükselmesi iyi' : '▼ düşmesi iyi'} • {item.unit.trim() || 'puan'}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink/65">
            Yıl sonunda ekonomiye göre otomatik bir “ekonomik rüzgâr” işler: yüksek enflasyon, durgunluk, sosyal huzursuzluk ve düşük destek barajı eritir;
            fiyat istikrarı, büyüme, eğitim ve yüksek destek barajı besler. Terimlerin üzerine gelin veya dokunun: kısa açıklamalar açılır.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/20 pt-4">
          <div className="flex items-center gap-2 font-crt text-base text-ink/65">
            <CheckCircle2 size={16} className="text-sage" aria-hidden="true" /> Klavye kısayolu: Karar kartlarında A / B / C tuşları.
            <Sparkles size={15} className="text-brick" aria-hidden="true" /> AI Danışman opsiyoneldir.
          </div>
          <button type="button" onClick={onClose} className="btn-pixel btn-primary !py-2">
            Anladım, Kürsüye Dön
          </button>
        </div>
      </div>
    </Modal>
  );
}
