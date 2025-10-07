/**
 * Enhanced Theme Toggle System
 * Handles dark/light mode switching with smooth transitions
 */

class ThemeToggle extends HTMLElement {
   constructor() {
     super();
     this.init();
   }

   init() {
     this.toggleButton = this.querySelector('.theme-toggle__button');
     this.currentTheme = this.getStoredTheme() || this.getPreferredTheme();

     this.setupEventListeners();
     this.applyTheme(this.currentTheme);
     this.updateToggleIcon();
   }

   setupEventListeners() {
     if (this.toggleButton) {
       this.toggleButton.addEventListener('click', () => {
         this.toggleTheme();
       });
     }

     // Listen for system theme changes
     window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
       if (!this.getStoredTheme()) {
         this.applyTheme(e.matches ? 'dark' : 'light');
       }
     });
   }

   getStoredTheme() {
     return localStorage.getItem('theme');
   }

   getPreferredTheme() {
     return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
   }

   storeTheme(theme) {
     localStorage.setItem('theme', theme);
   }

   applyTheme(theme) {
     const html = document.documentElement;
     const duration = '300ms';

     // Add transition class for smooth animation
     html.style.setProperty('--theme-transition-duration', duration);

     // Apply theme
     html.setAttribute('data-theme', theme);
     html.classList.add('theme-changing');

     // Update meta theme-color
     const themeColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
     document.querySelector('meta[name="theme-color"]').setAttribute('content', themeColor);

     // Store theme preference
     this.storeTheme(theme);

     // Remove transition class after animation
     setTimeout(() => {
       html.classList.remove('theme-changing');
       html.style.removeProperty('--theme-transition-duration');
     }, 300);

     this.currentTheme = theme;
     this.updateToggleIcon();
   }

   toggleTheme() {
     const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
     this.applyTheme(newTheme);

     // Dispatch custom event for other components
     window.dispatchEvent(new CustomEvent('themechange', {
       detail: { theme: newTheme }
     }));
   }

   updateToggleIcon() {
     if (this.toggleButton) {
       const icon = this.toggleButton.querySelector('svg');

       if (this.currentTheme === 'dark') {
         this.toggleButton.setAttribute('aria-label', 'Switch to light mode');
         this.toggleButton.classList.add('theme-toggle--dark');
       } else {
         this.toggleButton.setAttribute('aria-label', 'Switch to dark mode');
         this.toggleButton.classList.remove('theme-toggle--dark');
       }
     }
   }
}

// Auto-detect and apply theme on page load
function initializeTheme() {
   const storedTheme = localStorage.getItem('theme');
   const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
   const themeToApply = storedTheme || preferredTheme;

   document.documentElement.setAttribute('data-theme', themeToApply);
}

// Initialize theme on DOM content loaded
if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', initializeTheme);
} else {
   initializeTheme();
}

// Register custom element
customElements.define('theme-toggle', ThemeToggle);

// Export for use in other scripts
window.ThemeToggle = ThemeToggle;