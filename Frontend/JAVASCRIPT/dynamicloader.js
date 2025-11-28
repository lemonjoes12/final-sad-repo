// Frontend/JAVASCRIPT/dynamicLoader.js - SIMPLE FORM FADE TRANSITIONS

class DynamicLoader {
    constructor() {
        this.currentPage = 'home';
        this.isLoading = false;
        this.pageMap = {
            'home': '/Frontend/HTML/Homepagedynamic.html',
            'applicationDevelopment': '/Frontend/HTML/Submission/applicationDevelopment.html',
            'webApplication': '/Frontend/HTML/Submission/webApplication.html',
            'gameDevelopment': '/Frontend/HTML/Submission/gameDevelopment.html',
            'internetofThings': '/Frontend/HTML/Submission/internetOfThings.html',
            'appdevData': '/Frontend/HTML/Management/appdevData.html',
            'webappData': '/Frontend/HTML/Management/webappData.html',
            'gamedevData': '/Frontend/HTML/Management/gamedevData.html',
            'iotData': '/Frontend/HTML/Management/iotData.html'
        };
        this.init();
    }

    init() {
        console.log("🚀 DynamicLoader initialized");
        this.setupNavigation();
        this.loadInitialPage();
        this.addSimpleFormTransitions();
        this.initializeProfileAndLogout(); // ✅ ADDED: Initialize profile and logout
    }

    // ✅ ADDED: Initialize Profile and Logout Buttons
    // ✅ UPDATED: Better Logout Functionality in DynamicLoader
initializeProfileAndLogout() {
    console.log('🔄 Initializing profile and logout buttons');
    
    // Profile Button
    const profileBtn = document.querySelector('.profile-btn');
    if (profileBtn) {
        profileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('👤 Profile button clicked - redirecting to profile page');
            window.location.href = '/Frontend/HTML/profile.html';
        });
        console.log('✅ Profile button initialized');
    } else {
        console.warn('⚠️ Profile button not found');
    }

    // Logout Button
    const logoutBtn = document.getElementById('logoutBtn');
    const logoutPopup = document.getElementById('logoutPopup');
    
    if (logoutBtn && logoutPopup) {
        console.log('🔍 Found logout elements');
        
        // Remove inline styles - let CSS handle everything
        logoutPopup.style.cssText = '';
        
        // Logout button click handler
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🚪 Logout button clicked - opening popup');
            this.openLogoutPopup();
        });

        // Logout popup functionality
        const confirmBtn = logoutPopup.querySelector('.confirm-logout');
        const cancelBtn = logoutPopup.querySelector('.cancel-logout');

        this.openLogoutPopup = () => {
            console.log('📱 Opening logout popup');
            logoutPopup.classList.add('show');
            logoutPopup.setAttribute('aria-hidden', 'false');
            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
            
            if (cancelBtn) {
                cancelBtn.focus();
            }
        };

        this.closeLogoutPopup = () => {
            console.log('📴 Closing logout popup');
            logoutPopup.classList.remove('show');
            logoutPopup.setAttribute('aria-hidden', 'true');
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
        };

        // Button events
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                console.log('🚪 Performing logout...');
                const originalText = confirmBtn.innerHTML;
                confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
                confirmBtn.disabled = true;
                if (cancelBtn) cancelBtn.disabled = true;
                
                setTimeout(() => {
                    window.location.href = '/Frontend/HTML/logIn.html';
                }, 1500);
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', this.closeLogoutPopup.bind(this));
        }

        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && logoutPopup.classList.contains('show')) {
                this.closeLogoutPopup();
            }
        });

        // Close when clicking outside
        logoutPopup.addEventListener('click', (e) => {
            if (e.target === logoutPopup) {
                this.closeLogoutPopup();
            }
        });

        console.log('✅ Logout button initialized');
    } else {
        console.warn('⚠️ Logout button or popup not found');
    }
}

    // ✅ SIMPLE FADE TRANSITIONS ONLY
    addSimpleFormTransitions() {
        const style = document.createElement('style');
        style.textContent = `
            /* SIMPLE FORM FADE TRANSITIONS */
            .form-fade-out {
                opacity: 0;
                transition: opacity 0.3s ease-out;
            }
            
            .form-fade-in {
                opacity: 0;
                animation: formSimpleFadeIn 0.5s ease-out forwards;
            }
            
            @keyframes formSimpleFadeIn {
                from {
                    opacity: 0;
                }
                to {
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setupNavigation() {
        // Handle menu item clicks
        document.addEventListener('click', (e) => {
            const menuItem = e.target.closest('.menu-item, .submenu-item');
            if (menuItem && menuItem.dataset.page) {
                e.preventDefault();
                this.loadPage(menuItem.dataset.page);
            }
        });

        // Handle dropdown toggles
        document.addEventListener('click', (e) => {
            const dropdown = e.target.closest('.dropdown-toggle');
            if (dropdown) {
                e.preventDefault();
                this.toggleDropdown(dropdown);
            }
        });

        // ✅ ADDED: Re-initialize profile and logout after navigation
        document.addEventListener('click', (e) => {
            if (e.target.closest('.menu-item, .submenu-item')) {
                // Re-initialize profile and logout after a short delay
                setTimeout(() => {
                    this.initializeProfileAndLogout();
                }, 100);
            }
        });
    }

    toggleDropdown(dropdown) {
        const isOpen = dropdown.classList.contains('open');
        
        // Close all dropdowns first
        document.querySelectorAll('.dropdown-toggle').forEach(d => {
            d.classList.remove('open');
            const submenu = document.getElementById(d.id.replace('Dropdown', 'Submenu'));
            if (submenu) submenu.classList.remove('show');
        });

        // Open current dropdown if it wasn't open
        if (!isOpen) {
            dropdown.classList.add('open');
            const submenu = document.getElementById(dropdown.id.replace('Dropdown', 'Submenu'));
            if (submenu) submenu.classList.add('show');
        }
    }

    async loadPage(pageName) {
        if (this.isLoading || this.currentPage === pageName) return;

        console.log(`📄 Loading page: ${pageName}`);
        this.isLoading = true;

        try {
            // ✅ FADE OUT CURRENT FORM (if it's a form page)
            if (this.isFormPage(this.currentPage)) {
                await this.fadeOutCurrentForm();
            }

            // PRELOAD CSS FIRST before loading content
            await this.preloadPageAssets(pageName);
            
            const content = await this.fetchPageContent(pageName);
            await this.updateContentArea(content, pageName);
            this.updateActiveMenu(pageName);
            this.currentPage = pageName;
            
            // Initialize page-specific scripts AFTER CSS is loaded
            this.initializePageScripts(pageName);
            
            // ✅ ADDED: Re-initialize profile and logout after page load
            setTimeout(() => {
                this.initializeProfileAndLogout();
            }, 200);
            
        } catch (error) {
            console.error('❌ Error loading page:', error);
            this.showErrorState();
        } finally {
            this.isLoading = false;
        }
    }

    // ✅ CHECK IF IT'S A FORM PAGE
    isFormPage(pageName) {
        const formPages = [
            'applicationDevelopment',
            'webApplication', 
            'gameDevelopment',
            'internetofThings'
        ];
        return formPages.includes(pageName);
    }

    // ✅ FADE OUT CURRENT FORM
    async fadeOutCurrentForm() {
        const contentArea = document.getElementById('dynamicContent');
        if (contentArea) {
            const forms = contentArea.querySelectorAll('form, .form-container, .capstone-form');
            
            if (forms.length > 0) {
                // Apply fade out to all forms
                forms.forEach(form => {
                    form.classList.add('form-fade-out');
                });
                
                // Wait for fade out to complete
                await new Promise(resolve => setTimeout(resolve, 300));
            }
        }
    }

    // ✅ UPDATE CONTENT WITH SIMPLE FADE IN
    async updateContentArea(content, pageName) {
        const contentArea = document.getElementById('dynamicContent');
        if (contentArea) {
            contentArea.innerHTML = content;
            
            // Update page title
            const pageTitle = document.getElementById('dynamicPageTitle');
            if (pageTitle) {
                const newTitle = this.getPageTitle(content);
                pageTitle.textContent = newTitle || 'E-Capstone';
            }
            
            // Wait for DOM update
            await new Promise(resolve => requestAnimationFrame(resolve));
            
            // ✅ APPLY FADE IN TO NEW FORM
            if (this.isFormPage(pageName)) {
                this.applyFormFadeIn();
            }
        }
    }

    // ✅ APPLY FADE IN TO FORM ELEMENTS
    applyFormFadeIn() {
        setTimeout(() => {
            const forms = document.querySelectorAll('form, .form-container, .capstone-form');
            
            // Apply fade in to all forms
            forms.forEach(form => {
                form.classList.add('form-fade-in');
            });

            // Remove fade-in class after animation completes (optional)
            setTimeout(() => {
                forms.forEach(form => {
                    form.classList.remove('form-fade-in');
                    form.style.opacity = '1'; // Ensure it stays visible
                });
            }, 500);
            
        }, 50);
    }

    async preloadPageAssets(pageName) {
        const cssMap = {
            'home': '/Frontend/CSS/Homepagedynamic.css',
            'applicationDevelopment': '/Frontend/CSS/Submission/applicationDevelopment.css',
            'webApplication': '/Frontend/CSS/Submission/webApplication.css',
            'gameDevelopment': '/Frontend/CSS/Submission/gameDevelopment.css',
            'internetofThings': '/Frontend/CSS/Submission/internetofThings.css',
            'appdevData': '/Frontend/CSS/Management/appdevData.css',
            'webappData': '/Frontend/CSS/Management/webappData.css',
            'gamedevData': '/Frontend/CSS/Management/gamedevData.css',
            'iotData': '/Frontend/CSS/Management/iotData.css'
        };

        const cssUrl = cssMap[pageName];
        
        if (cssUrl) {
            await this.loadCSS(cssUrl);
        }
    }

    loadCSS(url) {
        return new Promise((resolve, reject) => {
            const existingCSS = document.querySelector(`link[href="${url}"]`);
            if (existingCSS) {
                existingCSS.remove();
            }

            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = url;
            
            link.onload = () => {
                console.log(`✅ CSS loaded: ${url}`);
                resolve();
            };
            
            link.onerror = () => {
                console.warn(`⚠️ CSS failed to load: ${url}`);
                resolve();
            };
            
            document.head.appendChild(link);
        });
    }

    async fetchPageContent(pageName) {
        const url = this.pageMap[pageName];
        if (!url) throw new Error(`Unknown page: ${pageName}`);

        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        return await response.text();
    }

    getPageTitle(htmlContent) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlContent, 'text/html');
        return doc.querySelector('h1, h2, .form-title')?.textContent || 'E-Capstone';
    }

    updateActiveMenu(pageName) {
        document.querySelectorAll('.menu-item, .submenu-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeItem = document.querySelector(`[data-page="${pageName}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    initializePageScripts(pageName) {
        const scriptMap = {
            'applicationDevelopment': '/Frontend/JAVASCRIPT/Submission/applicationDevelopment.js',
            'webApplication': '/Frontend/JAVASCRIPT/Submission/webApplication.js',
            'gameDevelopment': '/Frontend/JAVASCRIPT/Submission/gameDevelopment.js',
            'internetofThings': '/Frontend/JAVASCRIPT/Submission/internetOfThings.js'
        };

        const scriptUrl = scriptMap[pageName];

        if (scriptUrl) {
            setTimeout(() => {
                this.loadScript(scriptUrl, pageName);
            }, 100);
        }
    }

    loadScript(url, pageName) {
        const existing = document.querySelector(`script[src="${url}"]`);
        if (existing) existing.remove();

        const script = document.createElement('script');
        script.src = url;
        
        script.onload = () => {
            console.log(`✅ Script loaded: ${url}`);
            this.initializePageFunctionality(pageName);
        };
        
        script.onerror = (e) => {
            console.error(`❌ Failed to load script: ${url}`, e);
        };
        
        document.body.appendChild(script);
    }

    initializePageFunctionality(pageName) {
        const initFunctions = {
            'applicationDevelopment': 'initializeApplicationDevelopment',
            'webApplication': 'initializeWebApplication', 
            'gameDevelopment': 'initializeGameDevelopment',
            'internetofThings': 'initializeInternetOfThings'
        };

        const initFunctionName = initFunctions[pageName];
        
        if (initFunctionName && typeof window[initFunctionName] === 'function') {
            try {
                window[initFunctionName]();
                console.log(`✅ ${initFunctionName} initialized`);
            } catch (error) {
                console.error(`❌ Error in ${initFunctionName}:`, error);
            }
        }
    }

    showErrorState() {
        const contentArea = document.getElementById('dynamicContent');
        if (contentArea) {
            contentArea.innerHTML = `
                <div style="display: flex; justify-content: center; align-items: center; height: 400px; background: linear-gradient(135deg, #d32f2f 0%, #f44336 100%); border-radius: 16px; box-shadow: 0 8px 32px rgba(244, 67, 54, 0.3);">
                    <div style="text-align: center; color: white;">
                        <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 20px;"></i>
                        <h3 style="margin: 0 0 10px 0; font-weight: 600;">Failed to load content</h3>
                        <p style="margin: 0 0 20px 0; opacity: 0.9;">Please try again later</p>
                        <button onclick="dynamicLoader.loadPage('home')" 
                                style="background: rgba(255,255,255,0.2); color: white; border: 2px solid white; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; backdrop-filter: blur(10px); transition: all 0.3s ease;">
                            Return to Home
                        </button>
                    </div>
                </div>
            `;
        }
    }

    loadInitialPage() {
        // Load home page by default
        this.loadPage('home');
    }
}

// Initialize dynamic loader when DOM is ready
let dynamicLoader;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        dynamicLoader = new DynamicLoader();
    });
} else {
    dynamicLoader = new DynamicLoader();
}

window.dynamicLoader = dynamicLoader;

window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error);
    event.preventDefault();
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    event.preventDefault();
});