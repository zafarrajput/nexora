'use client';

import React, { useRef, useState } from 'react';
import { Heart, Download, Sparkles, CheckCircle2, FileText, X } from 'lucide-react';

interface WeddingCardMakerProps {
  asModal?: boolean;
  onClose?: () => void;
}

export default function WeddingCardMaker({ asModal = false, onClose }: WeddingCardMakerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [theme, setTheme] = useState<'mughal' | 'royal'>('mughal');
  const [groom, setGroom] = useState('Usman');
  const [bride, setBride] = useState('Ayesha');
  const [eventTitle, setEventTitle] = useState('Walima & Nikah Reception');
  const [dateTime, setDateTime] = useState('28 December 2026 • 7:30 PM');
  const [venue, setVenue] = useState('Mughal-e-Azam Banquet Hall, Lahore');
  const [note, setNote] = useState('With prayers and warm regards from both families');
  const [photoLock, setPhotoLock] = useState('0% Face Change • 85mm Hall Grade');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [manifestUrl, setManifestUrl] = useState('');
  const [deliveredNote, setDeliveredNote] = useState('');

  const renderCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1080;
    canvas.height = 1520;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1520);
    if (theme === 'mughal') {
      grad.addColorStop(0, '#1a0c12');
      grad.addColorStop(0.5, '#3b1420');
      grad.addColorStop(1, '#160a0e');
    } else {
      grad.addColorStop(0, '#0d1b2a');
      grad.addColorStop(0.5, '#1b263b');
      grad.addColorStop(1, '#0a121c');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1520);

    // Gold border frame
    ctx.strokeStyle = '#e6c27a';
    ctx.lineWidth = 8;
    ctx.strokeRect(56, 56, 968, 1408);
    ctx.lineWidth = 2;
    ctx.strokeRect(80, 80, 920, 1360);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3d59b';
    ctx.font = '600 28px Georgia, serif';
    ctx.fillText('BISMILLAH-IR-RAHMAN-IR-RAHIM', 540, 210);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(eventTitle, 540, 340);

    ctx.fillStyle = '#e6c27a';
    ctx.font = 'italic 86px Georgia, serif';
    ctx.fillText(`${groom}  &  ${bride}`, 540, 620);

    ctx.strokeStyle = 'rgba(230, 194, 122, 0.5)';
    ctx.beginPath();
    ctx.moveTo(280, 720);
    ctx.lineTo(800, 720);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 38px sans-serif';
    ctx.fillText(dateTime, 540, 860);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '32px sans-serif';
    ctx.fillText(venue, 540, 960);

    ctx.fillStyle = '#f3d59b';
    ctx.font = 'italic 28px Georgia, serif';
    ctx.fillText(note, 540, 1180);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '24px sans-serif';
    ctx.fillText(`Deliverable Spec: ${photoLock}`, 540, 1310);

    const pngUrl = canvas.toDataURL('image/png');
    setDownloadUrl(pngUrl);

    const brief = [
      `NEXORA WEDDING DELIVERABLE RECEIPT`,
      `Couple: ${groom} & ${bride}`,
      `Event: ${eventTitle}`,
      `Date & Time: ${dateTime}`,
      `Venue: ${venue}`,
      `Theme: ${theme === 'mughal' ? 'Mughal Gold' : 'Royal Navy'}`,
      `Photo / Face Guardrail: ${photoLock}`,
      `Family Note: ${note}`,
      `Status: Ready for client print & WhatsApp approval`,
    ].join('\n');

    if (manifestUrl) URL.revokeObjectURL(manifestUrl);
    const blob = new Blob([brief], { type: 'text/plain;charset=utf-8' });
    setManifestUrl(URL.createObjectURL(blob));
    setDeliveredNote('Card PNG + Client Delivery Brief ready. No empty click — real file generated.');
  };

  const content = (
    <section
      id="shaadi-card"
      className="rounded-2xl border border-amber-400/35 bg-panel p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
            ZERO-COST WEDDING INVITATION &amp; DELIVERABLE STUDIO
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-white">
            <Heart size={19} className="text-amber-300" /> Shaadi Card Maker (PNG + Client Brief)
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme('mughal')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              theme === 'mughal' ? 'bg-amber-500 text-black' : 'border border-line text-slate-200'
            }`}
          >
            Mughal Gold
          </button>
          <button
            type="button"
            onClick={() => setTheme('royal')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              theme === 'royal' ? 'bg-amber-500 text-black' : 'border border-line text-slate-200'
            }`}
          >
            Royal Navy
          </button>
          {asModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Shaadi Card Popup"
              className="rounded-xl border border-line bg-background p-2 text-slate-200 hover:border-amber-400"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={groom}
              onChange={(e) => setGroom(e.target.value)}
              placeholder="Groom Name"
              className="rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={bride}
              onChange={(e) => setBride(e.target.value)}
              placeholder="Bride Name"
              className="rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
            />
          </div>
          <input
            type="text"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Event Title"
            className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            placeholder="Date & Time"
            className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Venue / Hall"
            className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            value={photoLock}
            onChange={(e) => setPhotoLock(e.target.value)}
            placeholder="Photo / Retouch Guardrail"
            className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Family Note"
            className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white"
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={renderCard}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Sparkles size={16} /> Generate Card &amp; Brief
            </button>
            {downloadUrl && (
              <a
                href={downloadUrl}
                download="nexora-shaadi-card.png"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-200"
              >
                <Download size={16} /> Download PNG
              </a>
            )}
            {manifestUrl && (
              <a
                href={manifestUrl}
                download="nexora-shaadi-deliverable-brief.txt"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-200"
              >
                <FileText size={16} /> Delivery Brief (.txt)
              </a>
            )}
          </div>

          {deliveredNote && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-300">
              <CheckCircle2 size={14} /> {deliveredNote}
            </p>
          )}
        </div>

        <div className="flex items-center justify-center rounded-2xl border border-line bg-background/80 p-4 lg:col-span-5">
          <canvas
            ref={canvasRef}
            className="max-h-[420px] w-auto rounded-xl border border-amber-400/25 shadow-2xl"
          />
        </div>
      </div>
    </section>
  );

  if (!asModal) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl">
        {content}
      </div>
    </div>
  );
}

// pricing redirect wired for wedding-card: /pricing?from=wedding-card
