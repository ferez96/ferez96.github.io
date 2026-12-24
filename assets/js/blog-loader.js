/**
 * Dynamically load latest articles from blog RSS feed
 */

/**
 * Common RSS feed URLs to try
 */
const RSS_FEED_URLS = [
  'https://ferez96.com/blog/index.xml',
];

/**
 * Parse RSS/XML feed and extract articles
 * @param {string} xml - RSS XML content
 * @returns {Array} - Array of article objects {title, date, url, excerpt}
 */
function parseRssFeed(xml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'text/xml');

  // Check for XML parsing errors
  if (doc.getElementsByTagName('parsererror').length > 0) {
    console.error('Error parsing RSS feed');
    return [];
  }

  const articles = [];

  // Get items from RSS/Atom feed
  const items =
    doc.querySelectorAll('item') || doc.querySelectorAll('entry');

  items.forEach((item) => {
    // Extract title
    const titleEl = item.querySelector('title');
    const title = titleEl ? titleEl.textContent.trim() : '';

    // Extract link
    let url = '';
    const linkEl = item.querySelector('link');
    if (linkEl) {
      // Atom feeds have href attribute, RSS have text content
      url = linkEl.getAttribute('href') || linkEl.textContent.trim();
    }

    // Extract date
    let date = '';
    const pubDateEl = item.querySelector('pubDate') || item.querySelector('published');
    if (pubDateEl) {
      const dateStr = pubDateEl.textContent.trim();
      date = formatDate(dateStr);
    }

    // Extract excerpt/description
    let excerpt = '';
    const descriptionEl = item.querySelector('description') || item.querySelector('summary');
    if (descriptionEl) {
      let text = descriptionEl.textContent.trim();
      // Remove HTML tags
      text = text.replace(/<[^>]*>/g, '');
      // Decode HTML entities using he library (e.g., &ldquo; → ")
      if (typeof he !== 'undefined') {
        text = he.decode(text);
      }
      // Truncate to about 150 chars, at a word boundary
      excerpt = text.length > 150
        ? text.substring(0, 150).replace(/\s+\S*$/, '') + '...'
        : text;
    }

    if (title && url) {
      articles.push({
        title,
        date: date || 'Recent',
        url,
        excerpt,
      });
    }
  });

  return articles;
}

/**
 * Format date from RSS feed format
 * @param {string} dateStr - Date string from feed
 * @returns {string} - Formatted date (e.g., "May 2, 2026")
 */
function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';

    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    };
    return date.toLocaleDateString('en-US', options);
  } catch (e) {
    return '';
  }
}

/**
 * Generate HTML for article card
 * @param {Object} article - Article object
 * @returns {string} - HTML string
 */
function createArticleCard(article) {
  return `
    <div class="col-md-6 col-lg-4">
      <article class="card h-100">
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(article.title)}</h3>
          <p class="card-meta">${escapeHtml(article.date)}</p>
          <p class="card-text">
            ${article.excerpt ? escapeHtml(article.excerpt) : 'Read more on the blog.'}
          </p>
        </div>
        <div class="card-footer bg-transparent border-top-0">
          <a href="${escapeHtml(article.url)}" class="text-decoration-none">
            Read article →
          </a>
        </div>
      </article>
    </div>
  `;
}


/**
 * Escape HTML special characters
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Fetch and parse RSS feed with retry
 * @returns {Promise<Array>} - Array of articles
 */
async function fetchRssFeed() {
  for (const feedUrl of RSS_FEED_URLS) {
    try {
      const response = await fetch(feedUrl, {
        method: 'GET',
        mode: 'cors',
        cache: 'force-cache',
        headers: {
          'Accept': 'application/rss+xml, application/atom+xml, application/xml',
        },
      });

      if (response.ok) {
        const xml = await response.text();
        const articles = parseRssFeed(xml);

        if (articles.length > 0) {
          console.log(`Loaded ${articles.length} articles from ${feedUrl}`);
          return articles;
        }
      }
    } catch (error) {
      console.debug(`Failed to load RSS from ${feedUrl}:`, error.message);
      // Continue to next URL
    }
  }

  console.warn('Could not load RSS feed from any known URL');
  return [];
}

/**
 * Load articles from RSS feed
 */
async function loadBlogArticles() {
  const container = document.getElementById('blog-articles');
  if (!container) {
    console.warn('Blog articles container not found');
    return;
  }

  try {
    let articles = await fetchRssFeed();

    if (articles.length === 0) {
      container.classList.add('is-unavailable');
      console.info('No articles loaded from RSS, keeping fallback content');
      return;
    }

    // Limit to 3 articles, one full row on desktop
    articles = articles.slice(0, 3);

    // Generate HTML
    const articlesHtml = articles.map((article) => createArticleCard(article)).join('');

    // Replace container content
    container.innerHTML = articlesHtml;

    // Re-initialize interactions for dynamically added cards
    if (typeof enhanceCards === 'function') {
      enhanceCards();
    }

    console.log('Blog articles loaded successfully');
  } catch (error) {
    container.classList.add('is-unavailable');
    console.error('Error loading blog articles:', error);
    // Silently fail - keep fallback articles
  }
}

// Load articles when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Delay slightly to allow other scripts to initialize
    setTimeout(loadBlogArticles, 500);
  });
} else {
  setTimeout(loadBlogArticles, 500);
}
