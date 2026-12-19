import { MENU_CATEGORIES, MENU_DISHES, type MenuCategoryId, type MenuDish } from '../data/menu';
import { Flip, ScrollTrigger } from '../motion/choreography';

export interface CatalogCallbacks {
  isSelected: (dishId: string) => boolean;
  onToggleDish: (dish: MenuDish) => void;
}

function formatMXN(value: number): string {
  return `$${value.toLocaleString('es-MX')} MXN`;
}

export function initCatalog(callbacks: CatalogCallbacks): { syncButtons: () => void } {
  const filterBar = document.getElementById('menu-filter-bar');
  const grid = document.getElementById('menu-grid');
  const countEl = document.getElementById('menu-count');
  const liveEl = document.getElementById('menu-live');

  if (!filterBar || !grid) {
    return { syncButtons: () => {} };
  }

  let activeCategory: MenuCategoryId = 'todos';

  const renderFilters = () => {
    filterBar.innerHTML = '';
    for (const cat of MENU_CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.textContent = cat.label;
      btn.setAttribute('aria-pressed', String(cat.id === activeCategory));
      btn.addEventListener('click', () => {
        if (activeCategory === cat.id) return;
        activeCategory = cat.id;
        updateFilterState();
        applyFilter();
      });
      filterBar.appendChild(btn);
    }
  };

  const updateFilterState = () => {
    const buttons = Array.from(filterBar.querySelectorAll<HTMLButtonElement>('.filter-chip'));
    MENU_CATEGORIES.forEach((cat, idx) => {
      buttons[idx]?.setAttribute('aria-pressed', String(cat.id === activeCategory));
    });
  };

  const buildCard = (dish: MenuDish): HTMLElement => {
    const article = document.createElement('article');
    article.className = 'dish-card';
    article.dataset.category = dish.category;
    article.dataset.dishId = dish.id;

    const includesHtml = dish.includes.map((item) => `<li>${item}</li>`).join('');
    const tagHtml = dish.tag ? `<span class="dish-tag">${dish.tag}</span>` : '';

    article.innerHTML = `
      <div class="dish-media" data-curtain>
        <img
          src="${dish.image}"
          alt="${dish.imageAlt}"
          width="1040"
          height="780"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div class="dish-body">
        <div class="dish-meta-top">
          <span class="spec-mono">${dish.code} · ${dish.leadTime}</span>
          ${tagHtml}
        </div>
        <h3 class="dish-title">${dish.name}</h3>
        <p class="dish-desc">${dish.description}</p>
        <ul class="dish-includes">${includesHtml}</ul>
        <div class="dish-footer">
          <div class="dish-price-group">
            <span class="dish-price">${formatMXN(dish.pricePerGuest)} <span class="spec-mono">/ persona</span></span>
            <span class="dish-min">Mínimo ${dish.minGuests} personas · ${dish.courses}</span>
          </div>
          <button
            type="button"
            class="dish-add-btn"
            data-toggle-dish="${dish.id}"
            aria-pressed="false"
          >
            Incluir en propuesta
          </button>
        </div>
      </div>
    `;

    const addBtn = article.querySelector<HTMLButtonElement>('[data-toggle-dish]');
    addBtn?.addEventListener('click', () => {
      callbacks.onToggleDish(dish);
      syncButtons();
    });

    return article;
  };

  const renderAllCards = () => {
    grid.innerHTML = '';
    for (const dish of MENU_DISHES) {
      grid.appendChild(buildCard(dish));
    }
    syncButtons();
  };

  const syncButtons = () => {
    const buttons = grid.querySelectorAll<HTMLButtonElement>('[data-toggle-dish]');
    buttons.forEach((btn) => {
      const id = btn.dataset.toggleDish ?? '';
      const selected = callbacks.isSelected(id);
      btn.setAttribute('aria-pressed', String(selected));
      btn.textContent = selected ? 'En tu propuesta ✓' : 'Incluir en propuesta';
    });
  };

  const applyFilter = () => {
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.dish-card'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = prefersReduced ? null : Flip.getState(cards);

    let visibleCount = 0;
    cards.forEach((card) => {
      const matches = activeCategory === 'todos' || card.dataset.category === activeCategory;
      card.hidden = !matches;
      if (matches) visibleCount++;
    });

    if (countEl) {
      countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'opción' : 'opciones'}`;
    }
    if (liveEl) {
      const catLabel = MENU_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? '';
      liveEl.textContent = `Mostrando ${visibleCount} opciones en ${catLabel}.`;
    }

    if (state) {
      Flip.from(state, {
        duration: 0.45,
        ease: 'power2.out',
        scale: true,
        simple: true,
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  };

  renderFilters();
  renderAllCards();

  return { syncButtons };
}
