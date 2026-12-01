<div align="center">

<img src="docs/01-kapak.png" alt="KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ — Enes Öztürk imzalı kapak" width="100%">

# KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ

**Beş sayfalı ilişkisel ön muhasebe defteri: cari kartlar, fatura tahakkuku, tahsilat hareketleri, cari ekstre ve nakit akışı özeti.**

[![Doğrulama](https://img.shields.io/badge/Do%C4%9Frulama-lint%20%2B%20build%20ge%C3%A7ti-2EA043?style=for-the-badge)](https://github.com/EnesBinMalik/kobi-muhasebe-cari-nakit-akisi-modeli)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=for-the-badge)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6-3178C6?logo=typescript&logoColor=white&style=for-the-badge)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=for-the-badge)](https://vite.dev/)

[![Durum](https://img.shields.io/badge/Durum-Tamamland%C4%B1-2EA043?style=for-the-badge)](https://github.com/EnesBinMalik/kobi-muhasebe-cari-nakit-akisi-modeli)
[![Lisans](https://img.shields.io/badge/Lisans-T%C3%BCm%20Haklar%20Sakl%C4%B1%C4%9F%C4%B1-6E7681?style=for-the-badge)](https://github.com/EnesBinMalik/kobi-muhasebe-cari-nakit-akisi-modeli)

<img src="docs/rozet-enes-ozturk.png" alt="Enes Öztürk mührü" width="100%">

</div>

---

## Hakkında

**KOBİ Ön Muhasebe, Cari ve Nakit Akışı Takip Modeli**, küçük işletmeler ve serbest hizmet verenler için tasarlanmış beş sayfalı bir defter mimarisinin tarayıcı karşılığıdır. `Cari_Kartlar` ana veri sayfası; `Gelir_Gider_Fatura_Kayitlari` tahakkuk katmanı; `Tahsilat_Odeme_Hareketleri` nakit hareket defteri; `Cari_Ekstre` tek cari için yürüyen bakiye görünümü; `Nakit_Akis_Ozeti` ise yönetici likidite ve yaşlandırma özetidir.

Modelin gücü sayfa sayısında değil, çapraz bağlantılarındadır: cari bakiyesi satış/alış faturaları ve tahsilat/ödeme hareketlerinden türetilir; fatura kalan bakiyesi eşleşen hareketlerden hesaplanır; vade durumu ve yaşlandırma kovları kullanıcı tarafından değiştirilebilen referans tarihe göre güncellenir. Hesaplamaların tamamı saf TypeScript fonksiyonlarında yapılır; formül metinleri görüntülenir, kopyalanır ve indirilen `.xlsx` dosyasına İngilizce formül olarak yazılır.

> Bu uygulamanın tasarımı ve mimarisi **Enes Öztürk**'e aittir.

---

## Öne çıkan yetenekler

| Yetenek | Teknik karşılık |
| --- | --- |
| **5 ilişkili sayfa** | Cari, fatura, hareket, ekstre ve nakit akışı tek veri modelinde. |
| **Canlı cari bakiye** | Açılış + borç − alacak; limit aşımı ve tedarikçi borcu durumları. |
| **Fatura tahakkuku** | KDV yuvarlama, vade tarihi, ödenen tutar ve kalan bakiye. |
| **Yaşlandırma analizi** | Vadesi gelmemiş, 0-30, 31-60, 61-90 ve 90+ gün kovları. |
| **Cari ekstre** | Seçili cari için açılış satırı, olay birleşimi ve yürüyen bakiye. |
| **Kasa ve banka** | Dört kanal; toplam likidite ₺384.300,00. |
| **Ay sonu mutabakat** | İki çapraz test ve altı adımlı kontrol listesi. |
| **Risk uyarıları** | Limit aşan cari ve 60 günden fazla gecikmiş kritik faturalar. |
| **TR/EN formül rehberi** | ÇOKETOPLA/SUMIFS ve EĞER/IF karşılıkları, kopyalanabilir formüller. |
| **.xlsx dışa aktarım** | Beş sayfalı çalışma kitabı, İngilizce formül hücreleri ve sütun genişlikleri. |
| **Kayıt ekleme** | Cari kart, fatura ve tahsilat/ödeme için modal formlar. |

---

## Veri ve sayfa modeli

| Varlık / sayfa | Öğe | Anahtar / aralık | Açıklama |
| --- | --- | --- | --- |
| `Cari_Kartlar` | 13 | A–M | Ana veri: kod, ünvan, tip, vade, açılış, net bakiye, risk limiti. |
| `Gelir_Gider_Fatura_Kayitlari` | 16 | A–P | Tahakkuk: matrah, KDV, genel toplam, vade, ödenen, kalan, gecikme. |
| `Tahsilat_Odeme_Hareketleri` | 10 | A–J | Nakit hareket: yön, eşleşen fatura, kanal, tutar, araç. |
| `Cari_Ekstre` | 9 | A–I | Tek cari mutabakat; yürüyen bakiye ve bakiye yönü. |
| `Nakit_Akis_Ozeti` | — | B15–B30 | Likidite, dönem KDV dengesi, yaşlandırma ve çapraz kontrol. |

---

## Hesaplama ve uygulama katmanı

| Katman | Uygulama |
| --- | --- |
| **`computeFaturalar`** | KDV'yi iki haneye yuvarlar; vadeyi fatura tarihi + cari vade günü olarak üretir. |
| **`computeTahsilatlar`** | Fatura numarası eşleşmesini ve kanal bilgisini taşır. |
| **`computeCariKartlar`** | Satış/alış faturaları ile tahsilat/ödeme hareketlerinden net bakiyeyi kurar. |
| **`computeCariEkstre`** | Açılış satırı `2026-07-01 / DEVİR-001`, tarih sıralı olaylar, ±0,005 eşik. |
| **`computeKasaBankaOzeti`** | Giriş, çıkış ve güncel likidite toplamları. |
| **`computeYaslandirmaTablosu`** | Referans tarihe göre borç/alacak yaşlandırma kovları. |
| **`excelExport.ts`** | `XLSX.utils.book_new()` ile beş sayfa; formüller `{f: ...}` hücrelerinde. |

---

## Görsel seti — beş ayrı gerçek arayüz karesi

Çalışan uygulamanın beş farklı ekran durumundan alınan gerçek kareler:

### 1. Cari kartlar

`docs/01-kapak.png` — A–M ızgarası, KPI şeridi, formül çubuğu ve `K2 =H2+I2-J2` incelemesi.

<img src="docs/01-kapak.png" alt="KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ — Cari kartlar, Enes Öztürk imzalı gerçek arayüz karesi" width="100%">

### 2. Vadesi geçmiş faturalar

`docs/02-kapak.png` — Fatura sayfası, `Vadesi Geçmiş` filtresi ve yaşlandırma sütunları.

<img src="docs/02-kapak.png" alt="KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ — Vadesi geçmiş faturalar, Enes Öztürk imzalı gerçek arayüz karesi" width="100%">

### 3. Nakit akışı özeti

`docs/03-kapak.png` — Kasa/banka/POS likidite tablosu ve borç-alacak yaşlandırma matrisi.

<img src="docs/03-kapak.png" alt="KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ — Nakit akışı özeti, Enes Öztürk imzalı gerçek arayüz karesi" width="100%">

### 4. Ay sonu mutabakat

`docs/04-kapak.png` — Kontrol A ve B kartları, risk uyarıları ve altı adımlı kontrol listesi.

<img src="docs/04-kapak.png" alt="KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ — Ay sonu mutabakat, Enes Öztürk imzalı gerçek arayüz karesi" width="100%">

### 5. Formül ve mimari

`docs/05-kapak.png` — Türkçe formül rehberi, beş sayfa tasarımı ve yaşlandırma matrisi.

<img src="docs/05-kapak.png" alt="KOBİ ÖN MUHASEBE CARİ VE NAKİT AKIŞI MODELİ — Formül ve mimari, Enes Öztürk imzalı gerçek arayüz karesi" width="100%">

---

## Kurulum

**Gereksinimler:** Node.js 20+ ve modern bir tarayıcı.

```bash
git clone https://github.com/EnesBinMalik/kobi-muhasebe-cari-nakit-akisi-modeli.git
cd kobi-muhasebe-cari-nakit-akisi-modeli
npm install
npm run dev
```

`npm install` ardından `npm run dev` uygulamayı `http://localhost:3000` adresinde açar. Varsayılan referans tarihi `2026-12-01` olup araç çubuğundaki tarih alanından değiştirilebilir. `Excel (.xlsx) İndir` düğmesi `KOBI_On_Muhasebe_Enes_Ozturk.xlsx` dosyasını üretir; dosyadaki formüller İngilizcedir ve önbellekli sonuç değeri taşımaz, bu nedenle bazı görüntüleyiciler hesaplama yapana kadar boş gösterebilir. `.env.example` yalnızca kaynak AI Studio şablonundan kalan isteğe bağlı bir referans dosyasıdır; çalışma zamanında API anahtarı gerekmez ve bu depoda gerçek anahtar yoktur.

Diğer komutlar:

```bash
npm run lint      # TypeScript tip kontrolü (tsc --noEmit)
npm run build     # Üretim derlemesi (dist/)
npm run preview   # Derlemeyi yerelde önizle
```

---

## Teknik mimari

```text
Enes Öztürk / KOBİ Ön Muhasebe
        │
        ▼
[ React 19 + TypeScript + Vite 8 ] ─► App.tsx ─► 4 bölüm / 5 sayfa
        │
        ├──► initialData ─► 8 cari · 12 fatura · 10 hareket · 4 kanal
        ├──► calculations ─► bakiye · KDV · vade · ekstre · yaşlandırma
        ├──► WorkbookView ─► formül çubuğu · filtreler · 5 sekme
        ├──► ReconciliationView ─► Kontrol A / B · 6 adımlı liste
        └──► excelExport ──► 5 sayfalı .xlsx · İngilizce formüller
```

### Kaynak dosya haritası

```text
src/App.tsx                       Durum merkezi, dört bölüm, kalıcılık ve dışa aktarım
src/types/accounting.ts           Domain ve hesaplanmış tip sözleşmeleri
src/data/initialData.ts           Örnek cari/fatura/hareket ve kontrol maddeleri
src/data/documentationData.ts     Sayfa tasarımları, formül rehberi, LinkedIn metinleri
src/utils/calculations.ts         Saf hesaplama katmanı ve biçimlendiriciler
src/utils/excelExport.ts          Beş sayfalı .xlsx üretimi
src/components/WorkbookView.tsx   KPI şeridi, araç çubuğu ve beş sayfa renderer'ı
src/components/ReconciliationView.tsx    İki çapraz test ve risk paneli
src/components/ArchitectureGuideView.tsx Formül ve sayfa mimarisi rehberi
src/components/LinkedinAssignmentView.tsx Portföy sunum paketi
src/components/AddRecordModal.tsx Yeni kayıt formları
```

---

## Doğrulama

`npm run lint` ve `npm run build` bu depoda başarıyla çalıştırıldı: **Doğrulama: lint + build geçti** — TypeScript 0 hata, Vite üretim derlemesi 0 hata.

Beş ham kare çalışan uygulamadan alındı, altı PNG doğrulandı; tarayıcı `pageerror` sayısı **0**. Depoda gizli anahtar veya GitHub Actions iş akışı yoktur.

---

## İmza

<div align="center">

[![Geliştirici](https://img.shields.io/badge/Geli%C5%9Ftirici-Enes%20%C3%96zt%C3%BCrk-D4AF37?style=for-the-badge&logo=github&logoColor=white)](https://github.com/EnesBinMalik)

**Bu kod ve beş görsel Enes Öztürk'e aittir.**

© 2026 Enes Öztürk — Tüm hakları saklıdır.

</div>
