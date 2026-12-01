import {
  CariKart,
  EkstreSatiri,
  FaturaKaydi,
  HesapAcilisBakiyesi,
  HesaplananCariKart,
  HesaplananFatura,
  HesaplananTahsilat,
  KasaBankaOzeti,
  TahsilatHareketi,
  VadeDurumu,
  YaslandirmaDilimi,
  YaslandirmaSatiri,
} from '../types/accounting';

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function diffDays(laterDateStr: string, earlierDateStr: string): number {
  const [y1, m1, d1] = laterDateStr.split('-').map(Number);
  const [y2, m2, d2] = earlierDateStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t1 - t2) / (1000 * 60 * 60 * 24));
}

export function formatTL(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTR(dateStr: string): string {
  if (!dateStr || !dateStr.includes('-')) return dateStr;
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}

export function computeFaturalar(
  faturalar: FaturaKaydi[],
  cariler: CariKart[],
  tahsilatlar: TahsilatHareketi[],
  referenceDate: string
): HesaplananFatura[] {
  const cariMap = new Map(cariler.map((c) => [c.cariKodu, c]));

  return faturalar.map((f) => {
    const cari = cariMap.get(f.cariKodu);
    const cariUnvani = cari ? cari.cariUnvani : 'Tanımsız Cari';
    const vadeGun = cari ? cari.standartVadeGun : 30;
    const kdvTutari = Math.round(f.matrah * f.kdvOrani * 100) / 100;
    const genelToplam = Math.round((f.matrah + kdvTutari) * 100) / 100;
    const vadeTarihi = addDays(f.faturaTarihi, vadeGun);

    // ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H; Tahsilat_Odeme_Hareketleri!F:F; A2)
    const odenenTahsilEdilen = tahsilatlar
      .filter((t) => t.faturaNo === f.faturaNo)
      .reduce((sum, t) => sum + t.tutar, 0);

    const kalanBakiye = Math.max(
      0,
      Math.round((genelToplam - odenenTahsilEdilen) * 100) / 100
    );

    const gecikmeGunu =
      kalanBakiye <= 0 ? 0 : Math.max(0, diffDays(referenceDate, vadeTarihi));

    let vadeDurumu: VadeDurumu = 'Vadeli Normal';
    if (kalanBakiye <= 0) {
      vadeDurumu = 'Kapalı';
    } else if (diffDays(referenceDate, vadeTarihi) > 0) {
      vadeDurumu = 'Vadesi Geçmiş';
    } else if (diffDays(vadeTarihi, referenceDate) <= 7) {
      vadeDurumu = 'Vadesi Yaklaşıyor';
    }

    let yaslandirmaDilimi: YaslandirmaDilimi = 'Vadesi Gelmemiş';
    if (kalanBakiye <= 0) {
      yaslandirmaDilimi = 'Kapalı';
    } else if (gecikmeGunu === 0) {
      yaslandirmaDilimi = 'Vadesi Gelmemiş';
    } else if (gecikmeGunu <= 30) {
      yaslandirmaDilimi = '0-30 Gün';
    } else if (gecikmeGunu <= 60) {
      yaslandirmaDilimi = '31-60 Gün';
    } else if (gecikmeGunu <= 90) {
      yaslandirmaDilimi = '61-90 Gün';
    } else {
      yaslandirmaDilimi = '90+ Gün';
    }

    return {
      ...f,
      cariUnvani,
      kdvTutari,
      genelToplam,
      vadeTarihi,
      odenenTahsilEdilen,
      kalanBakiye,
      gecikmeGunu,
      vadeDurumu,
      yaslandirmaDilimi,
    };
  });
}

export function computeTahsilatlar(
  tahsilatlar: TahsilatHareketi[],
  cariler: CariKart[]
): HesaplananTahsilat[] {
  const cariMap = new Map(cariler.map((c) => [c.cariKodu, c.cariUnvani]));
  return tahsilatlar.map((t) => ({
    ...t,
    cariUnvani: cariMap.get(t.cariKodu) ?? 'Tanımsız Cari',
  }));
}

export function computeCariKartlar(
  cariler: CariKart[],
  faturalar: HesaplananFatura[],
  tahsilatlar: TahsilatHareketi[]
): HesaplananCariKart[] {
  return cariler.map((c) => {
    // Borç Hareketi = Satış Faturaları + Tedarikçiye Yapılan Ödemeler
    const satisFaturaToplam = faturalar
      .filter((f) => f.cariKodu === c.cariKodu && f.faturaTuru === 'Satış Faturası')
      .reduce((acc, f) => acc + f.genelToplam, 0);

    const odemeToplam = tahsilatlar
      .filter((t) => t.cariKodu === c.cariKodu && t.islemYonu === 'Ödeme (Çıkış)')
      .reduce((acc, t) => acc + t.tutar, 0);

    // Alacak Hareketi = Alış/Gider Faturaları + Müşteriden Alınan Tahsilatlar
    const alisFaturaToplam = faturalar
      .filter(
        (f) => f.cariKodu === c.cariKodu && f.faturaTuru === 'Alış / Gider Faturası'
      )
      .reduce((acc, f) => acc + f.genelToplam, 0);

    const tahsilatToplam = tahsilatlar
      .filter((t) => t.cariKodu === c.cariKodu && t.islemYonu === 'Tahsilat (Giriş)')
      .reduce((acc, t) => acc + t.tutar, 0);

    const toplamBorcHareketi = Math.round((satisFaturaToplam + odemeToplam) * 100) / 100;
    const toplamAlacakHareketi = Math.round((alisFaturaToplam + tahsilatToplam) * 100) / 100;
    const guncelNetBakiye =
      Math.round((c.acilisBakiyesi + toplamBorcHareketi - toplamAlacakHareketi) * 100) / 100;

    let riskDurumu: HesaplananCariKart['riskDurumu'] = 'Normal';
    if (guncelNetBakiye > c.riskLimiti) {
      riskDurumu = 'Limit Aşımı';
    } else if (guncelNetBakiye < 0) {
      riskDurumu = 'Tedarikçi Borcu';
    } else if (guncelNetBakiye === 0) {
      riskDurumu = 'Kapalı';
    }

    return {
      ...c,
      toplamBorcHareketi,
      toplamAlacakHareketi,
      guncelNetBakiye,
      riskDurumu,
    };
  });
}

export function computeCariEkstre(
  cariKodu: string,
  cariler: CariKart[],
  faturalar: HesaplananFatura[],
  tahsilatlar: TahsilatHareketi[]
): EkstreSatiri[] {
  const cari = cariler.find((c) => c.cariKodu === cariKodu);
  if (!cari) return [];

  type RawEvent = {
    tarih: string;
    belgeNo: string;
    kaynakSayfa: 'Fatura' | 'Tahsilat/Ödeme';
    islemTuru: string;
    aciklama: string;
    borcTutari: number;
    alacakTutari: number;
  };

  const events: RawEvent[] = [];

  for (const f of faturalar) {
    if (f.cariKodu !== cariKodu) continue;
    const isSatis = f.faturaTuru === 'Satış Faturası';
    events.push({
      tarih: f.faturaTarihi,
      belgeNo: f.faturaNo,
      kaynakSayfa: 'Fatura',
      islemTuru: f.faturaTuru,
      aciklama: f.aciklama,
      borcTutari: isSatis ? f.genelToplam : 0,
      alacakTutari: isSatis ? 0 : f.genelToplam,
    });
  }

  for (const t of tahsilatlar) {
    if (t.cariKodu !== cariKodu) continue;
    const isOdeme = t.islemYonu === 'Ödeme (Çıkış)';
    events.push({
      tarih: t.islemTarihi,
      belgeNo: t.islemNo,
      kaynakSayfa: 'Tahsilat/Ödeme',
      islemTuru: `${t.islemYonu} · ${t.odemeAraci}`,
      aciklama: `${t.aciklama} (${t.faturaNo})`,
      borcTutari: isOdeme ? t.tutar : 0,
      alacakTutari: isOdeme ? 0 : t.tutar,
    });
  }

  events.sort((a, b) => a.tarih.localeCompare(b.tarih));

  const rows: EkstreSatiri[] = [];
  let running = cari.acilisBakiyesi;

  const getYonu = (val: number): EkstreSatiri['bakiyeYonu'] => {
    if (val > 0.005) return 'Borç (Alacağımız)';
    if (val < -0.005) return 'Alacak (Borcumuz)';
    return 'Kapalı';
  };

  rows.push({
    tarih: '2026-07-01',
    belgeNo: 'DEVİR-001',
    kaynakSayfa: 'Açılış',
    islemTuru: 'Dönem Başı Devir',
    aciklama: `${cari.cariUnvani} açılış bakiyesi`,
    borcTutari: cari.acilisBakiyesi > 0 ? cari.acilisBakiyesi : 0,
    alacakTutari: cari.acilisBakiyesi < 0 ? Math.abs(cari.acilisBakiyesi) : 0,
    yuruyenBakiye: running,
    bakiyeYonu: getYonu(running),
  });

  for (const ev of events) {
    running = Math.round((running + ev.borcTutari - ev.alacakTutari) * 100) / 100;
    rows.push({
      ...ev,
      yuruyenBakiye: running,
      bakiyeYonu: getYonu(running),
    });
  }

  return rows;
}

export function computeKasaBankaOzeti(
  hesapAcilislar: HesapAcilisBakiyesi[],
  tahsilatlar: TahsilatHareketi[]
): KasaBankaOzeti[] {
  return hesapAcilislar.map((h) => {
    const toplamGiris = tahsilatlar
      .filter((t) => t.hesapKanali === h.hesapKanali && t.islemYonu === 'Tahsilat (Giriş)')
      .reduce((acc, t) => acc + t.tutar, 0);

    const toplamCikis = tahsilatlar
      .filter((t) => t.hesapKanali === h.hesapKanali && t.islemYonu === 'Ödeme (Çıkış)')
      .reduce((acc, t) => acc + t.tutar, 0);

    const guncelBakiye = Math.round((h.acilisBakiyesi + toplamGiris - toplamCikis) * 100) / 100;

    return {
      ...h,
      toplamGiris,
      toplamCikis,
      guncelBakiye,
    };
  });
}

export function computeYaslandirmaTablosu(
  faturalar: HesaplananFatura[]
): YaslandirmaSatiri[] {
  const dilimler: Exclude<YaslandirmaDilimi, 'Kapalı'>[] = [
    'Vadesi Gelmemiş',
    '0-30 Gün',
    '31-60 Gün',
    '61-90 Gün',
    '90+ Gün',
  ];

  return dilimler.map((dilim) => {
    const alacaklar = faturalar.filter(
      (f) =>
        f.faturaTuru === 'Satış Faturası' &&
        f.kalanBakiye > 0 &&
        f.yaslandirmaDilimi === dilim
    );
    const borclar = faturalar.filter(
      (f) =>
        f.faturaTuru === 'Alış / Gider Faturası' &&
        f.kalanBakiye > 0 &&
        f.yaslandirmaDilimi === dilim
    );

    return {
      dilim,
      alacakTutari: alacaklar.reduce((s, f) => s + f.kalanBakiye, 0),
      alacakFaturaAdedi: alacaklar.length,
      borcTutari: borclar.reduce((s, f) => s + f.kalanBakiye, 0),
      borcFaturaAdedi: borclar.length,
    };
  });
}
