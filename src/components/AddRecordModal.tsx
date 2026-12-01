import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  CariKart,
  CariTipi,
  FaturaKaydi,
  FaturaTuru,
  HesapKanali,
  IslemYonu,
  OdemeAraci,
  TahsilatHareketi,
} from '../types/accounting';

interface AddRecordModalProps {
  mode: 'cari' | 'fatura' | 'tahsilat';
  cariler: CariKart[];
  faturalar: FaturaKaydi[];
  nextCariKodu: string;
  nextFaturaNo: string;
  nextIslemNo: string;
  onClose: () => void;
  onAddCari: (cari: CariKart) => void;
  onAddFatura: (fatura: FaturaKaydi) => void;
  onAddTahsilat: (tahsilat: TahsilatHareketi) => void;
}

export const AddRecordModal: React.FC<AddRecordModalProps> = ({
  mode,
  cariler,
  faturalar,
  nextCariKodu,
  nextFaturaNo,
  nextIslemNo,
  onClose,
  onAddCari,
  onAddFatura,
  onAddTahsilat,
}) => {
  // Cari state
  const [cariKodu, setCariKodu] = useState(nextCariKodu);
  const [cariUnvani, setCariUnvani] = useState('');
  const [cariTipi, setCariTipi] = useState<CariTipi>('Müşteri');
  const [vergiNo, setVergiNo] = useState('');
  const [yetkiliKisi, setYetkiliKisi] = useState('');
  const [iletisim, setIletisim] = useState('');
  const [standartVadeGun, setStandartVadeGun] = useState(30);
  const [acilisBakiyesi, setAcilisBakiyesi] = useState(0);
  const [riskLimiti, setRiskLimiti] = useState(50000);

  // Fatura state
  const [faturaNo, setFaturaNo] = useState(nextFaturaNo);
  const [faturaTarihi, setFaturaTarihi] = useState('2026-12-01');
  const [faturaTuru, setFaturaTuru] = useState<FaturaTuru>('Satış Faturası');
  const [faturaCariKodu, setFaturaCariKodu] = useState(cariler[0]?.cariKodu ?? 'CR-001');
  const [faturaAciklama, setFaturaAciklama] = useState('');
  const [matrah, setMatrah] = useState(15000);
  const [kdvOrani, setKdvOrani] = useState(0.2);

  // Tahsilat state
  const [islemNo, setIslemNo] = useState(nextIslemNo);
  const [islemTarihi, setIslemTarihi] = useState('2026-12-01');
  const [islemYonu, setIslemYonu] = useState<IslemYonu>('Tahsilat (Giriş)');
  const [tahsilatCariKodu, setTahsilatCariKodu] = useState(cariler[0]?.cariKodu ?? 'CR-001');
  const [tahsilatFaturaNo, setTahsilatFaturaNo] = useState(
    faturalar[0]?.faturaNo ?? 'Açılış / Avans'
  );
  const [hesapKanali, setHesapKanali] = useState<HesapKanali>('Garanti BBVA Ticari');
  const [tutar, setTutar] = useState(10000);
  const [odemeAraci, setOdemeAraci] = useState<OdemeAraci>('Havale/EFT');
  const [tahsilatAciklama, setTahsilatAciklama] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'cari') {
      if (!cariUnvani.trim()) return;
      onAddCari({
        cariKodu: cariKodu.trim(),
        cariUnvani: cariUnvani.trim(),
        cariTipi,
        vergiNo: vergiNo.trim() || '1111111111',
        yetkiliKisi: yetkiliKisi.trim() || '-',
        iletisim: iletisim.trim() || '-',
        standartVadeGun: Number(standartVadeGun) || 0,
        acilisBakiyesi: Number(acilisBakiyesi) || 0,
        riskLimiti: Number(riskLimiti) || 0,
      });
    } else if (mode === 'fatura') {
      if (!faturaAciklama.trim() || matrah <= 0) return;
      onAddFatura({
        faturaNo: faturaNo.trim(),
        faturaTarihi,
        faturaTuru,
        cariKodu: faturaCariKodu,
        aciklama: faturaAciklama.trim(),
        matrah: Number(matrah),
        kdvOrani: Number(kdvOrani),
      });
    } else {
      if (tutar <= 0) return;
      onAddTahsilat({
        islemNo: islemNo.trim(),
        islemTarihi,
        islemYonu,
        cariKodu: tahsilatCariKodu,
        faturaNo: tahsilatFaturaNo,
        hesapKanali,
        tutar: Number(tutar),
        odemeAraci,
        aciklama: tahsilatAciklama.trim() || `${tahsilatFaturaNo} işlemi`,
      });
    }
    onClose();
  };

  const title =
    mode === 'cari'
      ? 'Yeni Cari Kart Ekle'
      : mode === 'fatura'
      ? 'Yeni Fatura Kaydı Ekle'
      : 'Yeni Tahsilat / Ödeme Hareketi Ekle';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="modal-title" className="text-base font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
          {mode === 'cari' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Cari Kodu
                  </label>
                  <input
                    type="text"
                    required
                    value={cariKodu}
                    onChange={(e) => setCariKodu(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Cari Tipi
                  </label>
                  <select
                    value={cariTipi}
                    onChange={(e) => setCariTipi(e.target.value as CariTipi)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Müşteri">Müşteri</option>
                    <option value="Tedarikçi">Tedarikçi</option>
                    <option value="Müşteri/Tedarikçi">Müşteri/Tedarikçi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Cari Ünvanı
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Boğaziçi Teknoloji A.Ş."
                  value={cariUnvani}
                  onChange={(e) => setCariUnvani(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Vergi No / TCKN
                  </label>
                  <input
                    type="text"
                    placeholder="10 haneli vergi no"
                    value={vergiNo}
                    onChange={(e) => setVergiNo(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Yetkili Kişi
                  </label>
                  <input
                    type="text"
                    placeholder="Ad Soyad"
                    value={yetkiliKisi}
                    onChange={(e) => setYetkiliKisi(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  İletişim (Telefon · E-posta)
                </label>
                <input
                  type="text"
                  placeholder="0212 ... · finans@firma.com"
                  value={iletisim}
                  onChange={(e) => setIletisim(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Vade (Gün)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={standartVadeGun}
                    onChange={(e) => setStandartVadeGun(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Açılış Bakiye (TL)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={acilisBakiyesi}
                    onChange={(e) => setAcilisBakiyesi(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Risk Limiti (TL)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={riskLimiti}
                    onChange={(e) => setRiskLimiti(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'fatura' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Fatura No
                  </label>
                  <input
                    type="text"
                    required
                    value={faturaNo}
                    onChange={(e) => setFaturaNo(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Fatura Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={faturaTarihi}
                    onChange={(e) => setFaturaTarihi(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Fatura Türü
                  </label>
                  <select
                    value={faturaTuru}
                    onChange={(e) => setFaturaTuru(e.target.value as FaturaTuru)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Satış Faturası">Satış Faturası (Gelir)</option>
                    <option value="Alış / Gider Faturası">Alış / Gider Faturası</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Cari Hesap
                  </label>
                  <select
                    value={faturaCariKodu}
                    onChange={(e) => setFaturaCariKodu(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    {cariler.map((c) => (
                      <option key={c.cariKodu} value={c.cariKodu}>
                        {c.cariKodu} — {c.cariUnvani}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Hizmet / Ürün Açıklaması
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Web Uygulaması Bakım ve Destek Bedeli"
                  value={faturaAciklama}
                  onChange={(e) => setFaturaAciklama(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Matrah (KDV Hariç TL)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step="0.01"
                    value={matrah}
                    onChange={(e) => setMatrah(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    KDV Oranı
                  </label>
                  <select
                    value={kdvOrani}
                    onChange={(e) => setKdvOrani(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value={0.2}>%20</option>
                    <option value={0.1}>%10</option>
                    <option value={0.01}>%1</option>
                    <option value={0}>%0 (İstisna)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {mode === 'tahsilat' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    İşlem No
                  </label>
                  <input
                    type="text"
                    required
                    value={islemNo}
                    onChange={(e) => setIslemNo(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    İşlem Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={islemTarihi}
                    onChange={(e) => setIslemTarihi(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    İşlem Yönü
                  </label>
                  <select
                    value={islemYonu}
                    onChange={(e) => setIslemYonu(e.target.value as IslemYonu)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Tahsilat (Giriş)">Tahsilat (Giriş)</option>
                    <option value="Ödeme (Çıkış)">Ödeme (Çıkış)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Cari Hesap
                  </label>
                  <select
                    value={tahsilatCariKodu}
                    onChange={(e) => setTahsilatCariKodu(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    {cariler.map((c) => (
                      <option key={c.cariKodu} value={c.cariKodu}>
                        {c.cariKodu} — {c.cariUnvani}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Eşleşen Fatura No
                  </label>
                  <select
                    value={tahsilatFaturaNo}
                    onChange={(e) => setTahsilatFaturaNo(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Açılış / Avans">Açılış / Avans</option>
                    {faturalar.map((f) => (
                      <option key={f.faturaNo} value={f.faturaNo}>
                        {f.faturaNo} ({f.cariKodu})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Kasa / Banka Kanalı
                  </label>
                  <select
                    value={hesapKanali}
                    onChange={(e) => setHesapKanali(e.target.value as HesapKanali)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Garanti BBVA Ticari">Garanti BBVA Ticari</option>
                    <option value="İş Bankası Vadesiz">İş Bankası Vadesiz</option>
                    <option value="QNB POS Hesabı">QNB POS Hesabı</option>
                    <option value="Merkez TL Kasa">Merkez TL Kasa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Tutar (TL)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step="0.01"
                    value={tutar}
                    onChange={(e) => setTutar(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Ödeme Aracı
                  </label>
                  <select
                    value={odemeAraci}
                    onChange={(e) => setOdemeAraci(e.target.value as OdemeAraci)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Havale/EFT">Havale/EFT</option>
                    <option value="Nakit">Nakit</option>
                    <option value="Kredi Kartı / POS">Kredi Kartı / POS</option>
                    <option value="Çek/Senet">Çek/Senet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Açıklama
                </label>
                <input
                  type="text"
                  placeholder="Dekont veya makbuz açıklaması"
                  value={tahsilatAciklama}
                  onChange={(e) => setTahsilatAciklama(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-teal-700 focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="rounded bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
            >
              Deftere Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
