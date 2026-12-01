export type CariTipi = 'Müşteri' | 'Tedarikçi' | 'Müşteri/Tedarikçi';

export type FaturaTuru = 'Satış Faturası' | 'Alış / Gider Faturası';

export type IslemYonu = 'Tahsilat (Giriş)' | 'Ödeme (Çıkış)';

export type HesapKanali =
  | 'Merkez TL Kasa'
  | 'Garanti BBVA Ticari'
  | 'İş Bankası Vadesiz'
  | 'QNB POS Hesabı';

export type OdemeAraci = 'Havale/EFT' | 'Nakit' | 'Kredi Kartı / POS' | 'Çek/Senet';

export type VadeDurumu =
  | 'Kapalı'
  | 'Vadesi Geçmiş'
  | 'Vadesi Yaklaşıyor'
  | 'Vadeli Normal';

export type YaslandirmaDilimi =
  | 'Kapalı'
  | 'Vadesi Gelmemiş'
  | '0-30 Gün'
  | '31-60 Gün'
  | '61-90 Gün'
  | '90+ Gün';

export type SheetId =
  | 'Cari_Kartlar'
  | 'Gelir_Gider_Fatura_Kayitlari'
  | 'Tahsilat_Odeme_Hareketleri'
  | 'Cari_Ekstre'
  | 'Nakit_Akis_Ozeti';

export type FormulaLang = 'TR' | 'EN';

export type AppSection =
  | 'workbook'
  | 'architecture'
  | 'reconciliation'
  | 'linkedin';

export interface CariKart {
  cariKodu: string;
  cariUnvani: string;
  cariTipi: CariTipi;
  vergiNo: string;
  yetkiliKisi: string;
  iletisim: string;
  standartVadeGun: number;
  acilisBakiyesi: number; // +: Bize borçlu (Alacağımız), -: Biz borçluyuz (Borcumuz)
  riskLimiti: number;
}

export interface FaturaKaydi {
  faturaNo: string;
  faturaTarihi: string; // YYYY-MM-DD
  faturaTuru: FaturaTuru;
  cariKodu: string;
  aciklama: string;
  matrah: number;
  kdvOrani: number; // 0.20, 0.10, 0
}

export interface TahsilatHareketi {
  islemNo: string;
  islemTarihi: string; // YYYY-MM-DD
  islemYonu: IslemYonu;
  cariKodu: string;
  faturaNo: string; // Fatura No veya "Açılış / Avans"
  hesapKanali: HesapKanali;
  tutar: number;
  odemeAraci: OdemeAraci;
  aciklama: string;
}

export interface HesapAcilisBakiyesi {
  hesapKanali: HesapKanali;
  hesapTuru: 'Kasa' | 'Banka' | 'POS';
  acilisBakiyesi: number;
}

export interface HesaplananCariKart extends CariKart {
  toplamBorcHareketi: number;
  toplamAlacakHareketi: number;
  guncelNetBakiye: number;
  riskDurumu: 'Limit Aşımı' | 'Tedarikçi Borcu' | 'Kapalı' | 'Normal';
}

export interface HesaplananFatura extends FaturaKaydi {
  cariUnvani: string;
  kdvTutari: number;
  genelToplam: number;
  vadeTarihi: string;
  odenenTahsilEdilen: number;
  kalanBakiye: number;
  gecikmeGunu: number;
  vadeDurumu: VadeDurumu;
  yaslandirmaDilimi: YaslandirmaDilimi;
}

export interface HesaplananTahsilat extends TahsilatHareketi {
  cariUnvani: string;
}

export interface EkstreSatiri {
  tarih: string;
  belgeNo: string;
  kaynakSayfa: 'Açılış' | 'Fatura' | 'Tahsilat/Ödeme';
  islemTuru: string;
  aciklama: string;
  borcTutari: number;
  alacakTutari: number;
  yuruyenBakiye: number;
  bakiyeYonu: 'Borç (Alacağımız)' | 'Alacak (Borcumuz)' | 'Kapalı';
}

export interface KasaBankaOzeti {
  hesapKanali: HesapKanali;
  hesapTuru: 'Kasa' | 'Banka' | 'POS';
  acilisBakiyesi: number;
  toplamGiris: number;
  toplamCikis: number;
  guncelBakiye: number;
}

export interface YaslandirmaSatiri {
  dilim: Exclude<YaslandirmaDilimi, 'Kapalı'>;
  alacakTutari: number;
  alacakFaturaAdedi: number;
  borcTutari: number;
  borcFaturaAdedi: number;
}

export interface MonthEndCheckItem {
  id: string;
  adimNo: string;
  kategori: string;
  baslik: string;
  aciklama: string;
  excelKontrolFormulu: string;
  tamamlandi: boolean;
}
