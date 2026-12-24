/**
 * Main application behavior and interactions
 */

(function () {
  'use strict';

  /**
   * Enhance card interactions
   */
  function enhanceCards() {
    const cards = document.querySelectorAll('.card');
    cards.forEach((card) => {
      const link = card.querySelector('a[href]');
      if (link) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', function (e) {
          if (e.target.tagName === 'A') return;
          window.location.href = link.href;
        });
      }
    });
  }

  /**
   * Handle smooth scrolling for anchor links
   */
  function handleSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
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

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
