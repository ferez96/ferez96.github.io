/**
 * Main application behavior and interactions
 */

(function () {
  'use strict';

  /**
   * Make a card with a link clickable as a whole. The click goes through the
   * link itself, so it opens the same way (same tab or new tab) as the link.
   */
  function enhanceCards() {
    const cards = document.querySelectorAll('.card:not([data-enhanced])');
    cards.forEach((card) => {
      const link = card.querySelector('a[href]');
      if (link) {
        card.dataset.enhanced = 'true';
        card.style.cursor = 'pointer';
        card.addEventListener('click', function (e) {
          if (e.target.closest('a')) return;
          if (window.getSelection().toString()) return;
          link.click();
        });
      }
    });
  }

  /**
   * Handle smooth scrolling for anchor links
   */
  function handleSmoothScroll() {
    // The skip link keeps the browser's own jump, which also moves the focus
    document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach((anchor) => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /**
   * Initialize animations on scroll
   */
  function initScrollAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.card, .case-study').forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      observer.observe(el);
    });
  }

  /**
   * Main initialization
   */
  function init() {
    enhanceCards();
    handleSmoothScroll();
    initScrollAnimations();
  }

  // blog-loader.js calls this after it adds the article cards
  window.enhanceCards = enhanceCards;

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
