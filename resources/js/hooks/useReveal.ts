import { useEffect } from 'react';

/**
 * Fade-up on scroll for the public pages. Each section's content blocks
 * (and the cards inside grids, one after another) start slightly lower and
 * transparent, then rise into place as they enter the viewport.
 *
 * The classes are added from JavaScript, so without JS everything simply
 * shows. Visitors who prefer reduced motion get no animation at all.
 */
export function useReveal(): void {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (!('IntersectionObserver' in window)) return;

        const main = document.querySelector('main');
        if (!main) return;

        const isDecoration = (el: Element) =>
            el.getAttribute('aria-hidden') === 'true' || getComputedStyle(el).position === 'absolute';

        const items: { el: HTMLElement; delay: number }[] = [];
        const add = (el: Element, delay: number) => {
            if (el instanceof HTMLElement && !isDecoration(el)) items.push({ el, delay });
        };

        main.querySelectorAll(':scope > section, :scope > article').forEach((section) => {
            // The home hero runs its own entrance (.rise) from the first paint.
            if ((section as HTMLElement).dataset.reveal === 'off') return;
            const containers = Array.from(section.children).filter((c) => !isDecoration(c));
            containers.forEach((container) => {
                Array.from(container.children).forEach((child, i) => {
                    // A grid of cards: reveal each card in turn instead of the grid as one,
                    // unless it is one joined panel (data-reveal="whole").
                    if (/\bgrid\b/.test(child.className) && child.children.length > 1 && (child as HTMLElement).dataset.reveal !== 'whole') {
                        Array.from(child.children).forEach((card, j) => add(card, Math.min(j * 90, 450)));
                    } else {
                        add(child, Math.min(i * 70, 280));
                    }
                });
            });
        });

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target as HTMLElement;
                    el.classList.add('reveal-in');
                    observer.unobserve(el);
                    // Hand control back to the element's own hover transitions afterwards.
                    const done = () => {
                        el.classList.remove('reveal', 'reveal-in');
                        el.style.transitionDelay = '';
                    };
                    el.addEventListener('transitionend', (e) => e.target === el && done());
                    window.setTimeout(done, 1400);
                });
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
        );

        items.forEach(({ el, delay }) => {
            el.classList.add('reveal');
            el.style.transitionDelay = `${delay}ms`;
            observer.observe(el);
        });

        return () => {
            observer.disconnect();
            items.forEach(({ el }) => {
                el.classList.remove('reveal', 'reveal-in');
                el.style.transitionDelay = '';
            });
        };
    }, []);
}
