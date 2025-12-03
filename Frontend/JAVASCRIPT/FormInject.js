// Injection script (ilagay sa main page o separate JS file)
function injectCapstoneForm() {
  // Check if template exists
  const template = document.getElementById('capstone-form-template');
  if (!template) {
    console.error('Capstone form template not found');
    return;
  }
  
  // Create container for the form
  const formContainer = document.createElement('div');
  formContainer.id = 'capstone-form-container';
  
  // Clone template content
  const formContent = template.content.cloneNode(true);
  formContainer.appendChild(formContent);
  
  // Find injection point in main page
  const injectionPoint = document.getElementById('form-injection-point');
  if (injectionPoint) {
    injectionPoint.appendChild(formContainer);
    console.log('✅ Capstone form injected successfully');
    
    // Initialize form after injection
    initializeCapstoneForm();
  } else {
    // Fallback: append to body
    document.body.appendChild(formContainer);
    console.log('✅ Capstone form injected to body');
    initializeCapstoneForm();
  }
}

// Initialize form functionality
function initializeCapstoneForm() {
  // Check if form exists
  if (!document.querySelector('.form-container')) {
    console.error('Form container not found after injection');
    return;
  }
  
  // Load form JavaScript
  const script = document.createElement('script');
  script.src = '/Frontend/JAVASCRIPT/Submission/Form.js';
  script.onload = function() {
    console.log('✅ Form JavaScript loaded');
    
    // Initialize if global function exists
    if (typeof window.initializeCapstoneForm === 'function') {
      window.initializeCapstoneForm();
    } else if (typeof window.capstoneForm === 'undefined') {
      // Fallback initialization
      setTimeout(() => {
        if (document.querySelector('.form-container')) {
          window.capstoneForm = new CapstoneSubmissionForm();
          console.log('🎯 Capstone Form initialized via fallback');
        }
      }, 500);
    }
  };
  script.onerror = function() {
    console.error('❌ Failed to load form JavaScript');
  };
  
  document.head.appendChild(script);
}

// Load required CSS
function loadFormCSS() {
  // Check if CSS is already loaded
  const existingCSS = document.querySelector('link[href*="Form.css"]');
  if (!existingCSS) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/Frontend/CSS/Submission/Form.css';
    document.head.appendChild(link);
    console.log('✅ Form CSS loaded');
  }
}

// Load Font Awesome if not already loaded
function loadFontAwesome() {
  const existingFA = document.querySelector('link[href*="font-awesome"]');
  if (!existingFA) {
    const faLink = document.createElement('link');
    faLink.rel = 'stylesheet';
    faLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
    document.head.appendChild(faLink);
    console.log('✅ Font Awesome loaded');
  }
}

// Main injection function
function loadCapstoneForm() {
  // Load dependencies
  loadFontAwesome();
  loadFormCSS();
  
  // Inject form when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectCapstoneForm);
  } else {
    injectCapstoneForm();
  }
}

// Export for global access
window.loadCapstoneForm = loadCapstoneForm;