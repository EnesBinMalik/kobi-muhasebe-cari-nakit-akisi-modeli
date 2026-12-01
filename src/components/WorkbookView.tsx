import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  EkstreSatiri,
  FormulaLang,
  HesaplananCariKart,
  HesaplananFatura,
  HesaplananTahsilat,
  KasaBankaOzeti,
  SheetId,
  YaslandirmaSatiri,
} from '../types/accounting';
import { formatDateTR, formatTL } from '../utils/calculations';

interface WorkbookViewProps {
  activeSheet: SheetId;
  onSelectSheet: (sheet: SheetId) => void;
  formulaLang: FormulaLang;
  onChangeFormulaLang: (lang: FormulaLang) => void;
  referenceDate: string;
  onChangeReferenceDate: (date: string) => void;
  cariler: HesaplananCariKart[];
  faturalar: HesaplananFatura[];
  tahsilatlar: HesaplananTahsilat[];
  ekstreSatirlari: EkstreSatiri[];
  selectedEkstreCari: string;
  onSelectEkstreCari: (cariKodu: string) => void;
  kasaBankaOzet: KasaBankaOzeti[];
  yaslandirma: YaslandirmaSatiri[];
  onOpenAddModal: (mode: 'cari' | 'fatura' | 'tahsilat') => void;
  onResetSampleData: () => void;
}

interface SelectedCellInfo {
  coord: string;
  formulaTR: string;
  formulaEN: string;
  displayValue: string;
}

const SHEETS: { id: SheetId; label: string }[] = [
  { id: 'Cari_Kartlar', label: 'Cari_Kartlar' },
  { id: 'Gelir_Gider_Fatura_Kayitlari', label: 'Gelir_Gider_Fatura_Kayitlari' },
  { id: 'Tahsilat_Odeme_Hareketleri', label: 'Tahsilat_Odeme_Hareketleri' },
  { id: 'Cari_Ekstre', label: 'Cari_Ekstre' },
  { id: 'Nakit_Akis_Ozeti', label: 'Nakit_Akis_Ozeti' },
];

export const WorkbookView: React.FC<WorkbookViewProps> = ({
  activeSheet,
  onSelectSheet,
  formulaLang,
  onChangeFormulaLang,
  referenceDate,
  onChangeReferenceDate,
  cariler,
  faturalar,
  tahsilatlar,
  ekstreSatirlari,
  selectedEkstreCari,
  onSelectEkstreCari,
  kasaBankaOzet,
  yaslandirma,
  onOpenAddModal,
  onResetSampleData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [faturaFilter, setFaturaFilter] = useState<'hepsi' | 'gecikmis' | 'acik' | 'kapali'>('hepsi');
  const [cariFilter, setCariFilter] = useState<'hepsi' | 'Müşteri' | 'Tedarikçi'>('hepsi');
  const [copiedFormula, setCopiedFormula] = useState(false);

  const [selectedCell, setSelectedCell] = useState<SelectedCellInfo>({
    coord: 'I2',
    formulaTR:
      '=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!J:J;Gelir_Gider_Fatura_Kayitlari!D:D;A2;Gelir_Gider_Fatura_Kayitlari!C:C;"Satış Faturası")+ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!D:D;A2;Tahsilat_Odeme_Hareketleri!C:C;"Ödeme (Çıkış)")',
    formulaEN:
      '=SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A2,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A2,Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")',
    displayValue: 'Dinamik Borç Hareketi',
  });

  const handleCopyFormula = async () => {
    const text = formulaLang === 'TR' ? selectedCell.formulaTR : selectedCell.formulaEN;
    await navigator.clipboard.writeText(text);
    setCopiedFormula(true);
    setTimeout(() => setCopiedFormula(false), 1800);
  };

  const filteredCariler = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cariler.filter((c) => {
      const matchType = cariFilter === 'hepsi' || c.cariTipi.includes(cariFilter);
      const matchQuery =
        !q ||
        c.cariKodu.toLowerCase().includes(q) ||
        c.cariUnvani.toLowerCase().includes(q) ||
        c.yetkiliKisi.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [cariler, cariFilter, searchQuery]);

  const filteredFaturalar = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faturalar.filter((f) => {
      const matchStatus =
        faturaFilter === 'hepsi' ||
        (faturaFilter === 'gecikmis' && f.vadeDurumu === 'Vadesi Geçmiş') ||
        (faturaFilter === 'acik' && f.kalanBakiye > 0) ||
        (faturaFilter === 'kapali' && f.kalanBakiye <= 0);
      const matchQuery =
        !q ||
        f.faturaNo.toLowerCase().includes(q) ||
        f.cariKodu.toLowerCase().includes(q) ||
        f.cariUnvani.toLowerCase().includes(q) ||
        f.aciklama.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [faturalar, faturaFilter, searchQuery]);

  const filteredTahsilatlar = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tahsilatlar.filter((t) => {
      if (!q) return true;
      return (
        t.islemNo.toLowerCase().includes(q) ||
        t.cariKodu.toLowerCase().includes(q) ||
        t.cariUnvani.toLowerCase().includes(q) ||
        t.faturaNo.toLowerCase().includes(q) ||
        t.hesapKanali.toLowerCase().includes(q)
      );
    });
  }, [tahsilatlar, searchQuery]);

  // Summary metrics for Nakit_Akis_Ozeti & Alerts strip
  const summaryStats = useMemo(() => {
    const toplamKasaBanka = kasaBankaOzet.reduce((s, k) => s + k.guncelBakiye, 0);
    const toplamAcikAlacak = faturalar
      .filter((f) => f.faturaTuru === 'Satış Faturası')
      .reduce((s, f) => s + f.kalanBakiye, 0);
    const gecikmisAlacak = faturalar
      .filter((f) => f.faturaTuru === 'Satış Faturası' && f.vadeDurumu === 'Vadesi Geçmiş')
      .reduce((s, f) => s + f.kalanBakiye, 0);
    const gecikmisBorc = faturalar
      .filter(
        (f) => f.faturaTuru === 'Alış / Gider Faturası' && f.vadeDurumu === 'Vadesi Geçmiş'
      )
      .reduce((s, f) => s + f.kalanBakiye, 0);
    const toplamSatis = faturalar
      .filter((f) => f.faturaTuru === 'Satış Faturası')
      .reduce((s, f) => s + f.genelToplam, 0);
    const toplamAlis = faturalar
      .filter((f) => f.faturaTuru === 'Alış / Gider Faturası')
      .reduce((s, f) => s + f.genelToplam, 0);
    const hesaplananKdv = faturalar
      .filter((f) => f.faturaTuru === 'Satış Faturası')
      .reduce((s, f) => s + f.kdvTutari, 0);
    const indirilecekKdv = faturalar
      .filter((f) => f.faturaTuru === 'Alış / Gider Faturası')
      .reduce((s, f) => s + f.kdvTutari, 0);

    return {
      toplamKasaBanka,
      toplamAcikAlacak,
      gecikmisAlacak,
      gecikmisBorc,
      toplamSatis,
      toplamAlis,
      hesaplananKdv,
      indirilecekKdv,
      netKdv: hesaplananKdv - indirilecekKdv,
    };
  }, [faturalar, kasaBankaOzet]);

  const activeFormulaText =
    formulaLang === 'TR' ? selectedCell.formulaTR : selectedCell.formulaEN;

  const activeCariForEkstre = cariler.find((c) => c.cariKodu === selectedEkstreCari) ?? cariler[0];

  const renderCellBtn = (
    coord: string,
    formulaTR: string,
    formulaEN: string,
    content: React.ReactNode,
    alignRight = false,
    extraClass = ''
  ) => {
    const isSelected = selectedCell.coord === coord;
    return (
      <td
        onClick={() =>
          setSelectedCell({
            coord,
            formulaTR,
            formulaEN,
            displayValue: typeof content === 'string' ? content : coord,
          })
        }
        className={`cursor-pointer border-b border-r border-slate-200 px-3 py-2 text-xs transition-colors ${
          alignRight ? 'text-right font-mono tabular-nums' : 'text-left'
        } ${
          isSelected
            ? 'bg-teal-50/70 ring-2 ring-inset ring-teal-700'
            : 'hover:bg-slate-50'
        } ${extraClass}`}
      >
        {content}
      </td>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Summary Strip — 4 flat hairline metrics */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-4">
          <div className="text-xs text-slate-500">Kasa & Banka Toplam Mevcut</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
            {formatTL(summaryStats.toplamKasaBanka)}
          </div>
          <div className="mt-1 text-xs text-slate-500">4 aktif nakit/banka kanalı</div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-500">Açık Müşteri Alacakları</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
            {formatTL(summaryStats.toplamAcikAlacak)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Vadesi geçmiş:{' '}
            <span className="font-mono font-medium text-red-700">
              {formatTL(summaryStats.gecikmisAlacak)}
            </span>
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-500">Vadesi Geçmiş Tedarikçi Borcu</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-red-700">
            {formatTL(summaryStats.gecikmisBorc)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Toplam alış faturası: {formatTL(summaryStats.toplamAlis)}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-500">Dönem KDV Dengesi (Ödenecek)</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
            {formatTL(summaryStats.netKdv)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Hesaplanan − İndirilecek KDV
          </div>
        </div>
      </div>

      {/* Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari, fatura no, açıklama ara..."
              className="w-60 rounded border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <label htmlFor="ref-date" className="whitespace-nowrap font-medium">
              BUGÜN() Tarihi:
            </label>
            <input
              id="ref-date"
              type="date"
              value={referenceDate}
              onChange={(e) => onChangeReferenceDate(e.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>

          {/* Formula Language Toggle */}
          <div className="flex items-center rounded border border-slate-200 bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onChangeFormulaLang('TR')}
              className={`whitespace-nowrap rounded px-2.5 py-1 font-medium transition-colors ${
                formulaLang === 'TR'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              TR Formül
            </button>
            <button
              type="button"
              onClick={() => onChangeFormulaLang('EN')}
              className={`whitespace-nowrap rounded px-2.5 py-1 font-medium transition-colors ${
                formulaLang === 'EN'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN Formül
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenAddModal('cari')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Yeni Cari
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('fatura')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Yeni Fatura
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('tahsilat')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Tahsilat / Ödeme
          </button>
          <button
            type="button"
            onClick={onResetSampleData}
            title="Örnek verileri varsayılana sıfırla"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sıfırla
          </button>
        </div>
      </div>

      {/* Excel Workbook Shell (Formula Bar + Grid + Sheet Tabs) */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {/* Authentic Excel Formula Bar */}
        <div className="flex items-center border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <div className="flex w-20 shrink-0 items-center justify-center rounded border border-slate-200 bg-white px-2 py-1 font-mono font-semibold text-slate-800">
            {selectedCell.coord}
          </div>
          <div className="mx-3 font-mono text-xs font-semibold italic text-slate-500 select-none">
            fx
          </div>
          <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-800">
            {activeFormulaText}
          </div>
          <button
            type="button"
            onClick={handleCopyFormula}
            className="ml-2 inline-flex shrink-0 items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {copiedFormula ? (
              <>
                <Check className="h-3.5 w-3.5 text-teal-700" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Formülü Kopyala
              </>
            )}
          </button>
        </div>

        {/* Sheet-specific Filter Sub-bar */}
        {activeSheet === 'Cari_Kartlar' && (
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 text-xs">
            <div className="flex items-center gap-1 rounded bg-slate-100 p-0.5">
              {(['hepsi', 'Müşteri', 'Tedarikçi'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCariFilter(t)}
                  className={`whitespace-nowrap rounded px-2.5 py-1 font-medium transition-colors ${
                    cariFilter === t
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t === 'hepsi' ? 'Tüm Cariler' : t}
                </button>
              ))}
            </div>
            <div className="text-slate-500">
              Bakiye formülü: <span className="font-mono text-slate-700">Açılış + Borç − Alacak</span> · Hücreye tıklayarak formülü inceleyin
            </div>
          </div>
        )}

        {activeSheet === 'Gelir_Gider_Fatura_Kayitlari' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 text-xs">
            <div className="flex items-center gap-1 rounded bg-slate-100 p-0.5">
              {[
                { key: 'hepsi', label: 'Tüm Faturalar' },
                { key: 'gecikmis', label: 'Vadesi Geçmiş' },
                { key: 'acik', label: 'Açık Bakiyeler' },
                { key: 'kapali', label: 'Kapalı' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFaturaFilter(item.key as typeof faturaFilter)}
                  className={`whitespace-nowrap rounded px-2.5 py-1 font-medium transition-colors ${
                    faturaFilter === item.key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="text-slate-500">
              Vade tarihi ve ödenen tutar <span className="font-mono text-slate-700">DÜŞEYARA / ÇOKETOPLA</span> ile otomatik hesaplanır
            </div>
          </div>
        )}

        {activeSheet === 'Cari_Ekstre' && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <label htmlFor="ekstre-cari-select" className="font-semibold text-slate-700">
                Seçili Cari (B2):
              </label>
              <select
                id="ekstre-cari-select"
                value={selectedEkstreCari}
                onChange={(e) => onSelectEkstreCari(e.target.value)}
                className="rounded border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {cariler.map((c) => (
                  <option key={c.cariKodu} value={c.cariKodu}>
                    {c.cariKodu} — {c.cariUnvani}
                  </option>
                ))}
              </select>
            </div>

            {activeCariForEkstre && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span>
                  Tip: <strong className="text-slate-900">{activeCariForEkstre.cariTipi}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Vade: <strong className="font-mono text-slate-900">{activeCariForEkstre.standartVadeGun} Gün</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Net Bakiye:{' '}
                  <strong
                    className={`font-mono ${
                      activeCariForEkstre.guncelNetBakiye > 0
                        ? 'text-teal-800'
                        : activeCariForEkstre.guncelNetBakiye < 0
                        ? 'text-red-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {formatTL(activeCariForEkstre.guncelNetBakiye)}
                  </strong>
                </span>
              </div>
            )}
          </div>
        )}

        {/* Active Sheet Viewport */}
        <div className="excel-scroll max-h-[540px] overflow-auto">
          {/* 1. CARI KARTLAR */}
          {activeSheet === 'Cari_Kartlar' && (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="w-10 border-b border-r border-slate-300 bg-slate-200/70 px-2 py-1.5 text-center font-mono">#</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">A · Cari_Kodu</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">B · Cari_Unvani</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">C · Cari_Tipi</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">D · Vergi_No</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">G · Vade (Gün)</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">H · Açılış Bakiye</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">I · Borç Hareketi</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">J · Alacak Hareketi</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">K · Net Bakiye</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">L · Risk Limiti</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">M · Risk Durumu</th>
                </tr>
              </thead>
              <tbody>
                {filteredCariler.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-6 py-10 text-center text-sm text-slate-500">
                      Arama kriterine uygun cari kart bulunamadı.
                    </td>
                  </tr>
                ) : (
                  filteredCariler.map((c, idx) => {
                    const r = idx + 2;
                    return (
                      <tr key={c.cariKodu} className="hover:bg-slate-50/70">
                        <td className="border-b border-r border-slate-200 bg-slate-100/70 px-2 py-2 text-center font-mono text-[11px] text-slate-500">
                          {r}
                        </td>
                        {renderCellBtn(`A${r}`, c.cariKodu, c.cariKodu, <span className="font-mono font-semibold text-slate-800">{c.cariKodu}</span>)}
                        {renderCellBtn(
                          `B${r}`,
                          c.cariUnvani,
                          c.cariUnvani,
                          <div>
                            <div className="font-medium text-slate-900">{c.cariUnvani}</div>
                            <div className="text-[11px] text-slate-500">{c.yetkiliKisi} · {c.iletisim}</div>
                          </div>
                        )}
                        {renderCellBtn(`C${r}`, c.cariTipi, c.cariTipi, <span className="text-slate-700">{c.cariTipi}</span>)}
                        {renderCellBtn(`D${r}`, c.vergiNo, c.vergiNo, <span className="font-mono text-slate-600">{c.vergiNo}</span>)}
                        {renderCellBtn(`G${r}`, String(c.standartVadeGun), String(c.standartVadeGun), `${c.standartVadeGun}`, true)}
                        {renderCellBtn(`H${r}`, String(c.acilisBakiyesi), String(c.acilisBakiyesi), formatTL(c.acilisBakiyesi), true)}
                        {renderCellBtn(
                          `I${r}`,
                          `=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!J:J;Gelir_Gider_Fatura_Kayitlari!D:D;A${r};Gelir_Gider_Fatura_Kayitlari!C:C;"Satış Faturası")+ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!D:D;A${r};Tahsilat_Odeme_Hareketleri!C:C;"Ödeme (Çıkış)")`,
                          `=SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A${r},Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")`,
                          formatTL(c.toplamBorcHareketi),
                          true
                        )}
                        {renderCellBtn(
                          `J${r}`,
                          `=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!J:J;Gelir_Gider_Fatura_Kayitlari!D:D;A${r};Gelir_Gider_Fatura_Kayitlari!C:C;"Alış / Gider Faturası")+ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!D:D;A${r};Tahsilat_Odeme_Hareketleri!C:C;"Tahsilat (Giriş)")`,
                          `=SUMIFS(Gelir_Gider_Fatura_Kayitlari!J:J,Gelir_Gider_Fatura_Kayitlari!D:D,A${r},Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası")+SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!D:D,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Tahsilat (Giriş)")`,
                          formatTL(c.toplamAlacakHareketi),
                          true
                        )}
                        {renderCellBtn(
                          `K${r}`,
                          `=H${r}+I${r}-J${r}`,
                          `=H${r}+I${r}-J${r}`,
                          <span
                            className={`font-semibold ${
                              c.guncelNetBakiye > 0
                                ? 'text-teal-800'
                                : c.guncelNetBakiye < 0
                                ? 'text-red-700'
                                : 'text-slate-600'
                            }`}
                          >
                            {formatTL(c.guncelNetBakiye)}
                          </span>,
                          true
                        )}
                        {renderCellBtn(`L${r}`, String(c.riskLimiti), String(c.riskLimiti), formatTL(c.riskLimiti), true)}
                        {renderCellBtn(
                          `M${r}`,
                          `=EĞER(K${r}>L${r};"Limit Aşımı";EĞER(K${r}<0;"Tedarikçi Borcu";EĞER(K${r}=0;"Kapalı";"Normal")))`,
                          `=IF(K${r}>L${r},"Limit Aşımı",IF(K${r}<0,"Tedarikçi Borcu",IF(K${r}=0,"Kapalı","Normal")))`,
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              c.riskDurumu === 'Limit Aşımı'
                                ? 'text-red-700'
                                : c.riskDurumu === 'Tedarikçi Borcu'
                                ? 'text-amber-700'
                                : c.riskDurumu === 'Kapalı'
                                ? 'text-slate-500'
                                : 'text-emerald-700'
                            }`}
                          >
                            {c.riskDurumu === 'Limit Aşımı' && <AlertTriangle className="h-3.5 w-3.5" />}
                            {c.riskDurumu}
                          </span>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {/* 2. GELIR GIDER FATURA KAYITLARI */}
          {activeSheet === 'Gelir_Gider_Fatura_Kayitlari' && (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="w-10 border-b border-r border-slate-300 bg-slate-200/70 px-2 py-1.5 text-center font-mono">#</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">A · Fatura_No</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">B · Tarih</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">C · Tür</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">D/E · Cari</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">F · Açıklama</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">G · Matrah</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">I · KDV</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">J · Genel Toplam</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">K · Vade Tarihi</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">L · Ödenen</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">M · Kalan Bakiye</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">N · Gecikme</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">O · Vade Durumu</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">P · Yaşlandırma</th>
                </tr>
              </thead>
              <tbody>
                {filteredFaturalar.length === 0 ? (
                  <tr>
                    <td colSpan={15} className="px-6 py-10 text-center text-sm text-slate-500">
                      Seçili filtreye uygun fatura kaydı bulunamadı.
                    </td>
                  </tr>
                ) : (
                  filteredFaturalar.map((f, idx) => {
                    const r = idx + 2;
                    return (
                      <tr key={f.faturaNo} className="hover:bg-slate-50/70">
                        <td className="border-b border-r border-slate-200 bg-slate-100/70 px-2 py-2 text-center font-mono text-[11px] text-slate-500">
                          {r}
                        </td>
                        {renderCellBtn(`A${r}`, f.faturaNo, f.faturaNo, <span className="font-mono font-semibold text-slate-800">{f.faturaNo}</span>)}
                        {renderCellBtn(`B${r}`, f.faturaTarihi, f.faturaTarihi, <span className="font-mono text-slate-600">{formatDateTR(f.faturaTarihi)}</span>)}
                        {renderCellBtn(
                          `C${r}`,
                          f.faturaTuru,
                          f.faturaTuru,
                          <span className={f.faturaTuru === 'Satış Faturası' ? 'font-medium text-teal-800' : 'text-slate-700'}>
                            {f.faturaTuru === 'Satış Faturası' ? 'Satış (Gelir)' : 'Alış (Gider)'}
                          </span>
                        )}
                        {renderCellBtn(
                          `E${r}`,
                          `=EĞERHATA(DÜŞEYARA(D${r};Cari_Kartlar!A:B;2;YANLIŞ);"Tanımsız")`,
                          `=IFERROR(VLOOKUP(D${r},Cari_Kartlar!A:B,2,FALSE),"Tanımsız")`,
                          <div>
                            <div className="font-medium text-slate-900">{f.cariUnvani}</div>
                            <div className="font-mono text-[11px] text-slate-500">{f.cariKodu}</div>
                          </div>
                        )}
                        {renderCellBtn(`F${r}`, f.aciklama, f.aciklama, <span className="line-clamp-2 max-w-[220px] text-slate-700">{f.aciklama}</span>)}
                        {renderCellBtn(`G${r}`, String(f.matrah), String(f.matrah), formatTL(f.matrah), true)}
                        {renderCellBtn(`I${r}`, `=YUVARLA(G${r}*H${r};2)`, `=ROUND(G${r}*H${r},2)`, `${formatTL(f.kdvTutari)} (%${Math.round(f.kdvOrani * 100)})`, true)}
                        {renderCellBtn(`J${r}`, `=G${r}+I${r}`, `=G${r}+I${r}`, <span className="font-semibold text-slate-900">{formatTL(f.genelToplam)}</span>, true)}
                        {renderCellBtn(
                          `K${r}`,
                          `=B${r}+DÜŞEYARA(D${r};Cari_Kartlar!A:G;7;YANLIŞ)`,
                          `=B${r}+VLOOKUP(D${r},Cari_Kartlar!A:G,7,FALSE)`,
                          <span className="font-mono text-slate-700">{formatDateTR(f.vadeTarihi)}</span>
                        )}
                        {renderCellBtn(
                          `L${r}`,
                          `=ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!F:F;A${r})`,
                          `=SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!F:F,A${r})`,
                          formatTL(f.odenenTahsilEdilen),
                          true
                        )}
                        {renderCellBtn(
                          `M${r}`,
                          `=MAKS(0;J${r}-L${r})`,
                          `=MAX(0,J${r}-L${r})`,
                          <span className={f.kalanBakiye > 0 ? 'font-semibold text-slate-900' : 'text-slate-400'}>
                            {formatTL(f.kalanBakiye)}
                          </span>,
                          true
                        )}
                        {renderCellBtn(
                          `N${r}`,
                          `=EĞER(M${r}<=0;0;MAKS(0;BUGÜN()-K${r}))`,
                          `=IF(M${r}<=0,0,MAX(0,TODAY()-K${r}))`,
                          <span className={f.gecikmeGunu > 0 ? 'font-semibold text-red-700' : 'text-slate-500'}>
                            {f.gecikmeGunu > 0 ? `${f.gecikmeGunu} gün` : '0'}
                          </span>,
                          true
                        )}
                        {renderCellBtn(
                          `O${r}`,
                          `=EĞER(M${r}<=0;"Kapalı";EĞER(BUGÜN()>K${r};"Vadesi Geçmiş";EĞER(K${r}-BUGÜN()<=7;"Vadesi Yaklaşıyor";"Vadeli Normal")))`,
                          `=IF(M${r}<=0,"Kapalı",IF(TODAY()>K${r},"Vadesi Geçmiş",IF(K${r}-TODAY()<=7,"Vadesi Yaklaşıyor","Vadeli Normal")))`,
                          <span
                            className={`whitespace-nowrap font-medium ${
                              f.vadeDurumu === 'Vadesi Geçmiş'
                                ? 'text-red-700'
                                : f.vadeDurumu === 'Vadesi Yaklaşıyor'
                                ? 'text-amber-700'
                                : f.vadeDurumu === 'Kapalı'
                                ? 'text-emerald-700'
                                : 'text-slate-700'
                            }`}
                          >
                            {f.vadeDurumu}
                          </span>
                        )}
                        {renderCellBtn(
                          `P${r}`,
                          `=EĞER(M${r}<=0;"Kapalı";EĞER(N${r}=0;"Vadesi Gelmemiş";EĞER(N${r}<=30;"0-30 Gün";EĞER(N${r}<=60;"31-60 Gün";EĞER(N${r}<=90;"61-90 Gün";"90+ Gün")))))`,
                          `=IF(M${r}<=0,"Kapalı",IF(N${r}=0,"Vadesi Gelmemiş",IF(N${r}<=30,"0-30 Gün",IF(N${r}<=60,"31-60 Gün",IF(N${r}<=90,"61-90 Gün","90+ Gün")))))`,
                          <span className="whitespace-nowrap font-mono text-slate-700">{f.yaslandirmaDilimi}</span>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {/* 3. TAHSILAT ODEME HAREKETLERI */}
          {activeSheet === 'Tahsilat_Odeme_Hareketleri' && (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="w-10 border-b border-r border-slate-300 bg-slate-200/70 px-2 py-1.5 text-center font-mono">#</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">A · İşlem No</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">B · Tarih</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">C · İşlem Yönü</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">D/E · Cari</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">F · Eşleşen Fatura</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">G · Hesap Kanalı</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">H · Tutar</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">I · Ödeme Aracı</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">J · Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {filteredTahsilatlar.map((t, idx) => {
                  const r = idx + 2;
                  return (
                    <tr key={t.islemNo} className="hover:bg-slate-50/70">
                      <td className="border-b border-r border-slate-200 bg-slate-100/70 px-2 py-2 text-center font-mono text-[11px] text-slate-500">
                        {r}
                      </td>
                      {renderCellBtn(`A${r}`, t.islemNo, t.islemNo, <span className="font-mono font-semibold text-slate-800">{t.islemNo}</span>)}
                      {renderCellBtn(`B${r}`, t.islemTarihi, t.islemTarihi, <span className="font-mono text-slate-600">{formatDateTR(t.islemTarihi)}</span>)}
                      {renderCellBtn(
                        `C${r}`,
                        t.islemYonu,
                        t.islemYonu,
                        <span className={t.islemYonu === 'Tahsilat (Giriş)' ? 'font-medium text-emerald-700' : 'font-medium text-red-700'}>
                          {t.islemYonu}
                        </span>
                      )}
                      {renderCellBtn(
                        `E${r}`,
                        `=EĞERHATA(DÜŞEYARA(D${r};Cari_Kartlar!A:B;2;YANLIŞ);"Tanımsız")`,
                        `=IFERROR(VLOOKUP(D${r},Cari_Kartlar!A:B,2,FALSE),"Tanımsız")`,
                        <div>
                          <div className="font-medium text-slate-900">{t.cariUnvani}</div>
                          <div className="font-mono text-[11px] text-slate-500">{t.cariKodu}</div>
                        </div>
                      )}
                      {renderCellBtn(`F${r}`, t.faturaNo, t.faturaNo, <span className="font-mono text-slate-800">{t.faturaNo}</span>)}
                      {renderCellBtn(`G${r}`, t.hesapKanali, t.hesapKanali, <span className="text-slate-700">{t.hesapKanali}</span>)}
                      {renderCellBtn(
                        `H${r}`,
                        String(t.tutar),
                        String(t.tutar),
                        <span className="font-semibold text-slate-900">{formatTL(t.tutar)}</span>,
                        true
                      )}
                      {renderCellBtn(`I${r}`, t.odemeAraci, t.odemeAraci, <span className="text-slate-700">{t.odemeAraci}</span>)}
                      {renderCellBtn(`J${r}`, t.aciklama, t.aciklama, <span className="text-slate-600">{t.aciklama}</span>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* 4. CARI EKSTRE */}
          {activeSheet === 'Cari_Ekstre' && (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="w-10 border-b border-r border-slate-300 bg-slate-200/70 px-2 py-1.5 text-center font-mono">#</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">A · Tarih</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 font-mono">B · Belge No</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">C · Kaynak</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">D · İşlem Türü</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">E · Açıklama</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">F · Borç Tutarı</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">G · Alacak Tutarı</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5 text-right font-mono">H · Yürüyen Bakiye</th>
                  <th className="border-b border-r border-slate-300 px-3 py-1.5">I · Bakiye Yönü</th>
                </tr>
              </thead>
              <tbody>
                {ekstreSatirlari.map((s, idx) => {
                  const r = idx + 7;
                  const yuruyenTR = idx === 0 ? `=F${r}-G${r}` : `=H${r - 1}+F${r}-G${r}`;
                  return (
                    <tr key={`${s.belgeNo}-${idx}`} className="hover:bg-slate-50/70">
                      <td className="border-b border-r border-slate-200 bg-slate-100/70 px-2 py-2 text-center font-mono text-[11px] text-slate-500">
                        {r}
                      </td>
                      {renderCellBtn(`A${r}`, s.tarih, s.tarih, <span className="font-mono text-slate-600">{formatDateTR(s.tarih)}</span>)}
                      {renderCellBtn(`B${r}`, s.belgeNo, s.belgeNo, <span className="font-mono font-medium text-slate-800">{s.belgeNo}</span>)}
                      {renderCellBtn(`C${r}`, s.kaynakSayfa, s.kaynakSayfa, <span className="text-slate-600">{s.kaynakSayfa}</span>)}
                      {renderCellBtn(`D${r}`, s.islemTuru, s.islemTuru, <span className="text-slate-800">{s.islemTuru}</span>)}
                      {renderCellBtn(`E${r}`, s.aciklama, s.aciklama, <span className="text-slate-600">{s.aciklama}</span>)}
                      {renderCellBtn(`F${r}`, String(s.borcTutari), String(s.borcTutari), s.borcTutari > 0 ? formatTL(s.borcTutari) : '—', true)}
                      {renderCellBtn(`G${r}`, String(s.alacakTutari), String(s.alacakTutari), s.alacakTutari > 0 ? formatTL(s.alacakTutari) : '—', true)}
                      {renderCellBtn(
                        `H${r}`,
                        yuruyenTR,
                        yuruyenTR,
                        <span className={`font-semibold ${s.yuruyenBakiye > 0 ? 'text-teal-800' : s.yuruyenBakiye < 0 ? 'text-red-700' : 'text-slate-600'}`}>
                          {formatTL(s.yuruyenBakiye)}
                        </span>,
                        true
                      )}
                      {renderCellBtn(
                        `I${r}`,
                        `=EĞER(H${r}>0;"Borç (Alacağımız)";EĞER(H${r}<0;"Alacak (Borcumuz)";"Kapalı"))`,
                        `=IF(H${r}>0,"Borç (Alacağımız)",IF(H${r}<0,"Alacak (Borcumuz)","Kapalı"))`,
                        <span className="text-slate-700">{s.bakiyeYonu}</span>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* 5. NAKIT AKIS OZETI */}
          {activeSheet === 'Nakit_Akis_Ozeti' && (
            <div className="space-y-8 p-6">
              {/* Table A: Kasa ve Banka Bakiyeleri */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  01. Kasa, Banka ve POS Hesapları Anlık Likidite Tablosu
                </h3>
                <div className="overflow-x-auto rounded border border-slate-200">
                  <table className="w-full border-collapse text-left">
                    <thead className="bg-slate-100 text-[11px] font-semibold text-slate-600">
                      <tr>
                        <th className="border-b border-r border-slate-200 px-3 py-2">A · Hesap Kanalı</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2">B · Tür</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">C · Açılış Bakiyesi</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">D · Dönem Giriş</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">E · Dönem Çıkış</th>
                        <th className="border-b border-slate-200 px-3 py-2 text-right font-mono">F · Güncel Bakiye</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kasaBankaOzet.map((k, idx) => {
                        const r = idx + 6;
                        return (
                          <tr key={k.hesapKanali}>
                            {renderCellBtn(`A${r}`, k.hesapKanali, k.hesapKanali, <span className="font-medium text-slate-900">{k.hesapKanali}</span>)}
                            {renderCellBtn(`B${r}`, k.hesapTuru, k.hesapTuru, <span className="text-slate-600">{k.hesapTuru}</span>)}
                            {renderCellBtn(`C${r}`, String(k.acilisBakiyesi), String(k.acilisBakiyesi), formatTL(k.acilisBakiyesi), true)}
                            {renderCellBtn(
                              `D${r}`,
                              `=ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!G:G;A${r};Tahsilat_Odeme_Hareketleri!C:C;"Tahsilat (Giriş)")`,
                              `=SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!G:G,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Tahsilat (Giriş)")`,
                              <span className="text-emerald-700">{formatTL(k.toplamGiris)}</span>,
                              true
                            )}
                            {renderCellBtn(
                              `E${r}`,
                              `=ÇOKETOPLA(Tahsilat_Odeme_Hareketleri!H:H;Tahsilat_Odeme_Hareketleri!G:G;A${r};Tahsilat_Odeme_Hareketleri!C:C;"Ödeme (Çıkış)")`,
                              `=SUMIFS(Tahsilat_Odeme_Hareketleri!H:H,Tahsilat_Odeme_Hareketleri!G:G,A${r},Tahsilat_Odeme_Hareketleri!C:C,"Ödeme (Çıkış)")`,
                              <span className="text-red-700">{formatTL(k.toplamCikis)}</span>,
                              true
                            )}
                            {renderCellBtn(
                              `F${r}`,
                              `=C${r}+D${r}-E${r}`,
                              `=C${r}+D${r}-E${r}`,
                              <span className="font-semibold text-slate-900">{formatTL(k.guncelBakiye)}</span>,
                              true
                            )}
                          </tr>
                        );
                      })}
                      <tr className="bg-slate-50 font-semibold">
                        <td className="border-r border-slate-200 px-3 py-2 text-xs text-slate-900" colSpan={2}>
                          Toplam Likidite (Kasa + Banka + POS)
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums">
                          {formatTL(kasaBankaOzet.reduce((s, x) => s + x.acilisBakiyesi, 0))}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-emerald-700">
                          {formatTL(kasaBankaOzet.reduce((s, x) => s + x.toplamGiris, 0))}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-red-700">
                          {formatTL(kasaBankaOzet.reduce((s, x) => s + x.toplamCikis, 0))}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-teal-800">
                          {formatTL(summaryStats.toplamKasaBanka)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Table B: Borç / Alacak Yaşlandırma (Aging) */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  02. Borç ve Alacak Yaşlandırma (Aging) Analizi — Referans Tarih: {formatDateTR(referenceDate)}
                </h3>
                <div className="overflow-x-auto rounded border border-slate-200">
                  <table className="w-full border-collapse text-left">
                    <thead className="bg-slate-100 text-[11px] font-semibold text-slate-600">
                      <tr>
                        <th className="border-b border-r border-slate-200 px-3 py-2">A · Yaşlandırma Dilimi</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">B · Açık Alacak (Satış)</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">Adet</th>
                        <th className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">C · Açık Borç (Alış)</th>
                        <th className="border-b border-slate-200 px-3 py-2 text-right font-mono">Adet</th>
                      </tr>
                    </thead>
                    <tbody>
                      {yaslandirma.map((y, idx) => {
                        const r = idx + 21;
                        const isCritical = y.dilim === '61-90 Gün' || y.dilim === '90+ Gün';
                        return (
                          <tr key={y.dilim}>
                            {renderCellBtn(
                              `A${r}`,
                              y.dilim,
                              y.dilim,
                              <span className={`font-medium ${isCritical ? 'text-red-700' : 'text-slate-800'}`}>
                                {y.dilim}
                              </span>
                            )}
                            {renderCellBtn(
                              `B${r}`,
                              `=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!M:M;Gelir_Gider_Fatura_Kayitlari!C:C;"Satış Faturası";Gelir_Gider_Fatura_Kayitlari!P:P;A${r})`,
                              `=SUMIFS(Gelir_Gider_Fatura_Kayitlari!M:M,Gelir_Gider_Fatura_Kayitlari!C:C,"Satış Faturası",Gelir_Gider_Fatura_Kayitlari!P:P,A${r})`,
                              <span className={isCritical && y.alacakTutari > 0 ? 'font-semibold text-red-700' : ''}>
                                {formatTL(y.alacakTutari)}
                              </span>,
                              true
                            )}
                            <td className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-500">
                              {y.alacakFaturaAdedi}
                            </td>
                            {renderCellBtn(
                              `C${r}`,
                              `=ÇOKETOPLA(Gelir_Gider_Fatura_Kayitlari!M:M;Gelir_Gider_Fatura_Kayitlari!C:C;"Alış / Gider Faturası";Gelir_Gider_Fatura_Kayitlari!P:P;A${r})`,
                              `=SUMIFS(Gelir_Gider_Fatura_Kayitlari!M:M,Gelir_Gider_Fatura_Kayitlari!C:C,"Alış / Gider Faturası",Gelir_Gider_Fatura_Kayitlari!P:P,A${r})`,
                              formatTL(y.borcTutari),
                              true
                            )}
                            <td className="border-b border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-500">
                              {y.borcFaturaAdedi}
                            </td>
                          </tr>
                        );
                      })}
                      <tr className="bg-slate-50 font-semibold">
                        <td className="border-r border-slate-200 px-3 py-2 text-xs text-slate-900">
                          Toplam Açık Fatura Bakiyeleri
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-teal-800">
                          {formatTL(yaslandirma.reduce((s, y) => s + y.alacakTutari, 0))}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-500">
                          {yaslandirma.reduce((s, y) => s + y.alacakFaturaAdedi, 0)}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-right font-mono text-xs tabular-nums text-red-700">
                          {formatTL(yaslandirma.reduce((s, y) => s + y.borcTutari, 0))}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-500">
                          {yaslandirma.reduce((s, y) => s + y.borcFaturaAdedi, 0)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Excel Sheet Tabs Strip */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-200 bg-slate-100 px-3 py-1.5">
          {SHEETS.map((sheet) => {
            const isActive = activeSheet === sheet.id;
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => onSelectSheet(sheet.id)}
                className={`whitespace-nowrap shrink-0 rounded-b border-t-2 px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-teal-700 bg-white text-teal-800 shadow-xs'
                    : 'border-transparent text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {sheet.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
