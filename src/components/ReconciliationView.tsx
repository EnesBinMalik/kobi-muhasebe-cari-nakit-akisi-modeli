import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  HesaplananCariKart,
  HesaplananFatura,
  HesaplananTahsilat,
  MonthEndCheckItem,
} from '../types/accounting';
import { formatTL } from '../utils/calculations';

interface ReconciliationViewProps {
  cariler: HesaplananCariKart[];
  faturalar: HesaplananFatura[];
  tahsilatlar: HesaplananTahsilat[];
  checklist: MonthEndCheckItem[];
  onToggleCheck: (id: string) => void;
}

export const ReconciliationView: React.FC<ReconciliationViewProps> = ({
  cariler,
  faturalar,
  tahsilatlar,
  checklist,
  onToggleCheck,
}) => {
  const checks = useMemo(() => {
    // 1. Fatura Odenen Toplam vs Tahsilat Fatura Eslesmeli Toplam
    const faturaOdenenToplam = faturalar.reduce(
      (s, f) => s + f.odenenTahsilEdilen,
      0
    );
    const tahsilatFaturaEslesmeli = tahsilatlar
      .filter((t) => t.faturaNo !== 'Açılış / Avans')
      .reduce((s, t) => s + t.tutar, 0);
    const faturaTahsilatFarki = Math.round((faturaOdenenToplam - tahsilatFaturaEslesmeli) * 100) / 100;

    // 2. Cari Kartlar Net Bakiye Toplamı vs (Açılış + Satış - Alış - Tahsilat + Ödeme)
    const cariNetToplam = cariler.reduce((s, c) => s + c.guncelNetBakiye, 0);
    const acilisToplam = cariler.reduce((s, c) => s + c.acilisBakiyesi, 0);
    const satisToplam = faturalar
      .filter((f) => f.faturaTuru === 'Satış Faturası')
      .reduce((s, f) => s + f.genelToplam, 0);
    const alisToplam = faturalar
      .filter((f) => f.faturaTuru === 'Alış / Gider Faturası')
      .reduce((s, f) => s + f.genelToplam, 0);
    const tahsilatToplam = tahsilatlar
      .filter((t) => t.islemYonu === 'Tahsilat (Giriş)')
      .reduce((s, t) => s + t.tutar, 0);
    const odemeToplam = tahsilatlar
      .filter((t) => t.islemYonu === 'Ödeme (Çıkış)')
      .reduce((s, t) => s + t.tutar, 0);

    const teorikCariBakiye =
      Math.round(
        (acilisToplam + satisToplam + odemeToplam - alisToplam - tahsilatToplam) * 100
      ) / 100;
    const cariMutabakatFarki = Math.round((cariNetToplam - teorikCariBakiye) * 100) / 100;

    // 3. Risk limiti aşan cariler ve 60+ gün gecikmiş faturalar
    const limitAsanlar = cariler.filter((c) => c.riskDurumu === 'Limit Aşımı');
    const kritikGecikmeler = faturalar.filter(
      (f) => f.gecikmeGunu > 60 && f.kalanBakiye > 0
    );

    return {
      faturaOdenenToplam,
      tahsilatFaturaEslesmeli,
      faturaTahsilatFarki,
      cariNetToplam,
      teorikCariBakiye,
      cariMutabakatFarki,
      limitAsanlar,
      kritikGecikmeler,
    };
  }, [cariler, faturalar, tahsilatlar]);

  const completedCount = checklist.filter((c) => c.tamamlandi).length;

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Ay Sonu Mutabakat Kontrol Paneli
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Dönem kapanışı öncesinde defter sayfaları arasındaki matematiksel tutarlılığı
          otomatik test edin, risk limiti aşan veya 60+ gün geciken carileri tespit edip
          6 adımlı ay sonu kontrol listesini tamamlayın.
        </p>
      </div>

      {/* Live Cross-Sheet Integrity Checks */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          01. Otomatik Çapraz Sayfa Tutarlılık Testleri (Canlı Veriden Hesaplanır)
        </h3>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  Kontrol A · Fatura – Tahsilat Eşleşme Sağlaması
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  Gelir_Gider_Fatura_Kayitlari vs. Tahsilat_Odeme_Hareketleri
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold ${
                  checks.faturaTahsilatFarki === 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {checks.faturaTahsilatFarki === 0 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Mutabık (0,00 TL)
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Fark Var
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Fatura Sayfası Ödenen/Tahsil Edilen Toplamı:</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatTL(checks.faturaOdenenToplam)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tahsilat Sayfası Fatura Eşleşmeli Toplam:</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatTL(checks.tahsilatFaturaEslesmeli)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-slate-900">
                <span>Mutabakat Farkı:</span>
                <span className="font-mono tabular-nums">
                  {formatTL(checks.faturaTahsilatFarki)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  Kontrol B · Mizan & Cari Bakiye Denkliği
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  Cari_Kartlar Net Toplamı vs. Hareketler Denkliği
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold ${
                  checks.cariMutabakatFarki === 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {checks.cariMutabakatFarki === 0 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Mutabık (0,00 TL)
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Fark Var
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Cari_Kartlar!K:K Toplam Net Bakiye:</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatTL(checks.cariNetToplam)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Açılış + Satış + Ödeme − Alış − Tahsilat:</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {formatTL(checks.teorikCariBakiye)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-slate-900">
                <span>Denklik Farkı:</span>
                <span className="font-mono tabular-nums">
                  {formatTL(checks.cariMutabakatFarki)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alerts: Risk Limit Exceeded & Critical Overdue */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          02. Dönem Sonu Risk ve Gecikme Uyarıları
        </h3>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold text-slate-800">
              Risk Limitini Aşan Cariler ({checks.limitAsanlar.length})
            </div>
            {checks.limitAsanlar.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Risk limitini aşan cari hesap bulunmuyor.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-xs">
                {checks.limitAsanlar.map((c) => (
                  <li key={c.cariKodu} className="flex items-center justify-between py-2">
                    <div>
                      <span className="font-mono font-semibold text-slate-800">
                        {c.cariKodu}
                      </span>{' '}
                      · {c.cariUnvani}
                    </div>
                    <div className="font-mono font-semibold text-red-700 tabular-nums">
                      {formatTL(c.guncelNetBakiye)} / Limit: {formatTL(c.riskLimiti)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold text-slate-800">
              60+ Gün Gecikmiş Kritik Faturalar ({checks.kritikGecikmeler.length})
            </div>
            {checks.kritikGecikmeler.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                60 günden fazla gecikmiş açık fatura bulunmuyor.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-xs">
                {checks.kritikGecikmeler.map((f) => (
                  <li key={f.faturaNo} className="flex items-center justify-between py-2">
                    <div>
                      <span className="font-mono font-semibold text-slate-800">
                        {f.faturaNo}
                      </span>{' '}
                      · {f.cariUnvani}
                    </div>
                    <div className="font-mono font-semibold text-red-700 tabular-nums">
                      {f.gecikmeGunu} gün · {formatTL(f.kalanBakiye)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Interactive 6-Step Checklist */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            03. Ay Sonu Mutabakat Kontrol Adımları
          </h3>
          <span className="font-mono text-xs font-medium text-slate-600">
            {completedCount} / {checklist.length} adım tamamlandı
          </span>
        </div>

        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {checklist.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-4 p-5 transition-colors hover:bg-slate-50/70"
            >
              <input
                type="checkbox"
                checked={item.tamamlandi}
                onChange={() => onToggleCheck(item.id)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-teal-800">
                    Adım {item.adimNo}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.kategori}</span>
                </div>
                <div
                  className={`mt-1 text-sm font-semibold ${
                    item.tamamlandi ? 'text-slate-500 line-through' : 'text-slate-900'
                  }`}
                >
                  {item.baslik}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.aciklama}
                </p>
                <div className="mt-2 overflow-x-auto rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700">
                  {item.excelKontrolFormulu}
                </div>
              </div>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
};
