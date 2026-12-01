import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  FORMULA_GUIDE_ITEMS,
  SHEET_DESIGN_SPECS,
} from '../data/documentationData';
import { FormulaLang } from '../types/accounting';

interface ArchitectureGuideViewProps {
  formulaLang: FormulaLang;
  onChangeFormulaLang: (lang: FormulaLang) => void;
}

export const ArchitectureGuideView: React.FC<ArchitectureGuideViewProps> = ({
  formulaLang,
  onChangeFormulaLang,
}) => {
  const [selectedSheetSpecId, setSelectedSheetSpecId] = useState(
    SHEET_DESIGN_SPECS[0].id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSpec =
    SHEET_DESIGN_SPECS.find((s) => s.id === selectedSheetSpecId) ??
    SHEET_DESIGN_SPECS[0];

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-10">
      {/* Intro & Language Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            5 Sayfalı İlişkisel Excel Ön Muhasebe Mimarisi
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Bu model, Microsoft Excel’i sıradan bir liste yerine tekil anahtarlar
            (Cari_Kodu ve Fatura_No) ile birbirine bağlı ilişkisel bir ön muhasebe
            sistemine dönüştürür. Tüm sayfa tasarımları, veri doğrulama kuralları ve
            dinamik formüller hem Türkçe hem İngilizce Excel sürümleri için hazırlanmıştır.
          </p>
        </div>

        <div className="flex items-center rounded border border-slate-200 bg-slate-100 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeFormulaLang('TR')}
            className={`whitespace-nowrap rounded px-3 py-1.5 font-medium transition-colors ${
              formulaLang === 'TR'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Türkçe Excel (ÇOKETOPLA / EĞER)
          </button>
          <button
            type="button"
            onClick={() => onChangeFormulaLang('EN')}
            className={`whitespace-nowrap rounded px-3 py-1.5 font-medium transition-colors ${
              formulaLang === 'EN'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            İngilizce Excel (SUMIFS / IF)
          </button>
        </div>
      </div>

      {/* Section 1: Sheet Schema Explorer */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          01. Sayfa Tasarımları ve Sütun Yapıları
        </h3>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {SHEET_DESIGN_SPECS.map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => setSelectedSheetSpecId(spec.id)}
              className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedSheetSpecId === spec.id
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {spec.ad}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4">
            <div className="text-xs font-medium text-teal-800">{activeSpec.rol}</div>
            <h4 className="mt-1 text-base font-semibold text-slate-900">
              {activeSpec.ad}
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {activeSpec.ozet}
            </p>
            <div className="mt-4 space-y-1 border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-700">
                Veri Doğrulama & Bütünlük Kuralları:
              </div>
              <ul className="list-inside list-disc space-y-1 text-xs text-slate-600">
                {activeSpec.veriDogrulama.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="border-b border-r border-slate-200 px-4 py-2.5 font-mono">
                    Sütun
                  </th>
                  <th className="border-b border-r border-slate-200 px-4 py-2.5 font-mono">
                    Alan Adı
                  </th>
                  <th className="border-b border-r border-slate-200 px-4 py-2.5">
                    Veri Tipi
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5">
                    İşlev ve Formül Karşılığı
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {activeSpec.sutunlar.map((col) => {
                  const formula =
                    formulaLang === 'TR' ? col.ornekFormulTR : col.ornekFormulEN;
                  return (
                    <tr key={`${col.col}-${col.alan}`} className="hover:bg-slate-50/70">
                      <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-semibold text-slate-800">
                        {col.col}
                      </td>
                      <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-medium text-slate-900">
                        {col.alan}
                      </td>
                      <td className="border-r border-slate-200 px-4 py-2.5 text-slate-600">
                        {col.veriTipi}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">
                        <div>{col.aciklama}</div>
                        {formula && (
                          <div className="mt-1.5 flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-800">
                            <span className="overflow-x-auto whitespace-nowrap">
                              {formula}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${col.col}-${col.alan}`, formula)}
                              className="shrink-0 text-slate-500 hover:text-teal-700"
                              title="Formülü Kopyala"
                            >
                              {copiedId === `${col.col}-${col.alan}` ? (
                                <Check className="h-3.5 w-3.5 text-teal-700" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2: Core Formulas Library */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          02. Bakiye, KDV ve Vade Hesaplama Formülleri
        </h3>

        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {FORMULA_GUIDE_ITEMS.map((item) => {
            const code = formulaLang === 'TR' ? item.trFormul : item.enFormul;
            return (
              <div key={item.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-teal-800">{item.sayfa}</div>
                    <h4 className="mt-0.5 text-sm font-semibold text-slate-900">
                      {item.baslik}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, code)}
                    className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {copiedId === item.id ? (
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
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.amac}
                </p>
                <div className="mt-3 overflow-x-auto rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900">
                  {code}
                </div>
                <div className="mt-2 text-[11px] text-slate-500">
                  {item.parametreNotu}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Aging Logic Explanation */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          03. Borç ve Alacak Yaşlandırma (Aging) Mantığı
        </h3>

        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-sm leading-relaxed text-slate-600">
            Yaşlandırma analizi, açık fatura bakiyelerinin tahsilat veya ödeme riskini
            gecikme süresine göre sınıflandırır. Yalnızca{' '}
            <span className="font-mono text-slate-900">Kalan_Bakiye &gt; 0</span> olan
            faturalar yaşlandırmaya girer; tam ödenmiş faturalar doğrudan{' '}
            <span className="font-mono text-slate-900">Kapalı</span> durumuna geçer.
          </p>

          <div className="mt-4 overflow-x-auto rounded border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 font-semibold text-slate-700">
                <tr>
                  <th className="border-b border-r border-slate-200 px-4 py-2.5">
                    Yaşlandırma Dilimi
                  </th>
                  <th className="border-b border-r border-slate-200 px-4 py-2.5 font-mono">
                    Gecikme Günü Koşulu
                  </th>
                  <th className="border-b border-slate-200 px-4 py-2.5">
                    Finansal Aksiyon ve Risk Yorumu
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-medium">
                    Vadesi Gelmemiş
                  </td>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono">
                    Gecikme = 0 (BUGÜN &le; Vade)
                  </td>
                  <td className="px-4 py-2.5">
                    Normal vadeli açık bakiye. Vade tarihine 7 gün ve daha az kaldığında
                    &ldquo;Vadesi Yaklaşıyor&rdquo; erken uyarısı verilir.
                  </td>
                </tr>
                <tr>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-medium">
                    0-30 Gün
                  </td>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono">
                    1 &le; Gecikme &le; 30
                  </td>
                  <td className="px-4 py-2.5">
                    Kısa vadeli gecikme. Standart e-posta / telefon ile ödeme planı hatırlatması yapılır.
                  </td>
                </tr>
                <tr>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-medium text-amber-800">
                    31-60 Gün
                  </td>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono">
                    31 &le; Gecikme &le; 60
                  </td>
                  <td className="px-4 py-2.5">
                    Orta düzey tahsilat riski. Yeni açık hesap satışlarında cari risk limiti dondurulur.
                  </td>
                </tr>
                <tr>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-medium text-red-700">
                    61-90 Gün
                  </td>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono">
                    61 &le; Gecikme &le; 90
                  </td>
                  <td className="px-4 py-2.5">
                    Yüksek riskli alacak. Yazılı cari mutabakat ve yapılandırma takvimi talep edilir.
                  </td>
                </tr>
                <tr>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono font-medium text-red-700">
                    90+ Gün
                  </td>
                  <td className="border-r border-slate-200 px-4 py-2.5 font-mono">
                    Gecikme &gt; 90
                  </td>
                  <td className="px-4 py-2.5">
                    Şüpheli alacak / hukuki takip adayı. Ay sonu kapanışında yönetici onayına sunulur.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
