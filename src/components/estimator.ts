import {
  BUSINESS_INFO,
  DELIVERY_ZONES,
  ENTRADA_CHOICES,
  EVENT_FORMATS,
  EVENT_OCCASIONS,
  FUERTE_CHOICES,
  SERVICE_TIERS,
} from '../data/menu';

export interface QuoteSummary {
  occasionLabel: string;
  guests: number;
  formatLabel: string;
  minLeadDays: number;
  entrada: string;
  fuerte: string;
  serviceLabel: string;
  zoneLabel: string;
  tablesCount: number;
  waitersCount: number;
  pricePerGuest: number;
  deliveryFee: number;
  total: number;
  deposit30: number;
  volumeDiscountPct: number;
}

export interface EstimatorHandle {
  getSummary: () => QuoteSummary;
  buildWhatsAppMessage: (extraDishes: string[]) => string;
}

function formatMXN(value: number): string {
  return `$${Math.round(value).toLocaleString('es-MX')} MXN`;
}

export function initEstimator(
  onQuoteChange: (summary: QuoteSummary) => void,
  onSendToAgenda: (summary: QuoteSummary) => void
): EstimatorHandle {
  const occasionsBox = document.getElementById('builder-occasions');
  const formatsBox = document.getElementById('builder-formats');
  const servicesBox = document.getElementById('builder-services');
  const guestsRange = document.getElementById('builder-guests-range') as HTMLInputElement | null;
  const guestsReadout = document.getElementById('builder-guests-readout');
  const guestsPresetsBox = document.getElementById('builder-guests-presets');
  const entradaSelect = document.getElementById('builder-entrada') as HTMLSelectElement | null;
  const fuerteSelect = document.getElementById('builder-fuerte') as HTMLSelectElement | null;
  const zoneSelect = document.getElementById('builder-zone') as HTMLSelectElement | null;

  // Live spec sheet elements
  const diagramSvg = document.getElementById('table-diagram-svg');
  const metricTables = document.getElementById('metric-tables');
  const metricWaiters = document.getElementById('metric-waiters');
  const metricPerGuest = document.getElementById('metric-per-guest');
  const specOccasion = document.getElementById('spec-occasion');
  const specFormat = document.getElementById('spec-format');
  const specMenu = document.getElementById('spec-menu');
  const specService = document.getElementById('spec-service');
  const specZone = document.getElementById('spec-zone');
  const specDiscount = document.getElementById('spec-discount');
  const specTotal = document.getElementById('spec-total');
  const specDeposit = document.getElementById('spec-deposit');
  const specNote = document.getElementById('spec-occasion-note');
  const btnToAgenda = document.getElementById('btn-quote-to-agenda');
  const btnWhatsApp = document.getElementById('btn-quote-whatsapp') as HTMLAnchorElement | null;

  const state = {
    occasionId: EVENT_OCCASIONS[0].id,
    guests: 120,
    formatId: 'gala-3',
    entrada: ENTRADA_CHOICES[0],
    fuerte: FUERTE_CHOICES[0],
    serviceId: 'meseros',
    zoneId: DELIVERY_ZONES[0].id,
  };

  const GUEST_PRESETS = [30, 60, 100, 150, 220, 300];

  const computeSummary = (): QuoteSummary => {
    const occasion = EVENT_OCCASIONS.find((o) => o.id === state.occasionId) ?? EVENT_OCCASIONS[0];
    const format = EVENT_FORMATS.find((f) => f.id === state.formatId) ?? EVENT_FORMATS[0];
    const service = SERVICE_TIERS.find((s) => s.id === state.serviceId) ?? SERVICE_TIERS[0];
    const zone = DELIVERY_ZONES.find((z) => z.id === state.zoneId) ?? DELIVERY_ZONES[0];

    const volumeDiscountPct = state.guests >= 200 ? 8 : state.guests >= 120 ? 5 : 0;
    const rawPerGuest = format.basePrice + service.pricePerGuest;
    const pricePerGuest = Math.round(rawPerGuest * (1 - volumeDiscountPct / 100));
    const total = pricePerGuest * state.guests + zone.fee;
    const deposit30 = Math.round(total * 0.3);
    const tablesCount = Math.ceil(state.guests / 10);
    const waitersCount = service.includesWaiters ? Math.max(2, Math.ceil(state.guests / 15)) : 0;

    return {
      occasionLabel: occasion.label,
      guests: state.guests,
      formatLabel: format.label,
      minLeadDays: format.minLeadDays,
      entrada: state.entrada,
      fuerte: state.fuerte,
      serviceLabel: service.label,
      zoneLabel: zone.label,
      tablesCount,
      waitersCount,
      pricePerGuest,
      deliveryFee: zone.fee,
      total,
      deposit30,
      volumeDiscountPct,
    };
  };

  const buildWhatsAppMessage = (extraDishes: string[]): string => {
    const s = computeSummary();
    const lines = [
      `Hola ${BUSINESS_INFO.name}, me gustaría cotizar un evento en Chilpancingo:`,
      `• Evento: ${s.occasionLabel}`,
      `• Invitados estimados: ${s.guests} personas (${s.tablesCount} mesas de 10)`,
      `• Formato: ${s.formatLabel}`,
      `• Menú elegido: ${s.entrada} + ${s.fuerte}`,
      `• Montaje y servicio: ${s.serviceLabel}`,
      `• Zona: ${s.zoneLabel}`,
      `• Estimado total: ${formatMXN(s.total)} (${formatMXN(s.pricePerGuest)} / persona)`,
      `• Apartado sugerido (30%): ${formatMXN(s.deposit30)}`,
    ];
    if (extraDishes.length > 0) {
      lines.push(`• Platillos de carta de interés: ${extraDishes.join(', ')}`);
    }
    lines.push('¿Podrían confirmarme disponibilidad de fecha y degustación?');
    return lines.join('\n');
  };

  const renderTableDiagram = (tablesCount: number, includesWaiters: boolean) => {
    if (!diagramSvg) return;
    const shown = Math.min(tablesCount, 18);
    const cols = 6;
    const cellW = 48;
    const cellH = 42;
    const startX = 28;
    const startY = 26;

    let nodes = '';
    for (let i = 0; i < shown; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * cellW;
      const cy = startY + row * cellH;
      const fill = includesWaiters ? '#2E5A3E' : '#4B564E';
      nodes += `
        <g transform="translate(${cx}, ${cy})">
          <circle r="11" fill="#FAF8F4" stroke="${fill}" stroke-width="1.5" />
          <circle r="3.2" fill="${fill}" opacity="0.7" />
          <circle cx="0" cy="-15" r="1.8" fill="#8E3B28" opacity="0.65" />
          <circle cx="0" cy="15" r="1.8" fill="#8E3B28" opacity="0.65" />
          <circle cx="-15" cy="0" r="1.8" fill="#8E3B28" opacity="0.65" />
          <circle cx="15" cy="0" r="1.8" fill="#8E3B28" opacity="0.65" />
        </g>
      `;
    }

    const extraLabel =
      tablesCount > shown
        ? `<text x="304" y="138" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#4B564E">+${tablesCount - shown} mesas adicionales</text>`
        : `<text x="304" y="138" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#4B564E">Distribución estimada · 10 pax/mesa</text>`;

    diagramSvg.innerHTML = `${nodes}${extraLabel}`;
  };

  const renderControls = () => {
    if (occasionsBox) {
      occasionsBox.innerHTML = '';
      for (const occ of EVENT_OCCASIONS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.dataset.occasionId = occ.id;
        btn.setAttribute('aria-pressed', String(occ.id === state.occasionId));
        btn.innerHTML = `
          <span class="choice-title">${occ.label}</span>
          <span class="choice-meta">Sugerido: ${occ.suggestedGuests} pax</span>
        `;
        btn.addEventListener('click', () => {
          state.occasionId = occ.id;
          state.guests = occ.suggestedGuests;
          state.formatId = occ.suggestedFormat;
          if (guestsRange) guestsRange.value = String(state.guests);
          syncUI();
        });
        occasionsBox.appendChild(btn);
      }
    }

    if (formatsBox) {
      formatsBox.innerHTML = '';
      for (const fmt of EVENT_FORMATS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.dataset.formatId = fmt.id;
        btn.setAttribute('aria-pressed', String(fmt.id === state.formatId));
        btn.innerHTML = `
          <span class="choice-title">${fmt.label}</span>
          <span class="choice-meta">${formatMXN(fmt.basePrice)} / persona</span>
          <span class="choice-detail">${fmt.detail}</span>
        `;
        btn.addEventListener('click', () => {
          state.formatId = fmt.id;
          syncUI();
        });
        formatsBox.appendChild(btn);
      }
    }

    if (servicesBox) {
      servicesBox.innerHTML = '';
      for (const srv of SERVICE_TIERS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.dataset.serviceId = srv.id;
        btn.setAttribute('aria-pressed', String(srv.id === state.serviceId));
        const priceLabel = srv.pricePerGuest === 0 ? 'Incluido' : `+$${srv.pricePerGuest} MXN / pax`;
        btn.innerHTML = `
          <span class="choice-title">${srv.label}</span>
          <span class="choice-meta">${priceLabel}</span>
          <span class="choice-detail">${srv.detail}</span>
        `;
        btn.addEventListener('click', () => {
          state.serviceId = srv.id;
          syncUI();
        });
        servicesBox.appendChild(btn);
      }
    }

    if (guestsPresetsBox) {
      guestsPresetsBox.innerHTML = '';
      for (const preset of GUEST_PRESETS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.dataset.presetGuests = String(preset);
        btn.textContent = `${preset} pax`;
        btn.addEventListener('click', () => {
          state.guests = preset;
          if (guestsRange) guestsRange.value = String(preset);
          syncUI();
        });
        guestsPresetsBox.appendChild(btn);
      }
    }

    if (entradaSelect) {
      entradaSelect.innerHTML = ENTRADA_CHOICES.map(
        (item) => `<option value="${item}">${item}</option>`
      ).join('');
      entradaSelect.value = state.entrada;
      entradaSelect.addEventListener('change', () => {
        state.entrada = entradaSelect.value;
        syncUI();
      });
    }

    if (fuerteSelect) {
      fuerteSelect.innerHTML = FUERTE_CHOICES.map(
        (item) => `<option value="${item}">${item}</option>`
      ).join('');
      fuerteSelect.value = state.fuerte;
      fuerteSelect.addEventListener('change', () => {
        state.fuerte = fuerteSelect.value;
        syncUI();
      });
    }

    if (zoneSelect) {
      zoneSelect.innerHTML = DELIVERY_ZONES.map((z) => {
        const feeText = z.fee === 0 ? 'Sin costo' : `+$${z.fee} MXN`;
        return `<option value="${z.id}">${z.label} (${feeText})</option>`;
      }).join('');
      zoneSelect.value = state.zoneId;
      zoneSelect.addEventListener('change', () => {
        state.zoneId = zoneSelect.value;
        syncUI();
      });
    }

    guestsRange?.addEventListener('input', () => {
      state.guests = Number(guestsRange.value);
      syncUI();
    });

    btnToAgenda?.addEventListener('click', () => {
      onSendToAgenda(computeSummary());
    });
  };

  const syncUI = () => {
    occasionsBox?.querySelectorAll<HTMLButtonElement>('[data-occasion-id]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.occasionId === state.occasionId));
    });
    formatsBox?.querySelectorAll<HTMLButtonElement>('[data-format-id]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.formatId === state.formatId));
    });
    servicesBox?.querySelectorAll<HTMLButtonElement>('[data-service-id]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.serviceId === state.serviceId));
    });
    guestsPresetsBox?.querySelectorAll<HTMLButtonElement>('[data-preset-guests]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.presetGuests) === state.guests));
    });

    const summary = computeSummary();
    const occasionObj = EVENT_OCCASIONS.find((o) => o.id === state.occasionId);

    if (guestsReadout) guestsReadout.textContent = `${summary.guests} invitados`;
    if (metricTables) metricTables.textContent = `${summary.tablesCount} mesas`;
    if (metricWaiters) {
      metricWaiters.textContent =
        summary.waitersCount > 0 ? `${summary.waitersCount} meseros` : 'Sin meseros';
    }
    if (metricPerGuest) metricPerGuest.textContent = `$${summary.pricePerGuest}`;

    if (specOccasion) specOccasion.textContent = summary.occasionLabel;
    if (specFormat) specFormat.textContent = summary.formatLabel;
    if (specMenu) specMenu.textContent = summary.fuerte;
    if (specService) specService.textContent = summary.serviceLabel;
    if (specZone) {
      specZone.textContent =
        summary.deliveryFee === 0 ? 'Sin cargo (zona urbana)' : formatMXN(summary.deliveryFee);
    }
    if (specDiscount) {
      specDiscount.textContent =
        summary.volumeDiscountPct > 0
          ? `−${summary.volumeDiscountPct}% aplicado por volumen`
          : 'A partir de 120 invitados (−5%)';
    }
    if (specTotal) specTotal.textContent = formatMXN(summary.total);
    if (specDeposit) {
      specDeposit.textContent = `Apartado 30%: ${formatMXN(summary.deposit30)} · Anticipación mín. ${summary.minLeadDays} días`;
    }
    if (specNote && occasionObj) {
      specNote.textContent = occasionObj.note;
    }

    const serviceObj = SERVICE_TIERS.find((s) => s.id === state.serviceId);
    renderTableDiagram(summary.tablesCount, Boolean(serviceObj?.includesWaiters));

    if (btnWhatsApp) {
      btnWhatsApp.href = `https://wa.me/${BUSINESS_INFO.phoneMobileRaw}?text=${encodeURIComponent(
        buildWhatsAppMessage([])
      )}`;
    }

    onQuoteChange(summary);
  };

  renderControls();
  syncUI();

  return {
    getSummary: computeSummary,
    buildWhatsAppMessage,
  };
}
