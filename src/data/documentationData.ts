export interface SheetColumnSpec {
  col: string;
  alan: string;
  veriTipi: string;
  aciklama: string;
  ornekFormulTR?: string;
  ornekFormulEN?: string;
}

export interface SheetDesignSpec {
  id: string;
  ad: string;
  rol: string;
  ozet: string;
  veriDogrulama: string[];
  sutunlar: SheetColumnSpec[];
}

export interface FormulaGuideItem {
  id: string;
  sayfa: string;
  baslik: string;
  amac: string;
  trFormul: string;
  enFormul: string;
  parametreNotu: string;
}

export const SHEET_DESIGN_SPECS: SheetDesignSpec[] = [
  {
    id: 'Cari_Kartlar',
    ad: '1. Cari_Kartlar',
    rol: 'Ana Veri (Master Data) · Müşteri ve Tedarikçi Sicili',
    ozet:
      'Tüm müşteri ve tedarikçilerin tekil kodla (CR-001 vb.) tanımlandığı, vade gün sayılarının, açılış bakiyelerinin ve risk limitlerinin tutulduğu referans sayfadır. Diğer tüm sayfalar ünvan ve vade gününü DÜŞEYARA ile bu sayfadan çeker.',
    veriDogrulama: [
      'Cari_Kodu (A sütunu): Benzersiz olmalı (Koşullu Biçimlendirme > Yinelenen Değerler ile kontrol).',
      'Cari_Tipi (C sütunu): Liste doğrulaması -> Müşteri;Tedarikçi;Müşteri/Tedarikçi.',
      'Standart_Vade_Gun (G sütunu): Tam sayı >= 0 (ör. 0, 15, 30, 45, 60).',
    ],
    sutunlar: [
      { col: 'A', alan: 'Cari_Kodu', veriTipi: 'Metin (PK)', aciklama: 'Tekil cari kimliği (CR-001)' },
      { col: 'B', alan: 'Cari_Unvani', veriTipi: 'Metin', aciklama: 'Resmi firma veya şahıs adı' },
      { col: 'C', alan: 'Cari_Tipi', veriTipi: 'Liste', aciklama: 'Müşteri / Tedarikçi / Karma' },
      { col: 'D', alan: 'Vergi_No_TCKN', veriTipi: 'Metin', aciklama: '10 veya 11 haneli vergi/TC kimlik no' },
      { col: 'E', alan: 'Yetkili_Kisi', veriTipi: 'Metin', aciklama: 'Finans/muhasebe muhatabı' },
      { col: 'F', alan: 'Telefon_Eposta', veriTipi: 'Metin', aciklama: 'Mutabakat iletişim kanalı' },
      { col: 'G', alan: 'Standart_Vade_Gun', veriTipi: 'Tam Sayı', aciklama: 'Otomatik vade tarihi hesabı için gün' },
      { col: 'H', alan: 'Acilis_Bakiyesi', veriTipi: 'Para (TL)', aciklama: '+ Alacağımız / - Borcumuz devir tutarı' },
      {
        col: 'I',
        alan: 'Toplam_Borc_Hareketi',
        veriTipi: 'Formül (TL)',
        aciklama: 'Satış faturaları + Tedarikçi ödemeleri',
        ornekFormulTR:
          '=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!J:J;Gelir_Gider_Fatura_Kayitlari!D:D;A2;Gelir_Gider_Fatura_Kayitlari!C:C;"Satış Faturası")+ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!D:D;A2;Tahsilat_Odeme_Hareketleri!C:C;"Ödeme (Çıkış)")',
        ornekFormulEN:
          '=SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A2,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A2,Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")',
      },
      {
        col: 'J',
        alan: 'Toplam_Alacak_Hareketi',
        veriTipi: 'Formül (TL)',
        aciklama: 'Alış faturaları + Müşteri tahsilatları',
        ornekFormulTR:
          '=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!J:J;Gelir_Gider_Fatura_Kayitlari!D:D;A2;Gelir_Gider_Fatura_Kayitlari!C:C;"Alış / Gider Faturası")+ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!D:D;A2;Tahsilat_Odeme_Hareketleri!C:C;"Tahsilat (Giriş)")',
        ornekFormulEN:
          '=SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A2,Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A2,Tahsilat_Odeme_Hareketleri!C:C,"Tahsilat (Giriş)")',
      },
      {
        col: 'K',
        alan: 'Guncel_Net_Bakiye',
        veriTipi: 'Formül (TL)',
        aciklama: 'Pozitif: Alacak · Negatif: Borç',
        ornekFormulTR: '=H2+I2-J2',
        ornekFormulEN: '=H2+I2-J2',
      },
      { col: 'L', alan: 'Risk_Limiti', veriTipi: 'Para (TL)', aciklama: 'Müşteri açık hesap kredi limiti' },
      {
        col: 'M',
        alan: 'Risk_Durumu',
        veriTipi: 'Formül',
        aciklama: 'Limit aşımı ve bakiye uyarı etiketi',
        ornekFormulTR: '=EĞER(K2>L2;"Limit Aşımı";EĞER(K2<0;"Tedarikçi Borcu";EĞER(K2=0;"Kapalı";"Normal")))',
        ornekFormulEN: '=IF(K2>L2,"Limit Aşımı",IF(K2<0,"Tedarikçi Borcu",IF(K2=0,"Kapalı","Normal")))',
      },
    ],
  },
  {
    id: 'Gelir_Gider_Fatura_Kayitlari',
    ad: '2. Gelir_Gider_Fatura_Kayitlari',
    rol: 'Tahakkuk Defteri · Kesilen ve Gelen Faturalar',
    ozet:
      'Satış ve alış/gider faturalarının KDV matrahı, KDV tutarı, otomatik vade tarihi, tahsilat eşleşmesi, gecikme günü ve yaşlandırma dilimiyle takip edildiği merkezi işlem sayfasıdır.',
    veriDogrulama: [
      'Fatura_Turu (C sütunu): Satış Faturası;Alış / Gider Faturası.',
      'Cari_Kodu (D sütunu): =Cari_Kartlar!$A$2:$A$200 üzerinden açılır liste.',
      'KDV_Orani (H sütunu): 0,20;0,10;0,01;0,00.',
    ],
    sutunlar: [
      { col: 'A', alan: 'Fatura_No', veriTipi: 'Metin (PK)', aciklama: 'Resmi fatura seri/sıra numarası' },
      { col: 'B', alan: 'Fatura_Tarihi', veriTipi: 'Tarih', aciklama: 'Fatura düzenleme tarihi' },
      { col: 'C', alan: 'Fatura_Turu', veriTipi: 'Liste', aciklama: 'Satış Faturası / Alış-Gider Faturası' },
      { col: 'D', alan: 'Cari_Kodu', veriTipi: 'Liste (FK)', aciklama: 'Cari_Kartlar referansı' },
      {
        col: 'E',
        alan: 'Cari_Unvani',
        veriTipi: 'Formül',
        aciklama: 'Cari_Kartlar sayfasından otomatik gelir',
        ornekFormulTR: '=EĞERHATA(DÜŞEYARA(D2;Cari_Kartlar!A:B;2;YANLIŞ);"Tanımsız")',
        ornekFormulEN: '=IFERROR(VLOOKUP(D2,Cari_Kartlar!A:B,2,FALSE),"Tanımsız")',
      },
      { col: 'F', alan: 'Aciklama_Hizmet', veriTipi: 'Metin', aciklama: 'Hizmet veya malzeme detayı' },
      { col: 'G', alan: 'Matrah_KDV_Haric', veriTipi: 'Para (TL)', aciklama: 'Vergi hariç net tutar' },
      { col: 'H', alan: 'KDV_Orani', veriTipi: 'Yüzde (%)', aciklama: '%20, %10, %1 veya %0' },
      {
        col: 'I',
        alan: 'KDV_Tutari',
        veriTipi: 'Formül (TL)',
        aciklama: 'Matrah x KDV Oranı',
        ornekFormulTR: '=G2*H2',
        ornekFormulEN: '=G2*H2',
      },
      {
        col: 'J',
        alan: 'Genel_Toplam',
        veriTipi: 'Formül (TL)',
        aciklama: 'KDV dahil fatura toplamı',
        ornekFormulTR: '=G2+I2',
        ornekFormulEN: '=G2+I2',
      },
      {
        col: 'K',
        alan: 'Vade_Tarihi',
        veriTipi: 'Formül (Tarih)',
        aciklama: 'Fatura Tarihi + Standart Vade Günü',
        ornekFormulTR: '=B2+DÜŞEYARA(D2;Cari_Kartlar!A:G;7;YANLIŞ)',
        ornekFormulEN: '=B2+VLOOKUP(D2,Cari_Kartlar!A:G,7,FALSE)',
      },
      {
        col: 'L',
        alan: 'Odenen_Tahsil_Edilen',
        veriTipi: 'Formül (TL)',
        aciklama: 'Tahsilat sayfasından Fatura_No ile eşleşen tutar',
        ornekFormulTR: '=ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!F:F;A2)',
        ornekFormulEN: '=SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!F:F,A2)',
      },
      {
        col: 'M',
        alan: 'Kalan_Bakiye',
        veriTipi: 'Formül (TL)',
        aciklama: 'Genel Toplam - Ödenen/Tahsil Edilen',
        ornekFormulTR: '=MAKS(0;J2-L2)',
        ornekFormulEN: '=MAX(0,J2-L2)',
      },
      {
        col: 'N',
        alan: 'Gecikme_Gunu',
        veriTipi: 'Formül (Gün)',
        aciklama: 'Vade geçmişse BUGÜN()-Vade_Tarihi',
        ornekFormulTR: '=EĞER(M2<=0;0;MAKS(0;BUGÜN()-K2))',
        ornekFormulEN: '=IF(M2<=0,0,MAX(0,TODAY()-K2))',
      },
      {
        col: 'O',
        alan: 'Vade_Durumu',
        veriTipi: 'Formül',
        aciklama: 'Kapalı / Vadesi Geçmiş / Yaklaşıyor / Normal',
        ornekFormulTR:
          '=EĞER(M2<=0;"Kapalı";EĞER(BUGÜN()>K2;"Vadesi Geçmiş";EĞER(K2-BUGÜN()<=7;"Vadesi Yaklaşıyor";"Vadeli Normal")))',
        ornekFormulEN:
          '=IF(M2<=0,"Kapalı",IF(TODAY()>K2,"Vadesi Geçmiş",IF(K2-TODAY()<=7,"Vadesi Yaklaşıyor","Vadeli Normal")))',
      },
      {
        col: 'P',
        alan: 'Yaslandirma_Dilimi',
        veriTipi: 'Formül',
        aciklama: '0-30 / 31-60 / 61-90 / 90+ Gün yaşlandırma sınıfı',
        ornekFormulTR:
          '=EĞER(M2<=0;"Kapalı";EĞER(N2=0;"Vadesi Gelmemiş";EĞER(N2<=30;"0-30 Gün";EĞER(N2<=60;"31-60 Gün";EĞER(N2<=90;"61-90 Gün";"90+ Gün")))))',
        ornekFormulEN:
          '=IF(M2<=0,"Kapalı",IF(N2=0,"Vadesi Gelmemiş",IF(N2<=30,"0-30 Gün",IF(N2<=60,"31-60 Gün",IF(N2<=90,"61-90 Gün","90+ Gün")))))',
      },
    ],
  },
  {
    id: 'Tahsilat_Odeme_Hareketleri',
    ad: '3. Tahsilat_Odeme_Hareketleri',
    rol: 'Nakit Hareket Defteri · Kasa, Banka ve POS İşlemleri',
    ozet:
      'Fiili para giriş (Tahsilat) ve para çıkış (Ödeme) hareketlerinin kayıt altına alındığı sayfadır. Fatura_No sütunu üzerinden kısmi veya tam fatura kapamalarını otomatik tetikler.',
    veriDogrulama: [
      'Islem_Yonu (C sütunu): Tahsilat (Giriş);Ödeme (Çıkış).',
      'Hesap_Kanali (G sütunu): Merkez TL Kasa;Garanti BBVA Ticari;İş Bankası Vadesiz;QNB POS Hesabı.',
      'Odeme_Araci (I sütunu): Havale/EFT;Nakit;Kredi Kartı / POS;Çek/Senet.',
    ],
    sutunlar: [
      { col: 'A', alan: 'Islem_No', veriTipi: 'Metin (PK)', aciklama: 'Makbuz veya dekont takip no (THS-2026-001)' },
      { col: 'B', alan: 'Islem_Tarihi', veriTipi: 'Tarih', aciklama: 'Paranın kasaya/bankaya girdiği/çıktığı tarih' },
      { col: 'C', alan: 'Islem_Yonu', veriTipi: 'Liste', aciklama: 'Tahsilat (Giriş) / Ödeme (Çıkış)' },
      { col: 'D', alan: 'Cari_Kodu', veriTipi: 'Liste (FK)', aciklama: 'İlgili cari kodu' },
      {
        col: 'E',
        alan: 'Cari_Unvani',
        veriTipi: 'Formül',
        aciklama: 'Cari_Kartlar sayfasından DÜŞEYARA',
        ornekFormulTR: '=EĞERHATA(DÜŞEYARA(D2;Cari_Kartlar!A:B;2;YANLIŞ);"Tanımsız")',
        ornekFormulEN: '=IFERROR(VLOOKUP(D2,Cari_Kartlar!A:B,2,FALSE),"Tanımsız")',
      },
      { col: 'F', alan: 'Fatura_No', veriTipi: 'Metin', aciklama: 'İlgili fatura no veya "Açılış / Avans"' },
      { col: 'G', alan: 'Hesap_Kanali', veriTipi: 'Liste', aciklama: 'Kasa / Banka / POS kanalı' },
      { col: 'H', alan: 'Tutar', veriTipi: 'Para (TL)', aciklama: 'Ödenen veya tahsil edilen net tutar' },
      { col: 'I', alan: 'Odeme_Araci', veriTipi: 'Liste', aciklama: 'Havale/EFT, Nakit, POS, Çek' },
      { col: 'J', alan: 'Aciklama', veriTipi: 'Metin', aciklama: 'Dekont/makbuz açıklaması' },
    ],
  },
  {
    id: 'Cari_Ekstre',
    ad: '4. Cari_Ekstre',
    rol: 'Mutabakat Raporu · Tekil Cari Hesap Hareket Dökümü',
    ozet:
      'Üst hücreden seçilen tek bir Cari_Kodu için açılış bakiyesini, tarih sırasıyla tüm faturaları (Borç/Alacak), tüm tahsilat/ödemeleri ve yürüyen bakiyeyi (Running Balance) listeleyen mutabakat sayfasıdır.',
    veriDogrulama: [
      'Parametre Hücresi (B2): Cari_Kartlar!$A$2:$A$200 üzerinden açılır liste.',
      'Excel 365 kullanıcıları için FİLTRE (FILTER) ve SIRALA (SORT); eski sürümler için Power Query veya yardımcı indeks sütunu ile dinamik aktarım.',
    ],
    sutunlar: [
      { col: 'A', alan: 'Tarih', veriTipi: 'Tarih', aciklama: 'İşlem veya fatura tarihi (artan sıralı)' },
      { col: 'B', alan: 'Belge_No', veriTipi: 'Metin', aciklama: 'Fatura veya Tahsilat/Ödeme belge no' },
      { col: 'C', alan: 'Kaynak_Sayfa', veriTipi: 'Metin', aciklama: 'Açılış / Fatura / Tahsilat' },
      { col: 'D', alan: 'Islem_Turu', veriTipi: 'Metin', aciklama: 'Satış, Alış, Havale/EFT vb.' },
      { col: 'E', alan: 'Aciklama', veriTipi: 'Metin', aciklama: 'İşlem detayı' },
      { col: 'F', alan: 'Borc_Tutari', veriTipi: 'Para (TL)', aciklama: 'Satış faturaları ve tedarikçiye ödemeler' },
      { col: 'G', alan: 'Alacak_Tutari', veriTipi: 'Para (TL)', aciklama: 'Alış faturaları ve müşteriden tahsilatlar' },
      {
        col: 'H',
        alan: 'Yuruyen_Bakiye',
        veriTipi: 'Formül (TL)',
        aciklama: 'Kümülatif satır bakiyesi',
        ornekFormulTR: '=H7+F8-G8',
        ornekFormulEN: '=H7+F8-G8',
      },
      {
        col: 'I',
        alan: 'Bakiye_Yonu',
        veriTipi: 'Formül',
        aciklama: 'Borç (Alacağımız) / Alacak (Borcumuz) / Kapalı',
        ornekFormulTR: '=EĞER(H8>0;"Borç (Alacağımız)";EĞER(H8<0;"Alacak (Borcumuz)";"Kapalı"))',
        ornekFormulEN: '=IF(H8>0,"Borç (Alacağımız)",IF(H8<0,"Alacak (Borcumuz)","Kapalı"))',
      },
    ],
  },
  {
    id: 'Nakit_Akis_Ozeti',
    ad: '5. Nakit_Akis_Ozeti',
    rol: 'Yönetici Panosu · Kasa/Banka, Yaşlandırma ve Mutabakat',
    ozet:
      'İşletmenin anlık nakit likiditesini, dönem gelir/gider dengesini, hesaplanan-indirilecek KDV farkını, gecikmiş alacak/borç yaşlandırma tablosunu ve ay sonu çapraz mutabakat kontrollerini tek ekranda sunar.',
    veriDogrulama: [
      'Tamamı formüllerle beslenen salt-okunur özet rapor sayfasıdır (yalnızca Kasa/Banka açılış bakiyeleri elle girilir).',
    ],
    sutunlar: [
      {
        col: 'B-F',
        alan: 'Kasa_Banka_Tablosu',
        veriTipi: 'Formül (TL)',
        aciklama: 'Hesap bazlı Açılış + Giriş - Çıkış = Güncel Bakiye',
        ornekFormulTR:
          '=B5+ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!G:G;A5;Tahsilat_Odeme_Hareketleri!C:C;"Tahsilat (Giriş)")-ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!G:G;A5;Tahsilat_Odeme_Hareketleri!C:C;"Ödeme (Çıkış)")',
        ornekFormulEN:
          '=B5+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!G:G,A5,Tahsilat_Odeme_Hareketleri!C:C,"Tahsilat (Giriş)")-SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!G:G,A5,Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")',
      },
      {
        col: 'B-E',
        alan: 'Yaslandirma_Matrisi',
        veriTipi: 'Formül (TL)',
        aciklama: '0-30 / 31-60 / 61-90 / 90+ Gün Alacak ve Borç tutarları',
        ornekFormulTR:
          '=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!M:M;Gelir_Gider_Fatura_Kayitlari!C:C;"Satış Faturası";Gelir_Gider_Fatura_Kayitlari!P:P;A16)',
        ornekFormulEN:
          '=SUMIFS(Gelir_Gider_Fatura_Kayitlari!M:M,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası",Gelir_Gider_Fatura_Kayitlari!P:P,A16)',
      },
    ],
  },
];

export const FORMULA_GUIDE_ITEMS: FormulaGuideItem[] = [
  {
    id: 'f-kdv',
    sayfa: 'Gelir_Gider_Fatura_Kayitlari',
    baslik: 'KDV Tutarı ve Genel Toplam Hesabı',
    amac: 'Matrah ve KDV oranından kuruş hassasiyetli vergi dahil fatura toplamını üretir.',
    trFormul: '=YUVARLA(G2*H2;2)   ve   =G2+I2',
    enFormul: '=ROUND(G2*H2,2)   ve   =G2+I2',
    parametreNotu: 'G2: KDV Hariç Matrah · H2: KDV Oranı (%20, %10, %0) · I2: KDV Tutarı',
  },
  {
    id: 'f-vade',
    sayfa: 'Gelir_Gider_Fatura_Kayitlari',
    baslik: 'Cari Karta Göre Otomatik Vade Tarihi',
    amac: 'Cari_Kartlar sayfasındaki standart vade gününü çekerek fatura tarihine ekler.',
    trFormul: '=B2+DÜŞEYARA(D2;Cari_Kartlar!$A:$G;7;YANLIŞ)',
    enFormul: '=B2+VLOOKUP(D2,Cari_Kartlar!$A:$G,7,FALSE)',
    parametreNotu: 'B2: Fatura Tarihi · D2: Cari Kodu · 7. Sütun: Standart_Vade_Gun',
  },
  {
    id: 'f-odenen',
    sayfa: 'Gelir_Gider_Fatura_Kayitlari',
    baslik: 'Kısmi Tahsilat / Ödeme Eşleştirmesi',
    amac: 'Tek bir faturaya ait parçalı tahsilat veya ödemeleri Fatura_No bazında toplar.',
    trFormul: '=ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!$H:$H;Tahsilat_Odeme_Hareketleri!$F:$F;A2)',
    enFormul: '=SUMIFS(Tahsilat_Odeme_Hareketleri!$H:$H,Tahsilat_Odeme_Hareketleri!$F:$F,A2)',
    parametreNotu: 'H: İşlem Tutarı · F: Fatura No · A2: İlgili Fatura Numarası',
  },
  {
    id: 'f-durum',
    sayfa: 'Gelir_Gider_Fatura_Kayitlari',
    baslik: 'Dinamik Vade Durumu ve Gecikme Günü',
    amac: 'Kalan bakiye 0 değilse vade tarihini sistem tarihiyle kıyaslayıp gecikme uyarısı verir.',
    trFormul:
      '=EĞER(M2<=0;"Kapalı";EĞER(BUGÜN()>K2;"Vadesi Geçmiş";EĞER(K2-BUGÜN()<=7;"Vadesi Yaklaşıyor";"Vadeli Normal")))',
    enFormul:
      '=IF(M2<=0,"Kapalı",IF(TODAY()>K2,"Vadesi Geçmiş",IF(K2-TODAY()<=7,"Vadesi Yaklaşıyor","Vadeli Normal")))',
    parametreNotu: 'M2: Kalan Bakiye · K2: Vade Tarihi · 7 gün: Erken uyarı eşiği',
  },
  {
    id: 'f-yas',
    sayfa: 'Gelir_Gider_Fatura_Kayitlari',
    baslik: 'Borç / Alacak Yaşlandırma (Aging) Sınıflandırması',
    amac: 'Açık faturaları gecikme gününe göre 0-30, 31-60, 61-90 ve 90+ Gün kovalarına ayırır.',
    trFormul:
      '=EĞER(M2<=0;"Kapalı";EĞER(N2=0;"Vadesi Gelmemiş";EĞER(N2<=30;"0-30 Gün";EĞER(N2<=60;"31-60 Gün";EĞER(N2<=90;"61-90 Gün";"90+ Gün")))))',
    enFormul:
      '=IF(M2<=0,"Kapalı",IF(N2=0,"Vadesi Gelmemiş",IF(N2<=30,"0-30 Gün",IF(N2<=60,"31-60 Gün",IF(N2<=90,"61-90 Gün","90+ Gün")))))',
    parametreNotu: 'N2: Gecikme_Gunu = EĞER(M2<=0;0;MAKS(0;BUGÜN()-K2))',
  },
  {
    id: 'f-cari-bakiye',
    sayfa: 'Cari_Kartlar',
    baslik: 'Cari Güncel Net Bakiye (Borç - Alacak Kuralı)',
    amac: 'Açılış bakiyesi + Satış faturaları + Ödemeler eksi Alış faturaları ve Tahsilatlar.',
    trFormul: '=H2+I2-J2',
    enFormul: '=H2+I2-J2',
    parametreNotu: 'Pozitif sonuç Müşteriden Alacağımızı, Negatif sonuç Tedarikçiye Borcumuzu gösterir.',
  },
  {
    id: 'f-ekstre',
    sayfa: 'Cari_Ekstre',
    baslik: 'Yürüyen Bakiye (Running Balance) Formülü',
    amac: 'Ekstrenin her satırında kümülatif borç/alacak bakiyesini günceller.',
    trFormul: '=H7+F8-G8',
    enFormul: '=H7+F8-G8',
    parametreNotu: 'H7: Önceki Satır Bakiyesi · F8: Satır Borç Tutarı · G8: Satır Alacak Tutarı',
  },
];

export const LINKEDIN_CONTENT = {
  baslik: 'KOBİ ve Serbest Hizmet Sağlayıcıları İçin Excel Ön Muhasebe, Cari Takip ve Nakit Akışı Modeli',
  kisaOzet:
    'Küçük işletmeler ve serbest çalışanlar için müşteri/tedarikçi cari hesaplarını, KDV dahil fatura tahakkuklarını, parçalı tahsilat/ödemeleri, kasa-banka likiditesini ve 0-30/31-60/61-90/90+ gün vade yaşlandırma analizini tek bir ilişkisel Excel mimarisinde birleştiren uçtan uca ön muhasebe takip modeli geliştirdim.',
  detayliMetin: `KOBİ ve Serbest Hizmet Sağlayıcıları İçin Excel Ön Muhasebe, Cari Takip ve Nakit Akışı Modeli

Küçük ölçekli işletmelerde ve freelance hizmet süreçlerinde en sık karşılaşılan finansal sorun; kesilen faturalar ile fiili kasa/banka tahsilatlarının kopuk izlenmesi, vadesi geçen alacakların geç fark edilmesi ve ay sonu cari mutabakatlarının manuel hatalara açık kalmasıdır. Bu problemi çözmek amacıyla Microsoft Excel üzerinde ilişkisel veri tabanı mantığıyla çalışan 5 katmanlı bir Ön Muhasebe ve Nakit Akışı Modeli tasarladım.

Model Mimarisi ve Teknik Kazanımlar:
• Cari_Kartlar (Master Data): Tekil Cari_Kodu anahtarı üzerinden müşteri/tedarikçi tanımları, standart vade günleri, kredi risk limitleri ve ÇOKETOPLA (SUMIFS) tabanlı dinamik net bakiye hesaplaması.
• Gelir_Gider_Fatura_Kayitlari: DÜŞEYARA (VLOOKUP) ile otomatik vade tarihi üretimi, KDV matrah/tutar ayrıştırması, parçalı tahsilat eşleştirmesi ve BUGÜN() (TODAY) fonksiyonuna bağlı dinamik gecikme uyarı mekanizması.
• Tahsilat_Odeme_Hareketleri: Merkez Kasa, Ticari Banka ve POS kanallarına göre nakit giriş/çıkış takibi ve fatura bazlı kapama entegrasyonu.
• Cari_Ekstre: Seçili cari için açılış devrinden dönem sonuna kadar tarih sıralı hareket dökümü ve kümülatif yürüyen bakiye (Running Balance) mutabakat çıktısı.
• Nakit_Akis_Ozeti: Kasa/Banka likidite durumu, Hesaplanan-İndirilecek KDV dengesi, 0-30 / 31-60 / 61-90 / 90+ Gün Borç-Alacak Yaşlandırma Matrisi ve sıfır fark hedefli Ay Sonu Çapraz Mutabakat Kontrol Paneli.

Bilgisayar Programcılığı altyapımdan gelen veri bütünlüğü (Primary/Foreign Key ilişkileri, veri doğrulama kuralları ve çapraz tutarlılık testleri) yaklaşımını finansal süreçlere uyarlayarak, ek yazılım maliyeti olmadan doğrudan iş hayatında kullanılabilecek denetlenebilir bir finansal takip sistemi ortaya çıkardım.`,
  anahtarBeceriler: [
    'Ön Muhasebe Süreçleri',
    'Microsoft Excel (ÇOKETOPLA / DÜŞEYARA / İleri Formüller)',
    'Nakit Akışı Yönetimi',
    'Cari Hesap & Mutabakat',
    'Alacak Yaşlandırma (Aging)',
    'Finansal Raporlama & Veri Modelleme',
  ],
};
