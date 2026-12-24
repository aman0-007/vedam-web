// js/text-engine.js

document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('text-grid');
    const modal = document.getElementById('text-modal');
    
    // UI Elements
    const titleEl = document.getElementById('text-title');
    const contentEl = document.getElementById('text-content');
    const readerBg = document.getElementById('reader-bg');
    const fontIndicator = document.getElementById('font-indicator');
    const toolbar = document.querySelector('.bauhaus-toolbar') || document.getElementById('reader-toolbar');
    const titleDivider = document.querySelector('.title-divider');
    const langToggle = document.getElementById('lang-toggle');

    const watermarkBg = document.getElementById('paper-watermark');

    // State Variables
    const DEFAULT_FONT_SIZE = 1.2;
    const MIN_FONT_SIZE = 0.8;
    const MAX_FONT_SIZE = 2.6;
    const LOADER_DELAY = 350; // Only show the loader when a text is actually slow to arrive
    const savedFontSize = parseFloat(localStorage.getItem('fontSize'));
    let currentFontSize = savedFontSize >= MIN_FONT_SIZE && savedFontSize <= MAX_FONT_SIZE ? savedFontSize : DEFAULT_FONT_SIZE;
    let latestRequest = 0;  // Only the newest request may change the page
    let loaderTimer = null;
    let isOpening = false;
    let isClosing = false;
    let lastOpener = null;  // Gets keyboard focus back when the reader closes
    const pageSections = document.querySelectorAll('.site-header, .filter-bar, .content-grid');
    let activeUrls = { txt: null, hi: null, en: null };
    let currentMeaningLang = localStorage.getItem('meaningLang') === 'en' ? 'en' : 'hi';

    // --- TOOLBAR TOGGLE LOGIC ---
    let isDragging = false;

    const hideToolbar = () => {
        if (toolbar && toolbar.classList.contains('active')) {
            toolbar.classList.remove('active');
        }
    };

    const showToolbar = () => {
        if (toolbar && !toolbar.classList.contains('active')) {
            toolbar.classList.add('active');
        }
    };

    if (modal) {
        // 1. Reset drag state when user first touches the screen
        modal.addEventListener('touchstart', () => {
            isDragging = false;
        }, { passive: true, capture: true });

        // 2. Hide immediately when finger moves (scrolling)
        modal.addEventListener('touchmove', () => {
            isDragging = true;
            hideToolbar();
        }, { passive: true, capture: true });

        // 3. Catch scrolling inside the modal (mouse wheel / trackpad / momentum)
        window.addEventListener('scroll', hideToolbar, { passive: true, capture: true });
        modal.addEventListener('scroll', hideToolbar, { passive: true, capture: true });

        // 4. Handle clicks on the screen vs toolbar
        modal.addEventListener('click', (e) => {
            // If they were swiping/scrolling, ignore this click
            if (isDragging) {
                isDragging = false;
                return;
            }
            
            // If the user taps INSIDE the toolbar or language toggle -> Wake it up
            if (toolbar && toolbar.contains(e.target)) {
                showToolbar();
                return;
            }
            if (langToggle && langToggle.contains(e.target)) {
                showToolbar();
                return;
            }
            
            // If the user taps ANYWHERE ELSE on the text/screen -> Fade it out
            hideToolbar();
        });
    }

    const parseMiniMarkdown = (text, isTranslation) => {
        if (!isTranslation) {
            return text;
        }

        let parsed = text
            .replace(/^[=-]{10,}\s*$/gm, '')            // Strip ASCII borders
            .replace(/^---\s*$/gm, '<hr>')              // --- divider
            .replace(/^####\s+(.*)$/gm, '<h4>$1</h4>')  // H4 for Mantra Headers
            .replace(/^###\s+(.*)$/gm, '<h3>$1</h3>')   // H3 Subheadings
            .replace(/^##\s+(.*)$/gm, '<h2>$1</h2>')    // H2 Main Headings
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold **word**
            .replace(/^\*\s+(.*)$/gm, '<li>$1</li>')    // Bullet points *
            .replace(/\*(?![\s*])([^*\n]*[^*\s])\*/g, '<em>$1</em>'); // Italic *word* (must run last)

        parsed = parsed.replace(/(<li>.*?<\/li>\s*)+/gs, match => `<ul>${match}</ul>`);
        parsed = parsed.replace(/<\/(h2|h3|h4|ul|hr)>\n+/g, '</$1>\n');
        parsed = parsed.replace(/\n{3,}/g, '\n\n');

        return `<div class="formatted-meaning">${parsed}</div>`;
    };

    // --- 1. THE PURE TEXT LOADER (No UI handling here anymore) ---
    const loadTextFile = async (url, isTranslation = false) => {
        const request = ++latestRequest;
        try {
            // 1. Instantly trigger CSS fade-out
            contentEl.style.opacity = '0';

            if (isTranslation) {
                titleEl.style.display = 'none';
                if (titleDivider) titleDivider.style.display = 'none';
            } else {
                titleEl.style.display = '';
                if (titleDivider) titleDivider.style.display = '';
            }

            const response = await fetch(url);
            if (!response.ok) throw new Error("File not found");
            // \u00A0 and \u2060 keep । and ॥ १॥ on the same line as the word before them
            const text = (await response.text()).replace(/(\S) +(?=[।॥])/g, '$1\u00A0').replace(/॥[ \u00A0]*(?=[०-९]+[ \u00A0]*॥)/g, '॥\u2060\u00A0');
            if (request !== latestRequest) return;

            // 2. Wait exactly 180ms for the fade-out, swap text, and fade back in
            await new Promise(resolve => setTimeout(resolve, 180));
            if (request !== latestRequest) return;

            contentEl.innerHTML = parseMiniMarkdown(text, isTranslation);
            
            // Reset scroll position
            const scrollContainer = document.querySelector('.text-scroll-container');
            if (scrollContainer) {
                scrollContainer.scrollTop = 0;
            } else {
                modal.scrollTop = 0;
            }

            // 3. Trigger CSS fade-in
            contentEl.style.opacity = '1';

        } catch (error) {
            if (request !== latestRequest) return;
            console.error("Error loading text:", error);
            contentEl.innerHTML = "Error loading document.";
            contentEl.style.opacity = '1'; // Ensure it becomes visible even on error
        }
    };

    // --- 2. MODAL TRIGGER (STRICT ASYNC SEQUENCE) ---
    gridContainer.addEventListener('click', async (e) => {
        const card = e.target.closest('.pdf-card');
        if (!card || isOpening) return;
        isOpening = true;

        const clickedBadge = e.target.closest('.meaning-badge');
        // Keyboard clicks have detail 0; after a mouse/touch click there is no focus to give back
        lastOpener = e.detail === 0 ? (clickedBadge || card.querySelector('.card-open')) : null;

        // STEP 1: SHOW THE LOADER ONLY IF THE TEXT IS SLOW
        loaderTimer = setTimeout(() => window.showLoader && window.showLoader(), LOADER_DELAY);

        // Added before loading, so Back during loading cancels instead of leaving the app
        history.pushState({ readerOpen: true }, "", "#reading");
        gridContainer.style.pointerEvents = 'none';

        activeUrls.txt = card.dataset.txtUrl || null;
        activeUrls.hi = card.dataset.hiUrl || null;
        activeUrls.en = card.dataset.enUrl || null;

        titleEl.textContent = card.dataset.title;
        
        const bgSvg = card.dataset.bgSvg;
        const randomBg = Math.floor(Math.random() * 4) + 1;
        readerBg.className = `reading-bg reader-bg-${randomBg}`;
        readerBg.style.backgroundImage = '';

        if (bgSvg) {
            watermarkBg.style.backgroundImage = `url('${bgSvg}')`;
        } else {
            watermarkBg.style.backgroundImage = 'none';
        }
        
        applyFontSize();

        let isTranslation = false;
        let targetUrl = activeUrls.txt;

        // SMART ROUTING:
        if (clickedBadge && (activeUrls.hi || activeUrls.en)) {
            if (!activeUrls[currentMeaningLang]) currentMeaningLang = activeUrls.hi ? 'hi' : 'en';
            
            if (activeUrls.hi && activeUrls.en) {
                langToggle.classList.toggle('en-active', currentMeaningLang === 'en');
                langToggle.classList.remove('hidden');
            } else {
                langToggle.classList.add('hidden');
            }
            isTranslation = true;
            targetUrl = activeUrls[currentMeaningLang];
        } else {
            langToggle.classList.add('hidden');
        }

        // STEP 2: WAIT FOR THE TEXT (loadTextFile shows its own error message if it fails)
        const loading = loadTextFile(targetUrl, isTranslation);
        const request = latestRequest;
        await loading;

        if (request !== latestRequest) return; // Closed with Back while loading
        clearTimeout(loaderTimer);
        isOpening = false;

        // STEP 3: OPEN THE MODAL (The text is already inside!)
        if (window.hideLoader) window.hideLoader();
        gridContainer.style.pointerEvents = '';
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        pageSections.forEach(section => { section.inert = true; });
        hideToolbar();
        modal.focus({ preventScroll: true });
    });

    // --- 3. IN-TRACK TOGGLE SWITCH CLICK HANDLER ---
    langToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        currentMeaningLang = (currentMeaningLang === 'hi') ? 'en' : 'hi';
        
        localStorage.setItem('meaningLang', currentMeaningLang);
        langToggle.classList.toggle('en-active', currentMeaningLang === 'en');
        
        const targetUrl = activeUrls[currentMeaningLang];
        if (targetUrl) {
            loadTextFile(targetUrl, true);
        }
    });

    // --- CLOSE BUTTON TRIGGER ---
    // A quick double tap must not go back twice, that would leave the app
    const closeReader = () => {
        if (isClosing || modal.classList.contains('hidden')) return;
        isClosing = true;
        history.back();
    };

    const btnClose = document.getElementById('close-reader');
    if (btnClose) {
        btnClose.addEventListener('click', (e) => {
            e.stopPropagation();
            closeReader();
        });
    }

    // --- PHYSICAL PHONE BACK BUTTON LISTENER ---
    window.addEventListener('popstate', () => {
        latestRequest++; // Cancels any text still loading
        clearTimeout(loaderTimer);
        isOpening = false;
        isClosing = false;
        if (window.hideLoader) window.hideLoader();
        gridContainer.style.pointerEvents = '';

        if (!modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
            pageSections.forEach(section => { section.inert = false; });
            if (lastOpener) lastOpener.focus({ preventScroll: true });
            else if (document.activeElement) document.activeElement.blur();

            gridContainer.style.pointerEvents = 'none';
            setTimeout(() => { 
                if (modal.classList.contains('hidden')) contentEl.innerHTML = ""; 
                gridContainer.style.pointerEvents = '';
            }, 200);
        }
    });

    // --- ESC KEY CLOSES THE READER ---
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeReader();
    });

    // Refreshing while reading lands on the grid, so drop the leftover "#reading"
    if (location.hash === '#reading') {
        history.replaceState(null, '', location.pathname + location.search);
    }

    // --- FONT SIZE CONTROLS ---
    const btnIncrease = document.getElementById('font-increase');
    const btnDecrease = document.getElementById('font-decrease');

    function applyFontSize() {
        contentEl.style.fontSize = `${currentFontSize * 1.08}rem`; // The Sanskrit font is drawn a little small
        if (fontIndicator) {
            fontIndicator.textContent = `${Math.round((currentFontSize / DEFAULT_FONT_SIZE) * 100)}%`;
        }
    }

    const changeFontSize = (step) => (e) => {
        e.stopPropagation(); // Prevents click from bubbling up and hiding toolbar
        const next = Math.round((currentFontSize + step) * 10) / 10;
        currentFontSize = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, next));
        localStorage.setItem('fontSize', currentFontSize);
        applyFontSize();
    };

    if (btnIncrease) btnIncrease.addEventListener('click', changeFontSize(0.2));
    if (btnDecrease) btnDecrease.addEventListener('click', changeFontSize(-0.2));
});
