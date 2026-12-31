// js/render.js

// Now an array to support broad matches (e.g. all Gods at once)
window.currentFilter = ['All']; 

// THE SMART MAPPING ENGINE
const filterConfig = {
    "ALL": { broadMatch: ["All"], children: [] },
    "DAYS": { 
        broadMatch: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        children: [
            { label: "MON", value: "Monday" }, { label: "TUE", value: "Tuesday" },
            { label: "WED", value: "Wednesday" }, { label: "THU", value: "Thursday" },
            { label: "FRI", value: "Friday" }, { label: "SAT", value: "Saturday" },
            { label: "SUN", value: "Sunday" }
        ]
    },
    "GODS": {
        broadMatch: ["Ganesha", "Shiva", "Devi", "Vishnu", "Surya", "Rama", "Navagraha", "Hanuman"],
        children: [
            { label: "GANESHA", value: "Ganesha" }, { label: "SHIVA", value: "Shiva" },
            { label: "VISHNU", value: "Vishnu" }, { label: "DEVI", value: "Devi" },
            { label: "SURYA", value: "Surya" }, { label: "RAMA", value: "Rama" },
            { label: "NAVAGRAHA", value: "Navagraha" }, { label: "HANUMAN", value: "Hanuman" }
        ]
    },
    "SUKTAM": {
        broadMatch: ["Suktam"],
        children: [
            { label: "PURUSHA", value: "Purusha" }, { label: "SRI", value: "Sri Suktam" },
            { label: "NARAYANA", value: "Narayana" }, { label: "MEDHA", value: "Medha" },
            { label: "BHU", value: "Bhu" }, { label: "NILA", value: "Nila" },
            { label: "BHAGYA", value: "Bhagya" }, { label: "DURGA", value: "Durga" },
            { label: "DURVA", value: "Durva" }, { label: "NAVAGRAHA", value: "Navagraha" },
            { label: "VISHNU", value: "Vishnu Suktam" }, { label: "GANESHA", value: "Ganesha Suktam" }
        ]
    },
    "STOTRAM": {
        broadMatch: ["Stotram", "Ashtakam", "Chalisa"],
        children: [
            { label: "ADITYA", value: "Aditya" }, { label: "BHAJA GOVINDAM", value: "Bhaja" },
            { label: "MAHISHASURA", value: "Mahishasura" }, { label: "TANDAVA", value: "Tandava" },
            { label: "LINGASHTAKAM", value: "Lingashtakam" }, { label: "BILVASHTAKAM", value: "Bilvashtakam" },
            { label: "KALABHAIRAVA", value: "Kalabhairava" }, { label: "SHARADA", value: "Sharada" },
            { label: "MARGABANDHU", value: "Margabandhu" }, { label: "PANCHAKSHARA", value: "Panchakshara" }, 
            { label: "RUDRASHTAKAM", value: "Rudrashtakam" },
            { label: "SHRI RAMA", value: "Shri Rama" }, 
            { label: "NAMA RAMAYANA", value: "Nama Ramayana" },
            { label: "DEVI APARADHA", value: "Aparadha" },
            { label: "HANUMAN CHALISA", value: "Chalisa" },
            { label: "GANANAYAKA", value: "Gananayaka" }
        ]
    },
    "PATH": {
        broadMatch: ["Rudram"],
        children: [
            { label: "LAGHUNYASAM", value: "Laghunyasam" },
            { label: "NAMAKAM", value: "Namakam" }, 
            { label: "CHAMAKAM", value: "Chamakam" }
        ]
    },
    "PRARTHANA": {
        broadMatch: ["Prarthana"],
        children: [
            { label: "GANAPATI", value: "Ganapati Prarthana" },
            { label: "KSHAMA", value: "Kshama Prarthana" },
            { label: "DEVI APARADHA", value: "Aparadha" },
            { label: "GAYATRI", value: "Gayatri" },
            { label: "SWASTI", value: "Swasti" }
        ]
    },
    "UPANISHAD": {
        broadMatch: ["Upanishad"],
        children: [
            { label: "ISHA", value: "Isha" },
            { label: "MANDUKYA", value: "Mandukya" },
            { label: "GANAPATI", value: "Atharvashirsham" },
            { label: "SURYA", value: "Surya Upanishad" }
        ]
    }
};

// Hindi names and common alternate names for the tags, so "सोमवार" or "mahadev" also work
const tagSearchTerms = {
    Monday: "सोमवार somvar", Tuesday: "मंगलवार mangalvar", Wednesday: "बुधवार budhvar",
    Thursday: "गुरुवार guruvar", Friday: "शुक्रवार shukravar", Saturday: "शनिवार shanivar", Sunday: "रविवार ravivar",
    Ganesha: "गणेश गणपति ganpati vinayaka", Shiva: "शिव महादेव mahadev shankar", Devi: "देवी माता mata",
    Vishnu: "विष्णु नारायण narayan", Surya: "सूर्य sun", Rama: "राम ram", Hanuman: "हनुमान", Navagraha: "नवग्रह",
    Suktam: "सूक्त", Stotram: "स्तोत्र", Mantra: "मन्त्र", Upanishad: "उपनिषद्", Prarthana: "प्रार्थना",
    Rudram: "रुद्र", Ashtakam: "अष्टकम्", Chalisa: "चालीसा"
};

// Folds spelling variants to one form: shree/shri/sri, laxmi/lakshmi, tandav/taandav, सूक्तं/सूक्तम्
const normalizeForSearch = (text) => text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .replace(/म्(?=\s|$)/g, 'ं')
    .replace(/[ङञणनम]्(?=[क-ह])/g, 'ं')
    .replace(/्(?=\s|$)/g, '')
    .replace(/x/g, 'ksh')
    .replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/aa/g, 'a')
    .replace(/w/g, 'v')
    .replace(/([bcdgkpst])h/g, '$1')
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim();

const searchIndex = new Map(vedasData.map(veda => {
    const words = normalizeForSearch([
        veda.title, veda.searchTerms || '', veda.description,
        ...veda.tags, ...veda.tags.map(tag => tagSearchTerms[tag] || '')
    ].join(' '));
    return [veda.id, { words: ` ${words}`, joined: words.replace(/ /g, ''), title: ` ${normalizeForSearch(`${veda.title} ${veda.searchTerms || ''}`)}` }];
}));

// Every typed word must match. Short words match only the start of a word, so "ram" doesn't find "rudram".
const matchesQuery = (veda, query) => {
    if (query === '') return true;
    const { words, joined } = searchIndex.get(veda.id);
    const everyWord = query.split(' ').every(word =>
        words.includes(word.length < 4 ? ` ${word}` : word)
    );
    const compact = query.replace(/ /g, '');
    return everyWord || (compact.length >= 6 && joined.includes(compact));
};

document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('text-grid');
    const primaryBtns = document.querySelectorAll('#primary-filters .filter-btn');
    const subFilterContainer = document.getElementById('sub-filters');

    // 1. Core Render Function
    window.renderCards = (filterArray = ['All'], searchQuery = '') => {
        gridContainer.innerHTML = '';
        const query = normalizeForSearch(searchQuery);
        const isBlankSearch = searchQuery.trim() === '';

        const filteredData = vedasData.filter(veda => {
            const matchesTag = filterArray.includes('All') || filterArray.some(val => 
                veda.tags.includes(val) || veda.title.includes(val)
            );
            
            // A query of only symbols normalises to nothing; treat it as no match, not as "show all"
            const matchesSearch = isBlankSearch || (query !== '' && matchesQuery(veda, query));

            return matchesTag && matchesSearch;
        });

        // Texts whose title or alternate name matches come before those matched by tag or description
        if (query !== '') {
            const titleMatches = (veda) => query.split(' ').every(word => searchIndex.get(veda.id).title.includes(` ${word}`));
            filteredData.sort((a, b) => titleMatches(b) - titleMatches(a));
        }

        if (filteredData.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.setAttribute('role', 'status');

            const message = document.createElement('p');
            message.textContent = `No texts found for “${searchQuery.trim()}”.`;

            const clearBtn = document.createElement('button');
            clearBtn.className = 'filter-btn';
            clearBtn.textContent = 'Clear search';
            clearBtn.addEventListener('click', () => {
                const searchInput = document.getElementById('search-input');
                searchInput.value = '';
                window.renderCards(window.currentFilter, '');
                searchInput.focus();
            });

            emptyState.append(message, clearBtn);
            gridContainer.appendChild(emptyState);
            return;
        }

        filteredData.forEach((veda) => {
            const card = document.createElement('article');
            card.classList.add('pdf-card');
            card.dataset.txtUrl = veda.txtUrl;
            card.dataset.title = veda.title;
            if (veda.bgSvg) card.dataset.bgSvg = veda.bgSvg;

            if (veda.hiUrl) card.dataset.hiUrl = veda.hiUrl;
            if (veda.enUrl) card.dataset.enUrl = veda.enUrl;

            card.style.setProperty('--card-hover-color', veda.hoverColor);
            // Absolute address: a relative one would be looked up from the css folder
            const shapeUrl = new URL(`assets/shapes/${veda.cardShape}.svg`, document.baseURI).href;
            card.style.setProperty('--card-shape', `url("${shapeUrl}")`);
            const iconHtml = veda.iconSvg ? `<img src="${veda.iconSvg}" class="card-icon" alt="" loading="lazy">` : '';

            const badgeHtml = (veda.hiUrl || veda.enUrl) 
                ? `<button class="meaning-badge" title="अर्थ पढ़ें (Read Meaning)" aria-label="${veda.title}: अर्थ पढ़ें (Read Meaning)">[ अर्थ ]</button>`
                : '';

            // Soft hyphens: very long words split neatly on narrow cards, and only when they must
            const cardTitle = veda.title.replace(/(\w{6,})(ashtakam|shirsham)\b/g, '$1&shy;$2');

            card.innerHTML = `
                <div class="card-bg-geometry"></div>
                <div class="hover-flood"></div>
                <div class="card-top">
                    ${iconHtml}
                    <h3 class="card-title-top"><button class="card-open">${cardTitle}</button></h3>
                </div>
                <div class="card-bottom">
                    <p class="card-desc">${veda.description}</p>
                    ${badgeHtml}
                </div>
            `;
            gridContainer.appendChild(card);
        });
    };

    // 2. Render Sub-Filters Logic
    const renderSubFilters = (category) => {
        const config = filterConfig[category];
        subFilterContainer.innerHTML = ''; 

        if (config.children.length === 0) {
            subFilterContainer.classList.add('hidden');
        } else {
            subFilterContainer.classList.remove('hidden');
            
            config.children.forEach(child => {
                const btn = document.createElement('button');
                btn.className = 'filter-btn sub-btn'; 
                btn.textContent = child.label;
                btn.dataset.value = child.value;
                
                btn.addEventListener('click', (e) => {
                    document.querySelectorAll('.sub-btn').forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    
                    window.currentFilter = [e.target.dataset.value]; 
                    const searchInput = document.getElementById('search-input');
                    window.renderCards(window.currentFilter, searchInput ? searchInput.value : '');
                });

                subFilterContainer.appendChild(btn);
            });
        }
    };

    // 3. Primary Button Click Logic
    primaryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            primaryBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            const category = e.target.dataset.category;
            
            window.currentFilter = filterConfig[category].broadMatch;
            
            renderSubFilters(category);

            const searchInput = document.getElementById('search-input');
            window.renderCards(window.currentFilter, searchInput ? searchInput.value : '');
        });
    });

    // Initial load
    window.renderCards(['All']);

    // --- 4. BULLETPROOF ZERO-NETWORK SW VERSION FETCHER ---
    (async () => {
        try {
            const sideTitle = document.querySelector('.side-title');
            
            if (sideTitle && 'caches' in window) {
                const cacheNames = await caches.keys();
                
                const latestVersion = cacheNames
                    .filter(name => name.startsWith('vedam-v'))
                    .map(name => parseInt(name.split('-v')[1])) 
                    .sort((a, b) => a - b)[0]; // Lowest = the running version (a waiting update has a higher number)
                
                if (latestVersion) {
                    const versionSpan = document.createElement('span');
                    versionSpan.className = 'version-tag';
                    versionSpan.textContent = `v${latestVersion}`;
                    sideTitle.prepend(versionSpan);
                }
            }
        } catch (error) {
            console.warn("Could not fetch version from Cache Storage.", error);
        }
    })();
});