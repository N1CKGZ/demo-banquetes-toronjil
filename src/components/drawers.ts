import { BUSINESS_INFO, type MenuDish } from '../data/menu';
import type { QuoteSummary } from './estimator';
import { createFocusTrap, type FocusTrapHandle } from './focusTrap';
import type { MotionController } from '../motion/choreography';

export interface DrawersHandle {
  openProposal: () => void;
  updateProposal: (dishes: MenuDish[], quote: QuoteSummary, waMessage: string) => void;
}

export function initDrawers(
  motion: MotionController,
  onRemoveDish: (dishId: string) => void,
  onGoToAgenda: () => void
): DrawersHandle {
  // Mobile nav drawer
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileBackdrop = document.getElementById('mobile-nav-dialog');
  const mobileClose = document.getElementById('mobile-nav-close');
  const mobileLinks = mobileBackdrop?.querySelectorAll<HTMLAnchorElement>('.mobile-nav-link');

  // Proposal drawer
  const proposalBtn = document.getElementById('header-proposal-btn');
  const proposalBadge = document.getElementById('header-proposal-count');
  const proposalBackdrop = document.getElementById('proposal-dialog');
  const proposalClose = document.getElementById('proposal-close');
  const proposalBody = document.getElementById('proposal-body');
  const proposalWaLink = document.getElementById('proposal-wa-link') as HTMLAnchorElement | null;
  const proposalAgendaBtn = document.getElementById('proposal-agenda-btn');

  let mobileTrap: FocusTrapHandle | null = null;
  let proposalTrap: FocusTrapHandle | null = null;

  const setOpen = (
    backdrop: HTMLElement | null,
    trigger: HTMLElement | null,
    trap: FocusTrapHandle | null,
    open: boolean
  ) => {
    if (!backdrop) return;
    backdrop.dataset.open = String(open);
    backdrop.setAttribute('aria-hidden', String(!open));
    trigger?.setAttribute('aria-expanded', String(open));
    if (open) {
      motion.pauseScroll();
      document.body.style.overflow = 'hidden';
      trap?.activate();
    } else {
      document.body.style.overflow = '';
      motion.resumeScroll();
      trap?.deactivate();
    }
  };

  if (mobileBackdrop) {
    mobileTrap = createFocusTrap(mobileBackdrop, () =>
      setOpen(mobileBackdrop, mobileBtn, mobileTrap, false)
    );
    mobileBtn?.addEventListener('click', () =>
      setOpen(mobileBackdrop, mobileBtn, mobileTrap, true)
    );
    mobileClose?.addEventListener('click', () =>
      setOpen(mobileBackdrop, mobileBtn, mobileTrap, false)
    );
    mobileBackdrop.addEventListener('click', (e) => {
      if (e.target === mobileBackdrop) setOpen(mobileBackdrop, mobileBtn, mobileTrap, false);
    });
    mobileLinks?.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        setOpen(mobileBackdrop, mobileBtn, mobileTrap, false);
        if (href?.startsWith('#')) {
          const target = document.querySelector<HTMLElement>(href);
          if (target) {
            e.preventDefault();
            motion.scrollToElement(target);
          }
        }
      });
    });
  }

  if (proposalBackdrop) {
    proposalTrap = createFocusTrap(proposalBackdrop, () =>
      setOpen(proposalBackdrop, proposalBtn, proposalTrap, false)
    );
    proposalBtn?.addEventListener('click', () =>
      setOpen(proposalBackdrop, proposalBtn, proposalTrap, true)
    );
    proposalClose?.addEventListener('click', () =>
      setOpen(proposalBackdrop, proposalBtn, proposalTrap, false)
    );
    proposalBackdrop.addEventListener('click', (e) => {
      if (e.target === proposalBackdrop) {
        setOpen(proposalBackdrop, proposalBtn, proposalTrap, false);
      }
    });
    proposalAgendaBtn?.addEventListener('click', () => {
      setOpen(proposalBackdrop, proposalBtn, proposalTrap, false);
      onGoToAgenda();
    });
  }

  const updateProposal = (dishes: MenuDish[], quote: QuoteSummary, waMessage: string) => {
    if (proposalBadge) {
      proposalBadge.textContent = String(dishes.length);
      proposalBadge.dataset.empty = String(dishes.length === 0);
    }
    if (proposalBtn) {
      proposalBtn.setAttribute(
        'aria-label',
        `Abrir propuesta de evento, ${dishes.length} platillos guardados`
      );
    }

    if (proposalBody) {
      const dishesHtml =
        dishes.length > 0
          ? dishes
              .map(
                (dish) => `
            <div class="tray-item">
              <div>
                <div class="spec-mono">${dish.code} · $${dish.pricePerGuest} MXN / pax</div>
                <strong style="display:block; margin-top:0.2rem; font-size:0.95rem;">${dish.name}</strong>
              </div>
              <button
                type="button"
                class="tray-item-remove"
                data-remove-dish="${dish.id}"
                aria-label="Quitar ${dish.name}"
              >
                ×
              </button>
            </div>
          `
              )
              .join('')
          : `<p class="dish-desc">Aún no has agregado platillos específicos de la carta. Puedes incluir opciones desde la sección <strong>Carta</strong> o enviar directamente tu cotización base.</p>`;

      proposalBody.innerHTML = `
        <div class="info-card" style="padding:1rem 1.1rem;">
          <span class="info-key">Cotización base en curso</span>
          <strong style="font-family:var(--font-display); font-size:1.3rem;">${quote.occasionLabel} · ${quote.guests} personas</strong>
          <span class="spec-mono">${quote.formatLabel} · ${quote.serviceLabel}</span>
          <span class="spec-mono" style="color:var(--accent-toronjil); font-weight:600;">
            Estimado: $${quote.total.toLocaleString('es-MX')} MXN ($${quote.pricePerGuest}/pax)
          </span>
        </div>
        <div>
          <span class="info-key" style="display:block; margin-bottom:0.65rem;">Platillos seleccionados de la carta (${dishes.length})</span>
          <div style="display:flex; flex-direction:column; gap:0.6rem;">
            ${dishesHtml}
          </div>
        </div>
      `;

      proposalBody.querySelectorAll<HTMLButtonElement>('[data-remove-dish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.removeDish;
          if (id) onRemoveDish(id);
        });
      });
    }

    if (proposalWaLink) {
      proposalWaLink.href = `https://wa.me/${BUSINESS_INFO.phoneMobileRaw}?text=${encodeURIComponent(waMessage)}`;
    }
  };

  return {
    openProposal: () => setOpen(proposalBackdrop, proposalBtn, proposalTrap, true),
    updateProposal,
  };
}
