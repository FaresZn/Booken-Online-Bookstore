# Booken - Plateforme E-Commerce de Livres Dinamyque

Une application web moderne, modulaire et asynchrone d'e-commerce de livres, s'appuyant sur l'API REST publique d'Open Library. Ce projet a été réalisé dans le cadre du cycle d'ingénieur (Semestre 2) pour valider les compétences avancées en JavaScript moderne (ES6+).

## 🚀 Fonctionnalités Clés

- **Communication REST & Asynchronisme** : Connexion native à l'API Open Library via `fetch` et `async/await`. Récupération adaptative des livres (Browsing global vs Recherche ciblée).
- **Moteur de Recherche Global en Temps Réel** : Recherche dynamique interrogeant directement la base de données d'Open Library au clic sur "Entrée", avec synchronisation des barres de recherche Desktop/Mobile.
- **Gestion Avancée du Panier (POO)** : Ajout, incrémentation et persistance des données à long terme grâce au `localStorage`.
- **Historique de Session Éphémère** : Suivi des 4 derniers livres consultés par l'utilisateur avec marquage visuel ("Viewed") et stockage via `sessionStorage`.
- **Interface Responsive & Fluide** : Navigation par ancres avec défilement fluide (`scroll-behavior: smooth`) et compte à rebours promotionnel persistant de 30 jours.

## 📁 Structure du Projet

L'architecture respecte une séparation stricte des concepts (Separation of Concerns) :
- `index.html` & `cart.html` : Structure sémantique de l'interface.
- `assets/css/style.css` : Design, variables CSS thématiques, adaptabilité mobile et animations d'état.
- `assets/js/script.js` : Logique métier structurée en classes d'encapsulation (`BookStore` et `CartManager`).

## 🛠️ Concepts Techniques Validés

1. **Manipulation du DOM** : Génération et injection dynamique de nœuds HTML à partir de gabarits de chaînes (Template Literals) sanitizés.
2. **Gestion des Événements** : Capture des interactions (`click`, `keypress`, `input`, `scroll`) et cycle de vie (`DOMContentLoaded`).
3. **Structures de Données ES6** : Algorithmes itératifs avancés sur les tableaux (`.map()`, `.filter()`, `.reduce()`, `.find()`).
4. **Web Storage API** : Différenciation stratégique entre `localStorage` (panier) et `sessionStorage` (historique temporaire).