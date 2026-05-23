'use strict';

// ============================================
// CART MANAGEMENT & LOCALSTORAGE
// ============================================

class CartManager {
  constructor() {
    this.cartKey = 'booken_cart';
    this.cart = this.loadCart();
  }

  // Load cart from localStorage
  loadCart() {
    try {
      const cartData = localStorage.getItem(this.cartKey);
      return cartData ? JSON.parse(cartData) : [];
    } catch (error) {
      console.error('Error loading cart:', error);
      return [];
    }
  }

  // Save cart to localStorage
  saveCart() {
    try {
      localStorage.setItem(this.cartKey, JSON.stringify(this.cart));
      this.updateCartBadge();
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  // Add item to cart
  addToCart(bookId, bookData) {
    const existingItem = this.cart.find(item => item.id === bookId);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cart.push({
        id: bookId,
        title: bookData.title,
        price: bookData.price,
        image: bookData.image,
        quantity: 1
      });
    }
    
    this.saveCart();
    this.showCartNotification(bookData.title);
  }

  // Get cart count
  getCartCount() {
    return this.cart.reduce((total, item) => total + item.quantity, 0);
  }

  // Update cart badge in header
  updateCartBadge() {
    const cartBadge = document.querySelector('.header-action-btn .span');
    const cartCount = this.getCartCount();
    
    if (cartBadge) {
      cartBadge.textContent = cartCount;
      
      // Dynamic styling based on cart state
      if (cartCount > 0) {
        cartBadge.style.display = 'flex';
        cartBadge.style.opacity = '1';
        cartBadge.style.transform = 'scale(1)';
      } else {
        cartBadge.style.opacity = '0.5';
      }
    }
  }

  // Show notification when item added
  showCartNotification(bookTitle) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
      <ion-icon name="checkmark-circle-outline"></ion-icon>
      <span>"${bookTitle}" added to cart!</span>
    `;
    
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: var(--imperial-red);
      color: white;
      padding: 15px 20px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// ============================================
// DATA FETCHING & SEARCH FEATURES
// ============================================

class BookStore {
  constructor() {
    this.booksData = [];
    this.cartManager = new CartManager();
    this.isLoading = false;
  }

  // Fetch books from Open Library Open-Source API (Supports Query Searches)
  async fetchBooks(query = '') {
    const featuredContainer = document.querySelector('.featured .grid-list');
    const popularContainer = document.querySelector('.popular .product-list');

    if (!featuredContainer) {
      console.error('Featured container not found');
      return;
    }

    try {
      this.isLoading = true;
      this.showLoadingState(featuredContainer);
      if (popularContainer) {
        this.showLoadingState(popularContainer);
      }

      // Check if we need to search the global archive or pull default listings
      let url = 'https://openlibrary.org/subjects/fiction.json?limit=24';
      if (query) {
        url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`;
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Open Library endpoints structure listings under raw keys (.works vs .docs)
      const rawBooks = query ? data.docs : data.works;

      if (!rawBooks || rawBooks.length === 0) {
        this.booksData = [];
        const noResultHTML = `<p class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 40px; color: white; font-style: italic;">No books found matching "${query}"</p>`;
        featuredContainer.innerHTML = noResultHTML;
        if (popularContainer) popularContainer.innerHTML = '';
        return;
      }

      // Transform API results to map directly into our application UI
      this.booksData = rawBooks.map((book, index) => {
        // Safe generation of fallback price values
        const mockPrice = 15.000 + (index * 2.5); 
        
        // Handle alternative array indexing schemas for author structures
        let authorName = "Unknown Author";
        if (book.authors && book.authors.length > 0) authorName = book.authors[0].name;
        else if (book.author_name && book.author_name.length > 0) authorName = book.author_name[0];

        // Locate cover assets cleanly using alternate properties
        const coverId = book.cover_id || book.cover_i;
        const coverUrl = coverId 
          ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
          : './assets/images/default-book-cover.jpg';

        // Strip Open Library path formatting out of raw identifier parameters safely
        const referenceId = book.key ? book.key.replace('/works/', '') : `lib-${index}`;

        return {
          id: referenceId,
          title: book.title,
          writer: authorName,
          price: mockPrice,
          image: coverUrl,
          category: index % 2 === 0 ? 'featured' : 'popular',
          rating: 4,
          badge: index === 0 ? 'New' : index === 1 ? '-10%' : null
        };
      });

      // Display updated items dynamically
      this.displayBooks(this.booksData, featuredContainer, 'featured');
      
      if (popularContainer) {
        // If searching a query, render results inside both blocks seamlessly
        this.displayBooks(this.booksData, popularContainer, query ? 'featured' : 'popular');
      }

    } catch (error) {
      console.error('Error fetching books from Open Library:', error);
      this.showErrorState(featuredContainer, error.message);
      if (popularContainer) {
        this.showErrorState(popularContainer, error.message);
      }
    } finally {
      this.isLoading = false;
    }
  }

  // Show loading state
  showLoadingState(container) {
    container.innerHTML = `
      <div class="loading-state" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
        <div class="spinner" style="width: 50px; height: 50px; border: 4px solid #f3f3f3; border-top: 4px solid var(--imperial-red); border-radius: 50%; margin: 0 auto 20px; animation: spin 1s linear infinite;"></div>
        <p style="font-size: 18px; color: #ffffff; font-weight: 500;">Loading amazing books...</p>
      </div>
    `;
  }

  // Show error state
  showErrorState(container, errorMessage) {
    container.innerHTML = `
      <div class="error-state" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: rgba(255,68,68,0.1); border-radius: 12px; border: 2px dashed #ff4444;">
        <ion-icon name="alert-circle-outline" style="font-size: 60px; color: #ff4444; margin-bottom: 20px行业;"></ion-icon>
        <h3 style="font-size: 24px; color: #ff4444; margin-bottom: 10px;">Oops! Something went wrong</h3>
        <p style="font-size: 16px; color: #bbb; margin-bottom: 20px;">${errorMessage}</p>
        <button onclick="bookStore.fetchBooks()" style="padding: 12px 30px; background: var(--imperial-red); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: 500;">Try Again</button>
      </div>
    `;
  }

  // Active English search integration mapping directly across components
  initializeSearch() {
    const searchInputs = document.querySelectorAll('[data-search-input]');
    if (searchInputs.length === 0) return;

    // Monitor input context and handle query processing on key activation
    searchInputs.forEach(input => {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const searchTerm = e.target.value.trim();
          
          // Sync desktop and mobile values
          searchInputs.forEach(el => el.value = searchTerm);
          
          this.fetchBooks(searchTerm);
        }
      });

      // Clear input fields completely reset page layouts automatically
      input.addEventListener('input', (e) => {
        if (e.target.value.trim() === '') {
          searchInputs.forEach(el => el.value = '');
          this.fetchBooks();
        }
      });
    });
  }

  // Add item to sessionStorage
  addToRecentlyViewed(bookId) {
    const STORAGE_KEY = 'booken_recently_viewed';
    let viewedIds = [];

    try {
      const sessionData = sessionStorage.getItem(STORAGE_KEY);
      viewedIds = sessionData ? JSON.parse(sessionData) : [];
    } catch (e) {
      console.error("Session Storage read error", e);
    }

    viewedIds = viewedIds.filter(id => id !== bookId);
    viewedIds.unshift(bookId);

    if (viewedIds.length > 4) viewedIds.pop();

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(viewedIds));
    this.displayRecentlyViewed();
  }

  // Display items from sessionStorage
  displayRecentlyViewed() {
    const section = document.getElementById('recently-viewed-section');
    const container = document.getElementById('recently-viewed-container');
    if (!section || !container) return;

    const STORAGE_KEY = 'booken_recently_viewed';
    const sessionData = sessionStorage.getItem(STORAGE_KEY);
    const viewedIds = sessionData ? JSON.parse(sessionData) : [];

    if (viewedIds.length === 0) {
      section.style.display = 'none';
      return;
    }

    section.style.display = 'block';
    container.innerHTML = '';

    viewedIds.forEach(id => {
      const book = this.booksData.find(b => b.id === id);
      if (book) {
        const card = this.createBookCard(book, 'featured'); 
        container.appendChild(card);
      }
    });
  }

  // Display books dynamically
  displayBooks(books, container, section) {
    container.innerHTML = '';

    let filteredBooks = books;
    if (section === 'featured') {
      filteredBooks = books.filter(book => book.category === 'featured');
    }

    filteredBooks.forEach(book => {
      const bookCard = this.createBookCard(book, section);
      container.appendChild(bookCard);
    });

    if (section === 'popular') {
      this.initializeFilters();
    }
  }

  // Create individual book card element
  createBookCard(book, section) {
    const li = document.createElement('li');
    
    if (section === 'popular') {
      li.classList.add('scrollbar-item');
      li.setAttribute('data-filter', book.category);
    }

    const sessionData = sessionStorage.getItem('booken_recently_viewed');
    const viewedIds = sessionData ? JSON.parse(sessionData) : [];
    const isAlreadyViewed = viewedIds.includes(book.id);

    // Escape raw single quote string variations inside product names safely
    const escapedTitle = book.title.replace(/'/g, "\\'");

    li.innerHTML = `
      <div class="product-card ${isAlreadyViewed ? 'is-viewed' : ''}">
        ${book.badge ? `<span class="card-badge">${book.badge}</span>` : ''}
        ${isAlreadyViewed ? `<span class="card-badge viewed"><ion-icon name="eye-outline"></ion-icon> Viewed</span>` : ''}
        
        <div class="card-banner img-holder" style="--width: 384; --height: 480;">
          <img src="${book.image}" width="384" height="480" loading="lazy" alt="${book.title}" class="img-cover">
          
          <div class="card-action">
            <button class="action-btn" aria-label="quick view" title="Quick View"><ion-icon name="eye-outline" aria-hidden="true"></ion-icon></button>
            <button class="action-btn" aria-label="add to wishlist" title="Add to Wishlist"><ion-icon name="heart-outline" aria-hidden="true"></ion-icon></button>
            <button class="action-btn" aria-label="compare" title="Compare"><ion-icon name="repeat-outline" aria-hidden="true"></ion-icon></button>
            
            <button class="action-btn add-to-cart-btn" 
                    aria-label="add to cart" 
                    title="Add to Cart"
                    onclick="handleGlobalAddToCart('${book.id}', '${escapedTitle}', ${book.price}, '${book.image}')">
              <ion-icon name="bag-handle-outline" aria-hidden="true"></ion-icon>
            </button>
          </div>
        </div>
        
        <div class="card-content">
          <h3 class="h3"><a href="#" class="card-title">${book.title}</a></h3>
          <p style="font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 5px;">${book.writer}</p>
          <data class="card-price" value="${book.price}">${book.price.toFixed(3)} TND</data>
          <div class="rating-wrapper">${this.generateStars(book.rating)}</div>
        </div>
      </div>
    `;

    const cardTitle = li.querySelector('.card-title');
    if (cardTitle) {
      cardTitle.addEventListener('click', (e) => {
        e.preventDefault();
        this.addToRecentlyViewed(book.id);
        
        const featuredContainer = document.querySelector('.featured .grid-list');
        const popularContainer = document.querySelector('.popular .product-list');
        
        const currentSearch = document.querySelector('[data-search-input]')?.value.toLowerCase().trim() || "";
        const booksToDisplay = currentSearch 
          ? this.booksData.filter(b => b.title.toLowerCase().includes(currentSearch))
          : this.booksData;

        this.displayBooks(booksToDisplay, featuredContainer, 'featured');
        if (popularContainer) {
          this.displayBooks(booksToDisplay, popularContainer, 'popular');
        }
      });
    }

    return li;
  }

  // Generate star rating HTML
  generateStars(rating) {
    let starsHTML = '';
    for (let i = 0; i < 5; i++) {
      starsHTML += '<ion-icon name="star-outline" aria-hidden="true"></ion-icon>';
    }
    return starsHTML;
  }

  // Initialize filter functionality for popular section
  initializeFilters() {
    const filterBtn = document.querySelectorAll("[data-filter-btn]");
    const filterItems = document.querySelectorAll("[data-filter]");
    
    if (filterBtn.length === 0 || filterItems.length === 0) return;

    let lastClickedBtn = filterBtn[0];
    lastClickedBtn.classList.add('active');

    const filter = function () {
      lastClickedBtn.classList.remove("active");
      this.classList.add("active");
      lastClickedBtn = this;

      for (let i = 0; i < filterItems.length; i++) {
        if (filterItems[i].dataset.filter === this.dataset.filterBtn) {
          filterItems[i].style.display = "block";
        } else {
          filterItems[i].style.display = "none";
        }
      }
    };

    filterBtn.forEach(btn => {
      btn.addEventListener('click', filter);
    });
  }
}

// ============================================
// DYNAMIC COUNTDOWN TIMER (30 DAYS PERSISTENT)
// ============================================

function initCountdown() {
  const STORAGE_KEY = 'booken_countdown_target';
  let targetDate = localStorage.getItem(STORAGE_KEY);

  if (!targetDate) {
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
    targetDate = new Date().getTime() + thirtyDaysInMs;
    localStorage.setItem(STORAGE_KEY, targetDate);
  } else {
    targetDate = parseInt(targetDate, 10);
  }

  const daysEl = document.getElementById('countdown-days');
  const hoursEl = document.getElementById('countdown-hours');
  const minsEl = document.getElementById('countdown-minutes');
  const secsEl = document.getElementById('countdown-seconds');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
      const newTarget = new Date().getTime() + thirtyDaysInMs;
      localStorage.setItem(STORAGE_KEY, newTarget);
      initCountdown();
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = days.toString().padStart(2, '0');
    hoursEl.textContent = hours.toString().padStart(2, '0');
    minsEl.textContent = minutes.toString().padStart(2, '0');
    secsEl.textContent = seconds.toString().padStart(2, '0');
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

// ============================================
// EXISTING FEATURES (Navigation, Header, etc.)
// ============================================

const addEventOnElem = function (elem, type, callback) {
  if (elem.length > 1) {
    for (let i = 0; i < elem.length; i++) {
      elem[i].addEventListener(type, callback);
    }
  } else {
    elem.addEventListener(type, callback);
  }
};

// Navbar toggle
const navbar = document.querySelector("[data-navbar]");
const navTogglers = document.querySelectorAll("[data-nav-toggler]");
const overlay = document.querySelector("[data-overlay]");

const toggleNavbar = function () {
  navbar.classList.toggle("active");
  overlay.classList.toggle("active");
};

if (navTogglers.length > 0) {
  addEventOnElem(navTogglers, "click", toggleNavbar);
}

// Active header & back top btn on scroll
const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

const activeElemOnScroll = function () {
  if (window.scrollY > 100) {
    header?.classList.add("active");
    backTopBtn?.classList.add("active");
  } else {
    header?.classList.remove("active");
    backTopBtn?.classList.remove("active");
  }
};

addEventOnElem(window, "scroll", activeElemOnScroll);

// ============================================
// INITIALIZE APPLICATION & GLOBAL PASSERELLE
// ============================================

const bookStore = new BookStore();

// Dynamic handle method mapping safe item references to cart instances
window.handleGlobalAddToCart = function(id, title, price, image) {
  const bookData = { title, price, image };
  bookStore.cartManager.addToCart(id, bookData);
};

document.addEventListener('DOMContentLoaded', () => {
  // Pull default volume array then handle runtime triggers
  bookStore.fetchBooks().then(() => {
    bookStore.displayRecentlyViewed();
    // Build listeners explicitly on loaded instances
    bookStore.initializeSearch();
  });

  bookStore.cartManager.updateCartBadge();
  initCountdown();
});

// Animations styling templates
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);