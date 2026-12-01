import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { AddRecordModal } from './components/AddRecordModal';
import { ArchitectureGuideView } from './components/ArchitectureGuideView';
import { LinkedinAssignmentView } from './components/LinkedinAssignmentView';
import { ReconciliationView } from './components/ReconciliationView';
import { WorkbookView } from './components/WorkbookView';
import {
  DEFAULT_REFERENCE_DATE,
  INITIAL_CARI_KARTLAR,
  INITIAL_FATURA_KAYITLARI,
  INITIAL_HESAP_ACILIS,
  INITIAL_MONTH_END_CHECKLIST,
  INITIAL_TAHSILAT_HAREKETLERI,
} from './data/initialData';
import {
  AppSection,
  CariKart,
  FaturaKaydi,
  FormulaLang,
  MonthEndCheckItem,
  SheetId,
  TahsilatHareketi,
} from './types/accounting';
import {
  computeCariEkstre,
  computeCariKartlar,
  computeFaturalar,
  computeKasaBankaOzeti,
  computeTahsilatlar,
  computeYaslandirmaTablosu,
} from './utils/calculations';
import { exportAccountingWorkbookToXlsx } from './utils/excelExport';

const STORAGE_KEY = 'kobi_on_muhasebe_enes_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('workbook');
  const [activeSheet, setActiveSheet] = useState<SheetId>('Cari_Kartlar');
  const [formulaLang, setFormulaLang] = useState<FormulaLang>('TR');
  const [referenceDate, setReferenceDate] = useState<string>(DEFAULT_REFERENCE_DATE);

  const [cariler, setCariler] = useState<CariKart[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).cariler ?? INITIAL_CARI_KARTLAR;
    } catch {
      // ignore
    }
    return INITIAL_CARI_KARTLAR;
  });

  const [faturalar, setFaturalar] = useState<FaturaKaydi[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).faturalar ?? INITIAL_FATURA_KAYITLARI;
    } catch {
      // ignore
    }
    return INITIAL_FATURA_KAYITLARI;
  });

  const [tahsilatlar, setTahsilatlar] = useState<TahsilatHareketi[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).tahsilatlar ?? INITIAL_TAHSILAT_HAREKETLERI;
    } catch {
      // ignore
    }
    return INITIAL_TAHSILAT_HAREKETLERI;
  });

  const [checklist, setChecklist] = useState<MonthEndCheckItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).checklist ?? INITIAL_MONTH_END_CHECKLIST;
    } catch {
      // ignore
    }
    return INITIAL_MONTH_END_CHECKLIST;
  });

  const [selectedEkstreCari, setSelectedEkstreCari] = useState<string>('CR-001');
  const [addModalMode, setAddModalMode] = useState<'cari' | 'fatura' | 'tahsilat' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cariler, faturalar, tahsilatlar, checklist })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [cariler, faturalar, tahsilatlar, checklist]);

  // Derived accounting layers (reactive mirror of Excel formulas)
  const hesaplananFaturalar = useMemo(
    () => computeFaturalar(faturalar, cariler, tahsilatlar, referenceDate),
    [faturalar, cariler, tahsilatlar, referenceDate]
  );

  const hesaplananTahsilatlar = useMemo(
    () => computeTahsilatlar(tahsilatlar, cariler),
    [tahsilatlar, cariler]
  );

  const hesaplananCariler = useMemo(
    () => computeCariKartlar(cariler, hesaplananFaturalar, tahsilatlar),
    [cariler, hesaplananFaturalar, tahsilatlar]
  );

  const ekstreSatirlari = useMemo(
    () =>
      computeCariEkstre(
        selectedEkstreCari,
        cariler,
        hesaplananFaturalar,
        tahsilatlar
      ),
    [selectedEkstreCari, cariler, hesaplananFaturalar, tahsilatlar]
  );

  const kasaBankaOzet = useMemo(
    () => computeKasaBankaOzeti(INITIAL_HESAP_ACILIS, tahsilatlar),
    [tahsilatlar]
  );

  const yaslandirma = useMemo(
    () => computeYaslandirmaTablosu(hesaplananFaturalar),
    [hesaplananFaturalar]
  );

  const handleDownloadExcel = () => {
    exportAccountingWorkbookToXlsx({
      cariler,
      hesaplananCariler,
      faturalar,
      hesaplananFaturalar,
      tahsilatlar,
      hesapAcilislar: INITIAL_HESAP_ACILIS,
      selectedEkstreCari,
    });
  };

  const handleResetSampleData = () => {
    setCariler(INITIAL_CARI_KARTLAR);
    setFaturalar(INITIAL_FATURA_KAYITLARI);
    setTahsilatlar(INITIAL_TAHSILAT_HAREKETLERI);
    setChecklist(INITIAL_MONTH_END_CHECKLIST);
    setReferenceDate(DEFAULT_REFERENCE_DATE);
    setSelectedEkstreCari('CR-001');
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, tamamlandi: !item.tamamlandi } : item
      )
    );
  };

  const nextCariKodu = `CR-${String(cariler.length + 1).padStart(3, '0')}`;
  const nextFaturaNo = `FTR-2026-${String(faturalar.length + 1).padStart(3, '0')}`;
  const nextIslemNo = `THS-2026-${String(tahsilatlar.length + 1).padStart(3, '0')}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('workbook')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            KOBİ Ön Muhasebe
          </button>

          {/* Zone 2: 4 single-line text navigation links */}
          <nav
            aria-label="Ana gezinme"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {[
              { id: 'workbook', label: 'Çalışma Kitabı' },
              { id: 'architecture', label: 'Formül & Mimari' },
              { id: 'reconciliation', label: 'Ay Sonu Mutabakat' },
              { id: 'linkedin', label: 'LinkedIn & Ödev' },
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id as AppSection)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                    isActive
                      ? 'border-teal-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadExcel}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Download className="h-3.5 w-3.5" />
              Excel (.xlsx) İndir
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="flex items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
          {[
            { id: 'workbook', label: 'Çalışma Kitabı' },
            { id: 'architecture', label: 'Formül & Mimari' },
            { id: 'reconciliation', label: 'Ay Sonu Mutabakat' },
            { id: 'linkedin', label: 'LinkedIn & Ödev' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id as AppSection)}
              className={`whitespace-nowrap shrink-0 text-xs font-medium ${
                activeSection === item.id
                  ? 'text-teal-800 underline underline-offset-4'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Clean Contextual Title Strip (unboxed, zero pills) */}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              KOBİ Cari Hesap, Fatura ve Nakit Akışı Takip Modeli
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Hazırlayan: Enes Öztürk</span>
              <span aria-hidden="true">·</span>
              <span>Bilgisayar Programcılığı</span>
              <span aria-hidden="true">·</span>
              <span>Microsoft Excel Ön Muhasebe Defteri (5 Sayfa)</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Kayıtlı Cari: <strong className="font-mono text-slate-800">{cariler.length}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Fatura: <strong className="font-mono text-slate-800">{faturalar.length}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Tahsilat/Ödeme: <strong className="font-mono text-slate-800">{tahsilatlar.length}</strong>
            </span>
          </div>
        </div>

        {activeSection === 'workbook' && (
          <WorkbookView
            activeSheet={activeSheet}
            onSelectSheet={setActiveSheet}
            formulaLang={formulaLang}
            onChangeFormulaLang={setFormulaLang}
            referenceDate={referenceDate}
            onChangeReferenceDate={setReferenceDate}
            cariler={hesaplananCariler}
            faturalar={hesaplananFaturalar}
            tahsilatlar={hesaplananTahsilatlar}
            ekstreSatirlari={ekstreSatirlari}
            selectedEkstreCari={selectedEkstreCari}
            onSelectEkstreCari={setSelectedEkstreCari}
            kasaBankaOzet={kasaBankaOzet}
            yaslandirma={yaslandirma}
            onOpenAddModal={(mode) => setAddModalMode(mode)}
            onResetSampleData={handleResetSampleData}
          />
        )}

        {activeSection === 'architecture' && (
          <ArchitectureGuideView
            formulaLang={formulaLang}
            onChangeFormulaLang={setFormulaLang}
          />
        )}

        {activeSection === 'reconciliation' && (
          <ReconciliationView
            cariler={hesaplananCariler}
            faturalar={hesaplananFaturalar}
            tahsilatlar={hesaplananTahsilatlar}
            checklist={checklist}
            onToggleCheck={handleToggleChecklist}
          />
        )}

        {activeSection === 'linkedin' && (
          <LinkedinAssignmentView onDownloadExcel={handleDownloadExcel} />
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            KOBİ ve Serbest Hizmet İçin Ön Muhasebe, Cari ve Nakit Akışı Defteri · Enes Öztürk
          </span>
          <span>5 Sayfalı İlişkisel Excel Yapısı · Canlı Hesaplama ve .xlsx Dışa Aktarım</span>
        </div>
      </footer>

      {addModalMode && (
        <AddRecordModal
          mode={addModalMode}
          cariler={cariler}
          faturalar={faturalar}
          nextCariKodu={nextCariKodu}
          nextFaturaNo={nextFaturaNo}
          nextIslemNo={nextIslemNo}
          onClose={() => setAddModalMode(null)}
          onAddCari={(newCari) => {
            setCariler((prev) => [...prev, newCari]);
            setActiveSheet('Cari_Kartlar');
          }}
          onAddFatura={(newFatura) => {
            setFaturalar((prev) => [...prev, newFatura]);
            setActiveSheet('Gelir_Gider_Fatura_Kayitlari');
          }}
          onAddTahsilat={(newTahsilat) => {
            setTahsilatlar((prev) => [...prev, newTahsilat]);
            setActiveSheet('Tahsilat_Odeme_Hareketleri');
          }}
        />
      )}
    </div>
  );
}
