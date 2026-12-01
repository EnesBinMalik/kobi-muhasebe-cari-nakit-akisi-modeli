import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { LINKEDIN_CONTENT } from '../data/documentationData';

interface LinkedinAssignmentViewProps {
  onDownloadExcel: () => void;
}

export const LinkedinAssignmentView: React.FC<LinkedinAssignmentViewProps> = ({
  onDownloadExcel,
}) => {
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedBlock(key);
    setTimeout(() => setCopiedBlock(null), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Assignment Header Card */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-teal-800">
              Microsoft Excel’de Ön Muhasebe · Proje ve Ödev Sunum Paketi
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              KOBİ Cari Hesap, Fatura ve Nakit Akışı Takip Modeli
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Hazırlayan: Enes Öztürk</span>
              <span aria-hidden="true">·</span>
              <span>Bilgisayar Programcılığı Mezunu</span>
              <span aria-hidden="true">·</span>
              <span>5 İlişkisel Çalışma Sayfası</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onDownloadExcel}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
          >
            <Download className="h-4 w-4" />
            Örnek Excel Dosyasını İndir (.xlsx)
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 md:grid-cols-3">
          <div>
            <div className="text-xs font-semibold text-slate-900">Hedef Problem</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              KOBİ ve serbest hizmet sağlayıcıların fatura, tahsilat, kasa/banka ve vade
              yaşlandırma süreçlerini tek bir hatasız ön muhasebe defterinde toplamak.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-900">Teknik Mimari</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Primary/Foreign Key mantığıyla bağlanmış 5 Excel sayfası, ÇOKETOPLA / DÜŞEYARA
              formülleri, veri doğrulama listeleri ve dinamik yaşlandırma dilimleri.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-900">İş Hayatı Karşılığı</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Gecikmiş alacak/borç erken uyarıları, müşteri risk limiti denetimi ve sıfır
              fark hedefli ay sonu cari/KDV/banka mutabakat tabloları.
            </p>
          </div>
        </div>
      </div>

      {/* LinkedIn Short Summary */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              LinkedIn Projeler Bölümü — Kısa Özet Metni
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Öne çıkan özet kartları veya CV proje açıklaması için uygundur.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                'short',
                `${LINKEDIN_CONTENT.baslik}\n\n${LINKEDIN_CONTENT.kisaOzet}`
              )
            }
            className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {copiedBlock === 'short' ? (
              <>
                <Check className="h-3.5 w-3.5 text-teal-700" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Metni Kopyala
              </>
            )}
          </button>
        </div>

        <div className="mt-4 space-y-2 text-sm leading-relaxed text-slate-800">
          <div className="font-semibold text-slate-900">{LINKEDIN_CONTENT.baslik}</div>
          <p className="text-slate-700">{LINKEDIN_CONTENT.kisaOzet}</p>
        </div>
      </div>

      {/* LinkedIn Detailed Project Description */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              LinkedIn Projeler & Gönderi — Kapsamlı Profesyonel Proje Metni
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Bilgisayar Programcılığı ve Finansal Süreçler odağını vurgulayan tam metin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('full', LINKEDIN_CONTENT.detayliMetin)}
            className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
          >
            {copiedBlock === 'full' ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Tam Metni Kopyala
              </>
            )}
          </button>
        </div>

        <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
          {LINKEDIN_CONTENT.detayliMetin}
        </pre>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <div className="text-xs font-semibold text-slate-700">
            LinkedIn Yetenek Etiketleri (Skills):
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {LINKEDIN_CONTENT.anahtarBeceriler.map((skill, idx) => (
              <React.Fragment key={skill}>
                <span className="font-medium text-slate-800">{skill}</span>
                {idx < LINKEDIN_CONTENT.anahtarBeceriler.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
