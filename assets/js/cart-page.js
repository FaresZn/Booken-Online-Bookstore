'use strict';

class CartPageManager {
  constructor() {
    this.cartKey = 'booken_cart';
    this.cart = this.loadCart();
    this.init();
  }

  // Charger le panier depuis le LocalStorage partagé
  loadCart() {
    try {
      const cartData = localStorage.getItem(this.cartKey);
      return cartData ? JSON.parse(cartData) : [];
    } catch (error) {
      console.error('Error reading localStorage:', error);
      return [];
    }
  }

  // Sauvegarder les modifications et rafraîchir l'interface
  saveCart() {
    try {
      localStorage.setItem(this.cartKey, JSON.stringify(this.cart));
      this.renderCartPage();
    } catch (error) {
      console.error('Error saving localStorage:', error);
    }
  }

  // Ajuster la quantité d'un livre
  updateQuantity(bookId, amount) {
    const item = this.cart.find(item => item.id === bookId);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
      this.removeFromCart(bookId);
    } else {
      this.saveCart();
    }
  }

  // Supprimer définitivement un livre
  removeFromCart(bookId) {
    this.cart = this.cart.filter(item => item.id !== bookId);
    this.saveCart();
  }

  getCartCount() {
    return this.cart.reduce((total, item) => total + item.quantity, 0);
  }

  getCartTotalPrice() {
    return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // Générer le rendu HTML dynamique
  renderCartPage() {
    const container = document.getElementById('page-cart-container');
    const itemsCountEl = document.getElementById('summary-items-count');
    const subtotalEl = document.getElementById('summary-subtotal');
    const totalPriceEl = document.getElementById('summary-total-price');

    if (!container) return;

    // Mise à jour des blocs de tarification globaux
    const totalCount = this.getCartCount();
    const totalPrice = this.getCartTotalPrice();

    if (itemsCountEl) itemsCountEl.textContent = totalCount;
    if (subtotalEl) subtotalEl.textContent = `${totalPrice.toFixed(3)} TND`;
    if (totalPriceEl) totalPriceEl.textContent = `${totalPrice.toFixed(3)} TND`;

    // Gestion du cas où le panier est vide
    if (this.cart.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px; color: #666;">
          <ion-icon name="basket-outline" style="font-size: 64px; color: #ccc; margin-bottom: 15px;"></ion-icon>
          <h3 style="font-size: 20px; margin-bottom: 10px; color: var(--eerie-black);">Votre panier est vide</h3>
          <p style="margin-bottom: 20px;">Vous n'avez ajouté aucun livre pour le moment.</p>
          <a href="./index.html" class="btn btn-primary" style="display: inline-flex; margin: 0 auto;">Retourner à l'accueil</a>
        </div>
      `;
      return;
    }

    container.innerHTML = '';

    // Construction de la liste des produits
    this.cart.forEach(item => {
      const li = document.createElement('li');
      li.className = 'page-cart-item';
      li.innerHTML = `
        <img src="${item.image}" width="80" height="100" alt="${item.title}">
        
        <div class="item-info">
          <h4 class="item-title">${item.title}</h4>
          <span class="item-price">${(item.price * item.quantity).toFixed(3)} TND</span>
          <p style="font-size: 13px; color: #888; margin-top: 4px;">Prix unitaire: ${item.price.toFixed(3)} TND</p>
        </div>
        
        <div class="qty-wrapper">
          <button class="qty-btn btn-decrease">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn btn-increase">+</button>
        </div>
        
        <button class="remove-btn" aria-label="Delete book">
          <ion-icon name="trash-outline" style="font-size: 20px;"></ion-icon>
        </button>
      `;

      // Assignation des écouteurs d'événements par ligne de produit
      li.querySelector('.btn-decrease').addEventListener('click', () => this.updateQuantity(item.id, -1));
      li.querySelector('.btn-increase').addEventListener('click', () => this.updateQuantity(item.id, 1));
      li.querySelector('.remove-btn').addEventListener('click', () => this.removeFromCart(item.id));

      container.appendChild(li);
    });
  }

  // Initialisation des écouteurs d'actions globaux de la page
  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.renderCartPage();

      const checkoutBtn = document.getElementById('page-checkout-button');
      checkoutBtn?.addEventListener('click', () => {
        if (this.cart.length === 0) {
          alert("Action impossible : Votre panier ne contient aucun article.");
          return;
        }
        alert(`Initialisation de la transaction sécurisée...\nMontant facturé : ${this.getCartTotalPrice().toFixed(3)} TND`);
      });
    });
  }
}

// Lancement du gestionnaire de page
new CartPageManager();