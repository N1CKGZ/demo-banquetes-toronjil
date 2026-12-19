import '@fontsource-variable/eb-garamond';
import '@fontsource-variable/instrument-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

import {
  ArrowRight,
  Calendar,
  ClipboardList,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
  createIcons,
} from 'lucide';

import type { MenuDish } from './data/menu';
import { initCatalog } from './components/catalog';
import { initDrawers } from './components/drawers';
import { initEstimator, type QuoteSummary } from './components/estimator';
import { initScheduler } from './components/scheduler';
import { initMotion } from './motion/choreography';

document.addEventListener('DOMContentLoaded', () => {
  createIcons({
    icons: {
      ArrowRight,
      Calendar,
      ClipboardList,
      Mail,
      MapPin,
      Menu,
      Phone,
      X,
    },
  });

  const motion = initMotion();
  const selectedDishes = new Map<string, MenuDish>();

  const scheduler = initScheduler();

  let latestQuote: QuoteSummary | null = null;
  let syncCatalogButtons: () => void = () => {};
  let estimatorRef: ReturnType<typeof initEstimator> | null = null;

  const syncAll = () => {
    if (!latestQuote || !estimatorRef) return;
    const dishList = Array.from(selectedDishes.values());
    const dishNames = dishList.map((d) => d.name);
    drawers.updateProposal(dishList, latestQuote, estimatorRef.buildWhatsAppMessage(dishNames));
  };

  const navigateToAgendaWithQuote = () => {
    if (latestQuote) {
      const dishNames = Array.from(selectedDishes.values()).map((d) => d.name);
      scheduler.preloadFromQuote(latestQuote, dishNames);
    }
    const agendaSection = document.getElementById('agenda');
    if (agendaSection) {
      motion.scrollToElement(agendaSection);
    }
  };

  const drawers = initDrawers(
    motion,
    (dishId) => {
      selectedDishes.delete(dishId);
      syncCatalogButtons();
      syncAll();
    },
    navigateToAgendaWithQuote
  );

  estimatorRef = initEstimator(
    (summary) => {
      latestQuote = summary;
      syncAll();
    },
    () => {
      navigateToAgendaWithQuote();
    }
  );

  const catalog = initCatalog({
    isSelected: (id) => selectedDishes.has(id),
    onToggleDish: (dish) => {
      if (selectedDishes.has(dish.id)) {
        selectedDishes.delete(dish.id);
      } else {
        selectedDishes.set(dish.id, dish);
      }
      syncAll();
    },
  });
  syncCatalogButtons = catalog.syncButtons;

  // Smooth anchor scrolling for in-page navigation links
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    if (anchor.classList.contains('mobile-nav-link')) return;
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector<HTMLElement>(href);
      if (target) {
        e.preventDefault();
        motion.scrollToElement(target);
      }
    });
  });

  // Trigger initial sync now that all modules are ready
  latestQuote = estimatorRef.getSummary();
  syncAll();
  motion.refresh();
});
