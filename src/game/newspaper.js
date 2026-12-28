import { INDICATOR_MAP, INDICATORS, formatDelta, formatIndicatorValue, isImprovement } from '../data/indicators';

function signedBaraj(delta) {
  if (delta === 0) return 'değişmeden';
  return `${delta > 0 ? '+' : '−'}${Math.abs(delta)} puan`;
}

export function buildNewspaperStory({
  country,
  year,
  indicators,
  before,
  directive,
  decisions,
  guestName,
  lastAnswer,
  powerDelta,
  drift,
  parliamentResult,
}) {
  const deltas = {};
  for (const meta of INDICATORS) {
    deltas[meta.key] = Math.round((indicators[meta.key] - before[meta.key]) * 10) / 10;
  }

  const weightedImpact = (meta, delta) => {
    const good = isImprovement(meta.key, delta);
    if (good === null) return 0;
    const weight = meta.key === 'inflation' ? 2 : meta.key === 'gdp' ? 1.25 : 1;
    return (good ? 1 : -1) * Math.abs(delta) * weight;
  };
  const ranked = INDICATORS.map((meta) => ({ meta, delta: deltas[meta.key] }))
    .filter((item) => Math.abs(item.delta) > 0.02)
    .sort((a, b) => weightedImpact(b.meta, b.delta) - weightedImpact(a.meta, a.delta));
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];

  let headline = `YILIN BİLANÇOSU: ${country.name.toLocaleUpperCase('tr-TR')} DENGEDE`;
  if (indicators.powerThreshold !== undefined && indicators.powerThreshold < 28) {
    headline = 'HÜKÜMET İPTE: BARAJ ALARMDA';
  } else if (deltas.inflation >= 1.5 || (indicators.inflation >= 28 && deltas.inflation > -1)) {
    headline = 'ZAM DALGASI MECLİS’İ SARSIYOR';
  } else if (indicators.gdp >= 4 && indicators.inflation <= 12) {
    headline = 'EKONOMİ ŞAHA KALKTI';
  } else if (indicators.social >= 68 && deltas.social > 0) {
    headline = 'SOKAKTA BAHAR HAVASI';
  } else if (indicators.social <= 45) {
    headline = 'SOKAKLAR KAYNIYOR';
  } else if (deltas.trade > 0.5 && deltas.gdp > 0) {
    headline = 'İHRACAT RÜZGÂRI YILA YÖN VERDİ';
  } else if (indicators.support >= 58) {
    headline = 'SANDIĞA DOĞRU GÜVEN DEPOSU';
  } else if (powerDelta >= 4) {
    headline = 'İSTİKRAR PAKETİ TUTTU';
  }

  const bestText = best
    ? `${best.meta.short} ${formatDelta(best.meta.key, best.delta)}`
    : 'göstergeler yatay seyretti';
  const worstText = worst
    ? `${worst.meta.short} ${formatDelta(worst.meta.key, worst.delta)}`
    : 'tablo değişmedi';
  const subhead = `${country.capital}, ${year}. YIL — Hükümet yılı ${signedBaraj(powerDelta)} barajla kapattı. ${bestText}; ${worstText}.`;

  const econDelta = deltas.gdp >= 0 ? 'büyüme yönünü korudu' : 'büyüme frene bastı';
  const economy =
    `GSYH Büyümesi ${formatIndicatorValue('gdp', indicators.gdp)} seviyesinde. ` +
    `Enflasyon ${formatIndicatorValue('inflation', indicators.inflation)}; yıl içinde ${formatDelta('inflation', deltas.inflation)}. ` +
    `Ticaret Dengesi ${formatIndicatorValue('trade', indicators.trade)}, Dış Borç/GSYH ${formatIndicatorValue('externalDebt', indicators.externalDebt)}. ` +
    `Ekonomi bürokrasisi “${econDelta}” değerlendirmesinde.`;

  const mood =
    indicators.social >= 65
      ? 'Sokakta bahar havası esiyor; hükümetin sosyal politikaları karşılık buluyor.'
      : indicators.social >= 50
        ? 'Sokakta temkinli bir sükûnet var; sosyal huzur kırılgan dengede.'
        : 'Sokaklarda tansiyon yüksek; iç cephede önlem çağrıları büyüyor.';
  const society =
    `${mood} Sosyal Huzur ${formatIndicatorValue('social', indicators.social)}, Halk Desteği ${formatIndicatorValue('support', indicators.support)} düzeyinde. ` +
    `Eğitim & Verimlilik ${formatIndicatorValue('education', indicators.education)}; İç Borç/GSYH ${formatIndicatorValue('domesticDebt', indicators.domesticDebt)}.`;

  const parliament =
    `${directive ? `Cumhurbaşkanı’nın “${directive.title}” direktifiyle açılan yılda ` : 'Yılda '}` +
    `bakanlar ${decisions.length} karar imzaladı. ` +
    (parliamentResult?.outcome === 'veto'
      ? 'Meclis’teki gensoru Cumhurbaşkanı vetosuyla düştü; kulislerde gerilim dinmedi. '
      : parliamentResult?.outcome === 'censure'
        ? 'Gensoru kabul edildi; hükümet ağır yara aldı. '
        : 'Meclis güven oylamasında hükümete destek verdi. ') +
    `İktidar Barajı ${signedBaraj(powerDelta)} değişti; ekonomik rüzgâr ${signedBaraj(drift?.baraj ?? 0)} getirdi.`;

  return {
    headline,
    subhead,
    columns: [
      { title: 'EKONOMİ MASASI', text: economy },
      { title: 'SOKAĞIN NABZI', text: society },
      { title: 'MECLİS KULİSİ', text: parliament },
    ],
    pullQuote: lastAnswer
      ? { text: `“${lastAnswer.quote}”`, who: `${guestName} — ${lastAnswer.typeLabel}` }
      : null,
    deltas,
    bestKey: best?.meta.key ?? null,
    worstKey: worst?.meta.key ?? null,
  };
}
