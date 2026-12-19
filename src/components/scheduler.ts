import { BUSINESS_INFO } from '../data/menu';
import type { QuoteSummary } from './estimator';

export interface SchedulerHandle {
  preloadFromQuote: (summary: QuoteSummary, selectedDishNames: string[]) => void;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buildIcsContent(params: {
  title: string;
  description: string;
  dateIso: string;
  timeHHMM: string;
  durationMin: number;
}): string {
  const [y, m, d] = params.dateIso.split('-').map(Number);
  const [hh, mm] = params.timeHHMM.split(':').map(Number);
  const start = new Date(y, m - 1, d, hh, mm);
  const end = new Date(start.getTime() + params.durationMin * 60_000);

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Banquetes El Toronjil//Chilpancingo//ES',
    'BEGIN:VEVENT',
    `UID:toronjil-${Date.now()}@chilpancingo.mx`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${params.title}`,
    `LOCATION:${BUSINESS_INFO.addressFull}`,
    `DESCRIPTION:${params.description.replace(/\n/g, '\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function initScheduler(): SchedulerHandle {
  const form = document.getElementById('agenda-form') as HTMLFormElement | null;
  const nameInput = document.getElementById('agenda-name') as HTMLInputElement | null;
  const phoneInput = document.getElementById('agenda-phone') as HTMLInputElement | null;
  const eventDateInput = document.getElementById('agenda-event-date') as HTMLInputElement | null;
  const tastingDateInput = document.getElementById('agenda-tasting-date') as HTMLInputElement | null;
  const slotGrid = document.getElementById('agenda-slot-grid');
  const slotHint = document.getElementById('agenda-slot-hint');
  const notesInput = document.getElementById('agenda-notes') as HTMLTextAreaElement | null;
  const errorEl = document.getElementById('agenda-error');
  const feedbackEl = document.getElementById('agenda-feedback');

  if (!form || !slotGrid || !tastingDateInput || !eventDateInput) {
    return { preloadFromQuote: () => {} };
  }

  let selectedSlot = '';
  let minLeadDays = 4;

  // Set realistic default dates (tasting tomorrow, event in 14 days)
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const twoWeeks = new Date(today);
  twoWeeks.setDate(today.getDate() + 14);

  tastingDateInput.min = toIsoDate(tomorrow);
  tastingDateInput.value = toIsoDate(tomorrow);
  eventDateInput.min = toIsoDate(new Date(today.getTime() + minLeadDays * 86_400_000));
  eventDateInput.value = toIsoDate(twoWeeks);

  const renderSlotsForDate = (isoDate: string) => {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const dayRule = BUSINESS_INFO.scheduleByDay[dt.getDay()];

    slotGrid.innerHTML = '';
    selectedSlot = '';

    // 45-minute tasting/consultation slots ending at least 45 min before closing
    const slots: string[] = [];
    for (let mins = dayRule.open + 60; mins <= dayRule.close - 45; mins += 90) {
      const hh = Math.floor(mins / 60);
      const mm = mins % 60;
      slots.push(`${pad(hh)}:${pad(mm)}`);
    }

    if (slotHint) {
      const closeH = `${pad(Math.floor(dayRule.close / 60))}:${pad(dayRule.close % 60)}`;
      slotHint.textContent = `${dayRule.label}: horario de cocina 08:00 a ${closeH} h · Citas de 45 min en Col. Temixco II.`;
    }

    slots.forEach((slot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';
      btn.textContent = `${slot} h`;
      const isDefault = idx === 1 || (slots.length === 1 && idx === 0);
      if (isDefault) selectedSlot = slot;
      btn.setAttribute('aria-pressed', String(isDefault));

      btn.addEventListener('click', () => {
        selectedSlot = slot;
        slotGrid.querySelectorAll<HTMLButtonElement>('.slot-btn').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
      slotGrid.appendChild(btn);
    });
  };

  renderSlotsForDate(tastingDateInput.value);
  tastingDateInput.addEventListener('change', () => {
    if (tastingDateInput.value) {
      renderSlotsForDate(tastingDateInput.value);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }

    const clientName = nameInput?.value.trim() ?? '';
    const clientPhone = phoneInput?.value.trim() ?? '';
    const eventDate = eventDateInput.value;
    const tastingDate = tastingDateInput.value;
    const notes = notesInput?.value.trim() ?? '';

    if (!clientName || clientPhone.replace(/\D/g, '').length < 10) {
      if (errorEl) {
        errorEl.textContent = 'Por favor escribe tu nombre completo y un teléfono de 10 dígitos.';
        errorEl.hidden = false;
      }
      return;
    }

    if (!eventDate || !tastingDate || !selectedSlot) {
      if (errorEl) {
        errorEl.textContent = 'Selecciona fecha de tu evento, fecha de cita y horario disponible.';
        errorEl.hidden = false;
      }
      return;
    }

    const minAllowedEvent = new Date();
    minAllowedEvent.setHours(0, 0, 0, 0);
    minAllowedEvent.setDate(minAllowedEvent.getDate() + minLeadDays);
    const chosenEvent = new Date(`${eventDate}T00:00:00`);

    if (chosenEvent < minAllowedEvent) {
      if (errorEl) {
        errorEl.textContent = `Para este formato requerimos al menos ${minLeadDays} días de anticipación para compras y horneado.`;
        errorEl.hidden = false;
      }
      return;
    }

    const summaryText = [
      `Solicitud de cita / degustación — ${BUSINESS_INFO.name}`,
      `Nombre: ${clientName}`,
      `Teléfono: ${clientPhone}`,
      `Fecha del evento: ${formatReadableDate(eventDate)}`,
      `Cita en cocina (Temixco II): ${formatReadableDate(tastingDate)} a las ${selectedSlot} h`,
      notes ? `Detalles de propuesta:\n${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/${BUSINESS_INFO.phoneMobileRaw}?text=${encodeURIComponent(summaryText)}`;
    const mailUrl = `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(
      `Cotización y degustación — ${clientName}`
    )}&body=${encodeURIComponent(summaryText)}`;

    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.innerHTML = `
        <div>
          <strong>Pre-registro de degustación listo para ${clientName}</strong>
          <p class="spec-mono" style="margin-top:0.3rem;">
            Cita: ${formatReadableDate(tastingDate)} · ${selectedSlot} h · Evento: ${formatReadableDate(eventDate)}
          </p>
        </div>
        <div class="agenda-feedback-actions">
          <a class="btn btn-primary" href="${waUrl}" target="_blank" rel="noopener noreferrer">
            Confirmar por WhatsApp
          </a>
          <a class="btn btn-secondary" href="${mailUrl}">
            Enviar por correo
          </a>
          <button type="button" class="btn btn-secondary" id="btn-download-ics">
            Guardar en calendario (.ics)
          </button>
        </div>
      `;

      const icsBtn = document.getElementById('btn-download-ics');
      icsBtn?.addEventListener('click', () => {
        const ics = buildIcsContent({
          title: `Degustación y cotización — ${BUSINESS_INFO.name}`,
          description: summaryText,
          dateIso: tastingDate,
          timeHHMM: selectedSlot,
          durationMin: 45,
        });
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cita-banquetes-el-toronjil.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  });

  return {
    preloadFromQuote(summary: QuoteSummary, selectedDishNames: string[]) {
      minLeadDays = summary.minLeadDays;
      const minDate = new Date();
      minDate.setDate(minDate.getDate() + minLeadDays);
      eventDateInput.min = toIsoDate(minDate);

      if (notesInput) {
        const extra =
          selectedDishNames.length > 0 ? `\nPlatillos de interés: ${selectedDishNames.join(', ')}` : '';
        notesInput.value = `${summary.occasionLabel} para ${summary.guests} personas (${summary.formatLabel}). Menú base: ${summary.entrada} + ${summary.fuerte}. Servicio: ${summary.serviceLabel}. Total estimado: $${summary.total.toLocaleString('es-MX')} MXN.${extra}`;
      }
      nameInput?.focus();
    },
  };
}
