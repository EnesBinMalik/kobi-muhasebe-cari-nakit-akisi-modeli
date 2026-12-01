import * as XLSX from 'xlsx';
import {
  CariKart,
  FaturaKaydi,
  HesapAcilisBakiyesi,
  HesaplananCariKart,
  HesaplananFatura,
  TahsilatHareketi,
} from '../types/accounting';
import { computeCariEkstre } from './calculations';

export function exportAccountingWorkbookToXlsx(params: {
  cariler: CariKart[];
  hesaplananCariler: HesaplananCariKart[];
  faturalar: FaturaKaydi[];
  hesaplananFaturalar: HesaplananFatura[];
  tahsilatlar: TahsilatHareketi[];
  hesapAcilislar: HesapAcilisBakiyesi[];
  selectedEkstreCari: string;
}) {
  const {
    cariler,
    faturalar,
    hesaplananFaturalar,
    tahsilatlar,
    hesapAcilislar,
    selectedEkstreCari,
  } = params;

  const wb = XLSX.utils.book_new();

  // ------------------------------------------------------------------
  // 1. Cari_Kartlar
  // ------------------------------------------------------------------
  const cariHeaders = [
    'Cari_Kodu',
    'Cari_Unvani',
    'Cari_Tipi',
    'Vergi_No_TCKN',
    'Yetkili_Kisi',
    'Telefon_Eposta',
    'Standart_Vade_Gun',
    'Acilis_Bakiyesi',
    'Toplam_Borc_Hareketi',
    'Toplam_Alacak_Hareketi',
    'Guncel_Net_Bakiye',
    'Risk_Limiti',
    'Risk_Durumu',
  ];

  const cariRows: (string | number | { f: string })[][] = [cariHeaders];
  cariler.forEach((c, idx) => {
    const r = idx + 2;
    cariRows.push([
      c.cariKodu,
      c.cariUnvani,
      c.cariTipi,
      c.vergiNo,
      c.yetkiliKisi,
      c.iletisim,
      c.standartVadeGun,
      c.acilisBakiyesi,
      {
        f: `SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A${r},Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")`,
      },
      {
        f: `SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A${r},Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Tahsilat (Giriş)")`,
      },
      { f: `H${r}+I${r}-J${r}` },
      c.riskLimiti,
      {
        f: `IF(K${r}>L${r},"Limit Aşımı",IF(K${r}<0,"Tedarikçi Borcu",IF(K${r}=0,"Kapalı","Normal")))`,
      },
    ]);
  });

  const wsCari = XLSX.utils.aoa_to_sheet(cariRows);
  wsCari['!cols'] = [
    { wch: 12 },
    { wch: 36 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 34 },
    { wch: 14 },
    { wch: 16 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 15 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsCari, 'Cari_Kartlar');

  // ------------------------------------------------------------------
  // 2. Gelir_Gider_Fatura_Kayitlari
  // ------------------------------------------------------------------
  const faturaHeaders = [
    'Fatura_No',
    'Fatura_Tarihi',
    'Fatura_Turu',
    'Cari_Kodu',
    'Cari_Unvani',
    'Aciklama_Hizmet',
    'Matrah_KDV_Haric',
    'KDV_Orani',
    'KDV_Tutari',
    'Genel_Toplam',
    'Vade_Tarihi',
    'Odenen_Tahsil_Edilen',
    'Kalan_Bakiye',
    'Gecikme_Gunu',
    'Vade_Durumu',
    'Yaslandirma_Dilimi',
  ];

  const faturaRows: (string | number | { f: string })[][] = [faturaHeaders];
  faturalar.forEach((f, idx) => {
    const r = idx + 2;
    faturaRows.push([
      f.faturaNo,
      f.faturaTarihi,
      f.faturaTuru,
      f.cariKodu,
      { f: `IFERROR(VLOOKUP(D${r},Cari_Kartlar!A:B,2,FALSE),"Tanımsız")` },
      f.aciklama,
      f.matrah,
      f.kdvOrani,
      { f: `ROUND(G${r}*H${r},2)` },
      { f: `G${r}+I${r}` },
      { f: `DATEVALUE(B${r})+VLOOKUP(D${r},Cari_Kartlar!A:G,7,FALSE)` },
      {
        f: `SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!F:F,A${r})`,
      },
      { f: `MAX(0,J${r}-L${r})` },
      { f: `IF(M${r}<=0,0,MAX(0,TODAY()-K${r}))` },
      {
        f: `IF(M${r}<=0,"Kapalı",IF(TODAY()>K${r},"Vadesi Geçmiş",IF(K${r}-TODAY()<=7,"Vadesi Yaklaşıyor","Vadeli Normal")))`,
      },
      {
        f: `IF(M${r}<=0,"Kapalı",IF(N${r}=0,"Vadesi Gelmemiş",IF(N${r}<=30,"0-30 Gün",IF(N${r}<=60,"31-60 Gün",IF(N${r}<=90,"61-90 Gün","90+ Gün")))))`,
      },
    ]);
  });

  const wsFatura = XLSX.utils.aoa_to_sheet(faturaRows);
  wsFatura['!cols'] = [
    { wch: 15 },
    { wch: 13 },
    { wch: 22 },
    { wch: 11 },
    { wch: 32 },
    { wch: 38 },
    { wch: 15 },
    { wch: 10 },
    { wch: 14 },
    { wch: 15 },
    { wch: 13 },
    { wch: 17 },
    { wch: 15 },
    { wch: 13 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsFatura, 'Gelir_Gider_Fatura_Kayitlari');

  // ------------------------------------------------------------------
  // 3. Tahsilat_Odeme_Hareketleri
  // ------------------------------------------------------------------
  const tahsilatHeaders = [
    'Islem_No',
    'Islem_Tarihi',
    'Islem_Yonu',
    'Cari_Kodu',
    'Cari_Unvani',
    'Fatura_No',
    'Hesap_Kanali',
    'Tutar',
    'Odeme_Araci',
    'Aciklama',
  ];

  const tahsilatRows: (string | number | { f: string })[][] = [tahsilatHeaders];
  tahsilatlar.forEach((t, idx) => {
    const r = idx + 2;
    tahsilatRows.push([
      t.islemNo,
      t.islemTarihi,
      t.islemYonu,
      t.cariKodu,
      { f: `IFERROR(VLOOKUP(D${r},Cari_Kartlar!A:B,2,FALSE),"Tanımsız")` },
      t.faturaNo,
      t.hesapKanali,
      t.tutar,
      t.odemeAraci,
      t.aciklama,
    ]);
  });

  const wsTahsilat = XLSX.utils.aoa_to_sheet(tahsilatRows);
  wsTahsilat['!cols'] = [
    { wch: 15 },
    { wch: 13 },
    { wch: 18 },
    { wch: 11 },
    { wch: 32 },
    { wch: 16 },
    { wch: 22 },
    { wch: 15 },
    { wch: 18 },
    { wch: 38 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTahsilat, 'Tahsilat_Odeme_Hareketleri');

  // ------------------------------------------------------------------
  // 4. Cari_Ekstre
  // ------------------------------------------------------------------
  const seciliCari =
    cariler.find((c) => c.cariKodu === selectedEkstreCari) ?? cariler[0];
  const ekstreSatirlari = computeCariEkstre(
    seciliCari.cariKodu,
    cariler,
    hesaplananFaturalar,
    tahsilatlar
  );

  const ekstreRows: (string | number | { f: string })[][] = [
    ['KOBİ ÖN MUHASEBE MODELİ — CARİ HESAP EKSTRESİ', '', '', '', '', '', '', '', ''],
    ['Seçili Cari Kodu', seciliCari.cariKodu, 'Cari Ünvanı', { f: `VLOOKUP(B2,Cari_Kartlar!A:B,2,FALSE)` }],
    ['Cari Tipi', { f: `VLOOKUP(B2,Cari_Kartlar!A:C,3,FALSE)` }, 'Standart Vade (Gün)', { f: `VLOOKUP(B2,Cari_Kartlar!A:G,7,FALSE)` }],
    ['Güncel Net Bakiye (TL)', { f: `VLOOKUP(B2,Cari_Kartlar!A:K,11,FALSE)` }, 'Risk Durumu', { f: `VLOOKUP(B2,Cari_Kartlar!A:M,13,FALSE)` }],
    [],
    [
      'Tarih',
      'Belge_No',
      'Kaynak_Sayfa',
      'Islem_Turu',
      'Aciklama',
      'Borc_Tutari',
      'Alacak_Tutari',
      'Yuruyen_Bakiye',
      'Bakiye_Yonu',
    ],
  ];

  ekstreSatirlari.forEach((satir, idx) => {
    const r = idx + 7;
    const yuruyenFormul =
      idx === 0 ? { f: `F${r}-G${r}` } : { f: `H${r - 1}+F${r}-G${r}` };
    ekstreRows.push([
      satir.tarih,
      satir.belgeNo,
      satir.kaynakSayfa,
      satir.islemTuru,
      satir.aciklama,
      satir.borcTutari,
      satir.alacakTutari,
      yuruyenFormul,
      {
        f: `IF(H${r}>0,"Borç (Alacağımız)",IF(H${r}<0,"Alacak (Borcumuz)","Kapalı"))`,
      },
    ]);
  });

  const wsEkstre = XLSX.utils.aoa_to_sheet(ekstreRows);
  wsEkstre['!cols'] = [
    { wch: 13 },
    { wch: 15 },
    { wch: 16 },
    { wch: 24 },
    { wch: 40 },
    { wch: 15 },
    { wch: 15 },
    { wch: 16 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, wsEkstre, 'Cari_Ekstre');

  // ------------------------------------------------------------------
  // 5. Nakit_Akis_Ozeti
  // ------------------------------------------------------------------
  const nakitRows: (string | number | { f: string })[][] = [
    ['KOBİ ÖN MUHASEBE MODELİ — NAKİT AKIŞI, YAŞLANDIRMA VE MUTABAKAT ÖZETİ'],
    ['Hazırlayan', 'Enes Öztürk', 'Model Versiyonu', 'KOBİ & Serbest Hizmet Defteri'],
    [],
    ['1. KASA VE BANKA HESAPLARI ANLIK LİKİDİTE ÖZETİ'],
    ['Hesap_Kanali', 'Hesap_Turu', 'Acilis_Bakiyesi', 'Donem_Giris', 'Donem_Cikis', 'Guncel_Bakiye'],
  ];

  hesapAcilislar.forEach((h, idx) => {
    const r = idx + 6;
    nakitRows.push([
      h.hesapKanali,
      h.hesapTuru,
      h.acilisBakiyesi,
      {
        f: `SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!G:G,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Tahsilat (Giriş)")`,
      },
      {
        f: `SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!G:G,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")`,
      },
      { f: `C${r}+D${r}-E${r}` },
    ]);
  });

  nakitRows.push([
    'TOPLAM KASA + BANKA',
    '',
    { f: 'SUM(C6:C9)' },
    { f: 'SUM(D6:D9)' },
    { f: 'SUM(E6:E9)' },
    { f: 'SUM(F6:F9)' },
  ]);

  nakitRows.push([]);
  nakitRows.push(['2. DÖNEM GELİR / GİDER VE KDV ÖZETİ']);
  nakitRows.push(['Kalem', 'Tutar (TL)']);
  nakitRows.push([
    'Toplam Satış Faturaları (KDV Dahil)',
    { f: 'SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası")' },
  ]);
  nakitRows.push([
    'Toplam Alış / Gider Faturaları (KDV Dahil)',
    { f: 'SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası")' },
  ]);
  nakitRows.push([
    'Hesaplanan KDV (Satışlar)',
    { f: 'SUMIFS(Gelir_Gider_Fatura_Kayitlari!I:I,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası")' },
  ]);
  nakitRows.push([
    'İndirilecek KDV (Alışlar)',
    { f: 'SUMIFS(Gelir_Gider_Fatura_Kayitlari!I:I,Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası")' },
  ]);
  nakitRows.push(['Net Ödenecek / Devreden KDV Farkı', { f: 'B15-B16' }]);

  nakitRows.push([]);
  nakitRows.push(['3. BORÇ / ALACAK YAŞLANDIRMA (AGING) MATRİSİ']);
  nakitRows.push(['Yaslandirma_Dilimi', 'Alacak_Tutari (Satış)', 'Borc_Tutari (Alış)']);
  const dilimler = ['Vadesi Gelmemiş', '0-30 Gün', '31-60 Gün', '61-90 Gün', '90+ Gün'];
  dilimler.forEach((d, idx) => {
    const r = idx + 21;
    nakitRows.push([
      d,
      {
        f: `SUMIFS(Gelir_Gider_Fatura_Kayitlari!M:M,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası",Gelir_Gider_Fatura_Kayitlari!P:P,A${r})`,
      },
      {
        f: `SUMIFS(Gelir_Gider_Fatura_Kayitlari!M:M,Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası",Gelir_Gider_Fatura_Kayitlari!P:P,A${r})`,
      },
    ]);
  });
  nakitRows.push(['TOPLAM AÇIK BAKİYE', { f: 'SUM(B21:B25)' }, { f: 'SUM(C21:C25)' }]);

  nakitRows.push([]);
  nakitRows.push(['4. AY SONU ÇAPRAZ MUTABAKAT KONTROLÜ']);
  nakitRows.push(['Kontrol Adımı', 'Fark (TL)', 'Durum']);
  nakitRows.push([
    'Fatura Ödenen Toplam vs. Fatura Eşleşmeli Tahsilat/Ödeme',
    {
      f: 'SUM(Gelir_Gider_Fatura_Kayitlari!L:L)-SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!F:F,"<>Açılış / Avans")',
    },
    { f: 'IF(ROUND(B30,2)=0,"MUTABIK","FARK VAR")' },
  ]);

  const wsNakit = XLSX.utils.aoa_to_sheet(nakitRows);
  wsNakit['!cols'] = [
    { wch: 44 },
    { wch: 22 },
    { wch: 22 },
    { wch: 16 },
    { wch: 16 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsNakit, 'Nakit_Akis_Ozeti');

  XLSX.writeFile(wb, 'KOBI_On_Muhasebe_Enes_Ozturk.xlsx');
}
