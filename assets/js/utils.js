/**
 * Fetch and inject a component into a target element
 * @param {string} path - Path to the component file
 * @param {string} targetId - ID of the target element
 */
async function loadComponent(path, targetId) {
  const target = document.getElementById(targetId);
  if (!target) {
    console.warn(`Target element with ID "${targetId}" not found`);
    return;
  }

  try {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to load ${path}: ${response.status}`);
    }
    const html = await response.text();
    target.innerHTML = html;
  } catch (error) {
    console.error(`Error loading component ${path}:`, error);
  }
}

/**
 * Get current page path from URL
 * @returns {string} - Current page path
 */
function getCurrentPath() {
  let path = window.location.pathname;
  if (path === '' || path === '/index.html') {
    return '/';
  }
  return path;
}

/**
 * Set active nav link based on current page
 */
function setActiveNavLink() {
  const currentPath = getCurrentPath();
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const isActive =
      (currentPath === '/' && href === '/') ||
      (currentPath !== '/' && href !== '/' && currentPath.startsWith(href));

    if (isActive) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/**
 * Initialize theme system (light, dark, auto)
 */
function initThemeSystem() {
  const htmlElement = document.documentElement;

  function applyTheme(t) {
    if (t === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      htmlElement.setAttribute('data-bs-theme', prefersDark ? 'dark' : 'light');
    } else {
      htmlElement.setAttribute('data-bs-theme', t);
    }
    updateThemeButton(t);
  }

  function updateThemeButton(t) {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;

    if (t === 'auto') {
      btn.innerHTML = '<i class="bi bi-circle-half"></i>';
    } else if (t === 'dark') {
      btn.innerHTML = '<i class="bi bi-sun-fill"></i>';
    } else {
      btn.innerHTML = '<i class="bi bi-moon-stars"></i>';
    }
  }

  function attachThemeToggleHandler() {
    const themeBtn = document.getElementById('themeToggle');
    if (!themeBtn) {
      // Button not ready yet, retry
      setTimeout(attachThemeToggleHandler, 100);
      return;
    }

    themeBtn.addEventListener('click', () => {
      const current = localStorage.getItem('theme') || 'auto';
      let next = 'light';

      if (current === 'light') next = 'dark';
      else if (current === 'dark') next = 'auto';

      localStorage.setItem('theme', next);
      applyTheme(next);
    });
  }

  // Apply initial theme from storage
  const theme = localStorage.getItem('theme') || 'auto';
  applyTheme(theme);

  // Attach handler to toggle button (wait if not ready)
  attachThemeToggleHandler();

  // Listen for system preference changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const current = localStorage.getItem('theme') || 'auto';
    if (current === 'auto') {
      applyTheme('auto');
    }
  });
}

/**
 * Initialize page
 */
async function initPage() {
  // Load header and footer
  await Promise.all([
    loadComponent('/components/header.html', 'header'),
    loadComponent('/components/footer.html', 'footer'),
  ]);

  // Small delay to ensure DOM is updated
  await new Promise(resolve => setTimeout(resolve, 50));

  // Set active nav link after components load
  setActiveNavLink();

  // Initialize theme system (light, dark, auto) after header loads
  initThemeSystem();
}

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPage);
} else {
  initPage();
}
