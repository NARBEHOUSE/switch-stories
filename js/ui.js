/**
 * Switch Stories - the DOM interface on top of the scene.
 *
 * Screens: home, library, book, filters, lengths, story, settings, pause, pages, help.
 *
 * home     the main menu, beside a pop-up book of the stories' characters
 *          (js/menu-stage.js)
 * library  Pick a Book: a shelf of small open books, six at a time, with Sort,
 *          Filter and page arrows
 * book     one book opened wide: Read This Book, Peek Inside, Back to Books
 *
 * Their look is in css/menus.css. The other menus are plain, dark cards that
 * scale to fit the window. Calm on purpose, as in Glow Pop: many players have
 * CVI. Simple High Contrast is black, with no page turns.
 *
 * Settings are grouped into short pages (Reading, Pages, How It Looks,
 * Switches, Sound & Voice) so the rows stay big. How It Looks has a small
 * live picture of the story screen, so a caregiver sees each change.
 *
 * Scanning reads each choice simply: just what the button says, plus a
 * setting's current value. What a choice means is said after it is chosen.
 */

window.NSS = window.NSS || {};

NSS.UI = (function () {
    'use strict';

    let screen = 'home';
    let settingsFrom = 'home';
    let bookId = '', bookView = 0, leaving = false, turning = 0;
    let page = 'top';
    let libraryPage = 0;
    let librarySize = NSS.CONFIG.storiesPerScreen;
    let libraryTag = '';
    const SORT_KEY = 'nss-library-sort-v1';
    const SORTS = [
        { key: 'newest', label: 'Newest' },
        { key: 'alphabetical', label: 'Alphabetical' },
        { key: 'recent', label: 'Recently Read' },
        { key: 'most-read', label: 'Most Read' }
    ];
    let librarySort = 'newest';
    try {
        const saved = localStorage.getItem(SORT_KEY);
        if (SORTS.some(sort => sort.key === saved)) librarySort = saved;
    } catch (e) { /* Sorting also works when browser storage is unavailable. */ }
    let libraryLength = '';
    let filterPage = 0;
    let filterSize = 6;
    let pageGroup = 0;
    const PAGES_PER_GROUP = 3;
    const PAGE_RANGES = [
        { key: '6-10', label: '6–10 pages', speak: '6 to 10 pages', min: 6, max: 10 },
        { key: '11-20', label: '11–20 pages', speak: '11 to 20 pages', min: 11, max: 20 },
        { key: '21-plus', label: '21+ pages', speak: '21 or more pages', min: 21, max: Infinity }
    ];
    const el = {};

    function S() { return NSS.Settings; }
    const C = NSS.CONFIG;
    const displayScale = () => Math.max(1, Math.min(window.innerWidth / 1440, window.innerHeight / 900));
    function scaleDisplay() { el.root.style.setProperty('--display-scale', displayScale()); }
    function scanMode() { return S().get('pauseMode') === 'scan'; }

    /** A page to show in the How It Looks preview. */
    const SAMPLE_PAGE = { text: 'This is Rocky.', action: 'wag', object: null, bg: '#ffc9dc' };

    /** Early pages Peek Inside shows. Other books show their first two pages. */
    const PEEKS = {
        'i-love-to-read': [1, 3], 'lost-toy': [2, 3], 'polaris-the-north-star': [1, 3],
        'cat-and-dog-tea': [1, 3], 'froggy-family-goes-to-cape-cod': [1, 3],
        'rocky-says-hello': [1, 3], 'the-bright-night': [1, 3]
    };
    const COVERS = ['#a8323f', '#1f6f8b', '#6a3d9a', '#2f7d4f', '#c2611c', '#2b4c9b'];
    function reduced() {
        try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
    }

    // --- helpers -------------------------------------------------------------------

    function node(tag, cls, parent, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        if (parent) parent.appendChild(n);
        return n;
    }

    function button(cls, parent, label) {
        const b = node('button', 'nss-btn ' + (cls || ''), parent);
        b.type = 'button';
        if (label !== undefined) b.textContent = label;
        return b;
    }

    function onOff(v) { return v ? 'On' : 'Off'; }

    const ICON = (function () {
        const svg = body => '<svg class="nss-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + body + '</svg>';
        let teeth = '';
        for (let i = 0; i < 8; i++) {
            const a = Math.PI / 4 * i;
            teeth += '<line x1="' + (24 + Math.cos(a) * 13.5).toFixed(1) + '" y1="' + (24 + Math.sin(a) * 13.5).toFixed(1) +
                '" x2="' + (24 + Math.cos(a) * 18.5).toFixed(1) + '" y2="' + (24 + Math.sin(a) * 18.5).toFixed(1) + '" stroke-width="5.5"/>';
        }
        return {
            help: svg('<circle cx="24" cy="24" r="17"/><path d="M19 19a5 5 0 1 1 5 7v2"/><circle cx="24" cy="34" r="1.8" class="nss-dot"/>'),
            settings: svg('<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="5.5"/>' + teeth),
            exit: svg('<path d="M28 10H12v28h16"/><path d="M24 24h14"/><path d="M32 18l6 6-6 6"/>'),
            play: svg('<circle cx="24" cy="24" r="17"/><path d="M20 17l12 7-12 7z"/>'),
            back: svg('<path d="M30 12 18 24l12 12"/>'),
            hand: svg('<path d="M17 25V12a3 3 0 0 1 6 0v10M23 21V9a3 3 0 0 1 6 0v12M29 21v-8a3 3 0 0 1 6 0v14c0 8-5 13-12 13-5 0-8-3-11-8l-4-7a3 3 0 0 1 5-3l3 4"/>'),
            sort: svg('<path d="M15 38V10m-6 6 6-6 6 6M33 10v28m-6-6 6 6 6-6"/>'),
            more: svg('<path d="M18 12l12 12-12 12"/>'),
            restart: svg('<path d="M12 24a12 12 0 1 0 4-9"/><path d="M12 9v7h7"/>'),
            book: svg('<path d="M24 14c-4-3-10-4-16-3v24c6-1 12 0 16 3 4-3 10-4 16-3V11c-6-1-12 0-16 3z"/><path d="M24 14v24"/>'),
            books: svg('<rect x="8" y="10" width="8" height="28" rx="2"/><rect x="19" y="10" width="8" height="28" rx="2"/><path d="M31 12l7-2 6 26-7 2z"/>'),
            filter: svg('<path d="M7 11h34L28 26v10l-8 5V26z"/>'),
            pages: svg('<path d="M10 10h18l10 10v18H10z"/><path d="M28 10v10h10"/>'),
            speaker: svg('<path d="M9 19h7l9-7v24l-9-7H9z"/><path d="M32 18a9 9 0 0 1 0 12"/><path d="M37 13a16 16 0 0 1 0 22"/>'),
            eye: svg('<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6"/>'),
            switch: svg('<ellipse cx="24" cy="33" rx="17" ry="7"/><path d="M11 32v-6a13 8 0 0 1 26 0v6"/>'),
            pause: '<svg class="nss-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="13" y="10" width="8" height="28" rx="3" class="nss-fill"/><rect x="27" y="10" width="8" height="28" rx="3" class="nss-fill"/></svg>'
        };
    })();

    function menuItem(parent, label, icon) {
        const b = button('nss-menu-item', parent);
        node('span', 'nss-icon-chip', b).innerHTML = ICON[icon] || '';
        node('span', 'nss-menu-label', b, label);
        return b;
    }

    function card(screenEl, title, sub) {
        const c = node('div', 'nss-card', screenEl);
        if (title) node('h2', 'nss-title', c, title);
        if (sub !== undefined) node('p', 'nss-sub', c, sub);
        return c;
    }

    /** A canvas sized to its box, for still pictures drawn by the scene. */
    function sizedContext(canvas) {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return null;
        const visualScale = Math.max(1, canvas.getBoundingClientRect().width / w);
        const dpr = Math.min(window.devicePixelRatio || 1, C.maxPixelRatio) * visualScale;
        const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
        if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
        const c = canvas.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { c: c, w: w, h: h };
    }

    // --- build -----------------------------------------------------------------------

    function build() {
        el.root = document.getElementById('nss');
        scaleDisplay();
        el.stage = node('canvas', 'nss-stage', el.root);
        el.stage.setAttribute('aria-hidden', 'true');
        buildMenuBackground();

        // The story: the words at the bottom, over the picture.
        el.story = node('section', 'nss-story', el.root);
        el.textbox = node('div', 'nss-textbox', el.story);
        el.textbox.setAttribute('aria-live', 'polite');
        el.pageNo = node('div', 'nss-pageno', el.textbox);
        el.words = node('p', 'nss-words', el.textbox);
        // The instruction itself is the story scan choice, never the artwork.
        el.hint = button('nss-hint nss-page-btn', el.textbox);
        el.pageBtn = el.hint;
        el.credits = node('div', 'nss-credits', el.textbox);
        el.credits.hidden = true;
        // Credit links stay out of the page scan. A helper opening one must
        // never send the player straight out of switch control.
        el.credits.addEventListener('pointerdown', e => e.stopPropagation());
        el.credits.addEventListener('auxclick', e => e.preventDefault());
        el.credits.addEventListener('click', function (e) {
            const link = e.target.closest('a');
            if (!link) return;
            e.preventDefault();
            e.stopPropagation();
            if (screen === 'story' && !el.credits.hidden && link.protocol === 'https:') {
                openCreditWarning(link);
            }
        });
        el.creditWarning = node('section', 'nss-screen', el.root);
        const warning = card(el.creditWarning, 'Open website?');
        warning.classList.add('nss-card-narrow');
        warning.setAttribute('role', 'alertdialog');
        warning.setAttribute('aria-modal', 'true');
        warning.setAttribute('aria-label', 'Open website?');
        el.creditText = node('p', 'nss-sub', warning);
        el.creditText.id = 'credit-warning-text';
        warning.setAttribute('aria-describedby', el.creditText.id);
        const actions = node('div', 'nss-list', warning);
        el.creditCancel = button('nss-menu-item', actions, 'Cancel');
        el.creditOpen = button('nss-menu-item', actions, 'Open website');
        window.addEventListener('keydown', function (event) {
            if (screen !== 'creditWarning' || !['Escape', 'BrowserBack', 'Backspace'].includes(event.code)) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            if (!event.repeat) closeCreditWarning(false);
        }, true);
        el.endChoices = node('div', 'nss-end-choices', el.textbox);
        el.againBtn = menuItem(el.endChoices, 'Read Again', 'restart');
        el.libraryBtn = menuItem(el.endChoices, 'Pick a Different Story', 'books');
        el.pauseBtn = button('nss-pause-btn', el.story);
        el.pauseBtn.setAttribute('aria-label', 'Pause');
        el.ring = node('span', 'nss-ring', el.pauseBtn);
        node('span', 'nss-pause-icon', el.pauseBtn).innerHTML = ICON.pause;
        node('span', 'nss-pause-label', el.pauseBtn, 'Pause');
        // How to get to the menu, in both looks. Hidden in Scan to Pause, where Pause is scanned.
        el.pauseTip = node('span', 'nss-pause-tip', el.story);
        el.pauseTip.setAttribute('aria-hidden', 'true');

        // The main menu: choices on the left, the pop-up book on the right.
        el.home = node('section', 'nss-screen nss-home', el.root);
        const hp = node('div', 'nss-panel nss-home-panel', el.home);
        const brand = node('h1', 'nss-home-title', hp);
        node('span', '', brand, 'Switch');
        node('span', '', brand, 'Stories');
        el.homeList = node('div', 'nss-home-list', hp);
        [['books', 'Pick a Book', 'books'], ['help', 'How to Play', 'help'], ['settings', 'Settings', 'settings'], ['exit', 'Exit Game', 'exit']]
            .filter(m => !(m[0] === 'exit' && NSS.STANDALONE))
            .forEach(m => { menuItem(el.homeList, m[1], m[2]).dataset.home = m[0]; });
        NSS.MenuStage.build(el.home);

        // Pick a Book: a shelf of small open books.
        el.library = node('section', 'nss-screen nss-shelf', el.root);
        const lc = node('div', 'nss-panel nss-shelf-panel', el.library);
        const head = node('div', 'nss-shelf-head', lc);
        const heading = node('div', 'nss-shelf-heading', head);
        node('h2', 'nss-shelf-title', heading, 'Pick a Book');
        el.librarySub = node('p', 'nss-shelf-sub', heading);
        el.librarySub.setAttribute('aria-live', 'polite');
        el.sortBtn = menuItem(head, 'Sort: Newest', 'sort');
        el.filterBtn = menuItem(head, 'Filter Stories', 'filter');
        el.clearFilter = menuItem(head, 'Show All', 'books');
        el.tiles = node('div', 'nss-shelf-books', lc);
        el.libraryEmpty = node('p', 'nss-shelf-sub', lc, 'No stories match this filter. Choose another filter or show all stories.');
        const foot = node('div', 'nss-shelf-foot', lc);
        el.libraryPrevious = menuItem(foot, 'Previous Books', 'back');
        el.libraryNext = menuItem(foot, 'Next Books', 'more');
        el.libraryHome = menuItem(foot, 'Main Menu', 'book');

        // One book, opened wide.
        el.book = node('section', 'nss-screen nss-opened', el.root);
        const bp = node('div', 'nss-panel nss-opened-panel', el.book);
        el.bigBook = node('div', 'bk bk-big', bp);
        node('div', 'bk-cover', el.bigBook);
        el.bigLeft = node('div', 'bk-page bk-left', el.bigBook);
        el.bigRight = node('div', 'bk-page bk-right', el.bigBook);
        el.bigLeaf = node('div', 'bk-leaf', el.bigBook);
        el.leafFront = node('div', 'bk-page bk-face', el.bigLeaf);
        el.leafBack = node('div', 'bk-page bk-face bk-face-back', el.bigLeaf);
        const choices = node('div', 'nss-opened-choices', bp);
        el.bookRead = menuItem(choices, 'Read This Book', 'play');
        el.bookRead.classList.add('nss-primary');
        el.bookPeek = menuItem(choices, 'Peek Inside', 'eye');
        el.bookBack = menuItem(choices, 'Back to Books', 'back');

        el.filters = node('section', 'nss-screen', el.root);
        const fc = card(el.filters, 'Filter Stories', 'Browse by most read, page count, or tag.');
        fc.classList.add('nss-card-filters');
        el.filterStatus = node('p', 'nss-filter-status', fc);
        el.filterChoices = node('div', 'nss-filter-choices', fc);
        const filterNav = node('div', 'nss-filter-navigation', fc);
        el.filterMore = menuItem(filterNav, 'More Tags', 'more');
        el.filterMore.classList.add('nss-filter-more');
        el.filterBack = menuItem(filterNav, 'Back to Stories', 'back');

        el.lengths = node('section', 'nss-screen', el.root);
        const lengthsCard = card(el.lengths, 'By Page Count', 'Page counts include title and ending pages.');
        lengthsCard.classList.add('nss-card-filters');
        el.lengthStatus = node('p', 'nss-filter-status', lengthsCard);
        el.lengthChoices = node('div', 'nss-filter-choices nss-page-ranges', lengthsCard);
        const lengthNav = node('div', 'nss-filter-navigation', lengthsCard);
        el.lengthBack = menuItem(lengthNav, 'Back to Filters', 'back');

        // Settings: one card, redrawn for each page.
        el.settings = node('section', 'nss-screen', el.root);
        el.settingsCard = node('div', 'nss-card nss-card-settings', el.settings);
        el.settingsTitle = node('h2', 'nss-title', el.settingsCard);
        el.settingsBody = node('div', 'nss-settings-body', el.settingsCard);
        el.settingsList = node('div', 'nss-settings-list', el.settingsBody);
        el.preview = node('div', 'nss-preview', el.settingsBody);
        el.previewPic = node('canvas', 'nss-preview-pic', el.preview);
        el.previewPic.setAttribute('aria-hidden', 'true');

        // Pause.
        el.pause = node('section', 'nss-screen', el.root);
        const pc = card(el.pause, 'Paused');
        pc.classList.add('nss-card-narrow', 'nss-card-pause');
        el.pauseList = node('div', 'nss-list', pc);
        PAUSE_ITEMS.forEach(function (m, i) { menuItem(el.pauseList, m.label, m.icon).dataset.pause = String(i); });

        // Only three page numbers at a time, in the same scan order as the screen.
        el.pages = node('section', 'nss-screen', el.root);
        const pg = card(el.pages, 'Go to Page');
        pg.classList.add('nss-card-narrow', 'nss-card-pages');
        node('p', 'nss-sub', pg, 'Which page would you like to read?');
        el.pageStatus = node('p', 'nss-page-status', pg);
        el.pageChoices = node('div', 'nss-page-choices', pg);
        const pageNav = node('div', 'nss-page-navigation', pg);
        el.pagePrevious = button('nss-menu-item', pageNav, '\u2190 Previous');
        el.pageNext = button('nss-menu-item', pageNav, 'Next \u2192');
        el.pagePrevious.setAttribute('aria-label', 'Previous pages');
        el.pageNext.setAttribute('aria-label', 'Next pages');
        const pageFooter = node('div', 'nss-page-navigation', pg);
        el.pageCover = button('nss-menu-item', pageFooter, 'Cover');
        el.pageBack = button('nss-menu-item', pageFooter, 'Back to Pause');

        // How to play.
        el.help = node('section', 'nss-screen', el.root);
        const hc = node('div', 'nss-card nss-card-narrow', el.help);
        el.helpTitle = button('nss-help-title', hc);
        el.helpTitle.innerHTML = '<span class="nss-icon-chip">' + ICON.speaker + '</span><span>How to Play</span>';
        el.helpBody = node('div', 'nss-help-body', hc);
        el.helpBack = menuItem(hc, 'Back', 'back');

        // A tap anywhere on the story counts as a press. Buttons in the scan
        // handle their own clicks.
        el.story.addEventListener('pointerdown', function (e) {
            if (screen !== 'story' || e.button > 0 || !NSS.Input.isFreePlay()) return;
            if (e.target.closest && e.target.closest('button, a, .nss-credits')) return;
            e.preventDefault();
            NSS.Story.press();
        });
        el.pageBtn.addEventListener('click', function (e) {
            if (screen !== 'story' || !NSS.Input.isFreePlay()) return;
            e.preventDefault();
            NSS.Story.press();
        });
        // Two ways to the menu, both always there: a helper clicks or taps the
        // on-screen Pause button, and the switch user holds Enter (with the
        // filling ring). In Scan to Pause, Pause is also a scan item.
        el.pauseBtn.addEventListener('click', function (e) {
            if (screen !== 'story') return;
            // Scanning handles this button on story pages and the end choices.
            // Only free-play pages need a separate helper click handler.
            if (!NSS.Input.isFreePlay()) return;
            e.preventDefault();
            NSS.Game.pause();
        });
        window.addEventListener('contextmenu', function (e) { if (screen === 'story') e.preventDefault(); });

        window.addEventListener('resize', function () {
            scaleDisplay();
            reserveReadingHeight();
            if (screen === 'library') {
                const focusedId = NSS.Input.state().id;
                const top = el.library.scrollTop;
                renderLibrary();
                el.library.scrollTop = top;
                NSS.Input.refresh(false, focusedId);
            }
            if (screen === 'filters') {
                const focusedId = NSS.Input.state().id;
                renderFilters();
                NSS.Input.refresh(false, focusedId);
            }
            if (screen === 'settings') sizePreview();
            fit();
            paintPictures();
        });
        // Keep the existing scan choices/order. Moving its highlight also
        // brings the complete choice into view on smaller displays.
        let revealFrame = 0;
        const revealChoice = () => {
            if (revealFrame) return;
            revealFrame = requestAnimationFrame(() => {
                revealFrame = 0;
                if (!['home', 'library', 'book'].includes(screen)) return;
                const page = el[screen];
                const choice = page.querySelector('.nss-focus, .nss-focus-full') ||
                    (page.contains(document.activeElement) ? document.activeElement : null);
                if (choice) choice.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            });
        };
        // The pop-up book and turning pages change classes too, so watch only the choices.
        [el.homeList, el.library, el.book.querySelector('.nss-opened-choices')].forEach(list => {
            new MutationObserver(revealChoice).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
            list.addEventListener('focusin', revealChoice);
        });
        try {
            window.NarbeVoiceManager.onSettingsChange(refreshSettingsValues);
            window.NarbeScanManager.subscribe(refreshSettingsValues);
        } catch (e) { /* managers missing */ }
        applyLook();
        if (document.fonts) document.fonts.ready.then(reserveReadingHeight);
    }

    /**
     * The menus' picture: a storybook forest behind the library, Settings and
     * How to Play (not Pause, which shows the story it paused). It holds still
     * (moving it made the user dizzy); a few soft fireflies rise and fade to
     * catch the player's eye. It only shows in the Picture Book look, and only
     * once the picture loads; Simple High Contrast menus are plain black.
     */
    function buildMenuBackground() {
        const bg = el.menuBg = node('div', 'nss-menu-bg', el.root);
        bg.setAttribute('aria-hidden', 'true');
        const pic = node('img', 'nss-menu-pic', bg);
        pic.alt = '';
        pic.onload = function () { bg.classList.add('ready'); };
        pic.onerror = function () { bg.classList.remove('ready'); };
        pic.src = C.libraryBackground;
        // Spread along the sides and the bottom, mostly clear of the card.
        for (let i = 0; i < C.fireflies; i++) {
            const f = node('span', 'nss-firefly', bg);
            const side = i % 3;     // left, right, bottom
            const x = side === 0 ? 3 + (i * 7) % 16 : side === 1 ? 81 + (i * 5) % 16 : 22 + (i * 13) % 56;
            const y = side === 2 ? 82 + (i * 3) % 12 : 30 + (i * 11) % 60;
            f.style.setProperty('--x', x + '%');
            f.style.setProperty('--y', y + '%');
            f.style.setProperty('--dx', ((i % 2 ? 1 : -1) * (2 + i % 4)) + 'vw');
            f.style.setProperty('--d', (9 + (i * 7) % 7) + 's');
            f.style.setProperty('--delay', (-(i * 1.7) % 12).toFixed(1) + 's');
        }
    }

    function refreshSettingsValues() {
        if (screen !== 'settings') return;
        renderSettings();
        NSS.Input.refresh(false);
    }

    /** The Look and Text Size settings, on the story screen. */
    function applyLook() {
        el.root.classList.toggle('cvi', S().cvi());
        el.root.classList.toggle('xl', S().is('textSize', 'xl'));
        reserveReadingHeight();
    }

    // --- screens ----------------------------------------------------------------------

    function show(name) {
        screen = name;
        ['home', 'library', 'book', 'filters', 'lengths', 'story', 'settings', 'pause', 'pages', 'help', 'creditWarning'].forEach(function (k) { el[k].classList.toggle('show', k === name); });
        el.root.dataset.screen = name;
        el.root.dataset.pauseMode = S().get('pauseMode');
        el.pauseTip.textContent = scanMode() ? 'Choose Pause to open the menu.' : 'Hold ' + window.NarbeSwitchInput.label('select') + ' or tap Pause to open the menu.';
        el.root.classList.toggle('story-open', NSS.Story.active());
        applyLook();
        leaving = false;
        el.book.classList.remove('leaving');
        if (name === 'home' || name === 'book') el[name].scrollTop = 0;
        if (name === 'home') NSS.MenuStage.start(); else NSS.MenuStage.stop();

        if (name === 'settings') { openPage('top'); return; }
        if (name === 'help') renderHelp();
        if (name === 'library') renderLibrary();
        if (name === 'book') renderBook();
        if (name === 'filters') renderFilters();
        if (name === 'lengths') renderLengths();
        if (name === 'pages') {
            const v = NSS.Story.view();
            pageGroup = Math.floor((Math.max(1, v ? v.index : 1) - 1) / PAGES_PER_GROUP);
            renderPageChoices();
        }

        fit();
        NSS.Input.refresh(true);
        paintPictures();

        const line = {
            home: 'Switch Stories.',
            library: 'Pick a Book. ' + librarySummary() + '.',
            book: bookLine(),
            filters: 'Filter Stories. Browse by most read, page count, or tag, or show all stories.',
            lengths: 'By Page Count. Choose how many pages. Counts include title and ending pages.',
            pause: 'Paused.',
            pages: 'Go to Page. ' + el.pageStatus.textContent + '. Choose a page, or use the arrows for more pages.',
            help: 'How to play. Choose the title to hear the directions.'
        }[name];
        if (line) NSS.Input.announce(line);
    }

    function current() { return screen; }

    /** Menu cards scale to fit. The main menu, shelf and opened book size themselves. */
    function fit() {
        const sec = el[screen];
        const c = sec && sec.querySelector && sec.querySelector('.nss-card');
        if (!c) return;
        c.style.setProperty('--card-scale', '1');
        const w = c.offsetWidth, h = c.offsetHeight;
        if (!w || !h) return;
        const s = Math.min(displayScale(), (window.innerWidth - 16) / w, (window.innerHeight - 16) / h);
        c.style.setProperty('--card-scale', s.toFixed(3));
    }

    function holdRing(p) {
        p = Math.max(0, Math.min(1, p || 0));
        el.ring.style.setProperty('--p', p.toFixed(3));
        el.pauseBtn.classList.toggle('holding', p > 0);
    }

    /** Still pictures (cover tiles, settings preview) are drawn when they change, not every frame. */
    let paintQueued = false;
    function paintPictures() {
        if (paintQueued) return;         // a book's pictures arrive together: draw once
        paintQueued = true;
        requestAnimationFrame(function () {
            paintQueued = false;
            if (screen === 'library' || screen === 'book') {
                el[screen].querySelectorAll('canvas[data-story]').forEach(function (canvas) {
                    const story = NSS.Library.get(canvas.dataset.story);
                    const s = story && sizedContext(canvas);
                    // One picture that cannot be drawn must not blank the other books.
                    try { if (s) NSS.Scene.paintStill(s.c, s.w, s.h, story.pages[Number(canvas.dataset.page)], { cover: true }); }
                    catch (e) { console.warn('[NSS] Could not draw a picture for ' + story.title + ':', e); }
                });
            } else if (screen === 'settings' && page === 'look') {
                const s = sizedContext(el.previewPic);
                // Preview the paused page; use a sample only when no book is open.
                const current = NSS.Story.view();
                const first = NSS.Library.all()[0];
                const previewPage = current ? current.page : (first && first.pages[1] ? first.pages[1] : SAMPLE_PAGE);
                if (s) NSS.Scene.paintPreview(s.c, s.w, s.h, previewPage, current?.still ? current.progress : 0);
            }
        });
    }

    function storyCanvas(parent, story, pageIndex, cls) {
        const canvas = node('canvas', cls || 'bk-pic', parent);
        canvas.dataset.story = story.id;
        canvas.dataset.page = String(pageIndex);
        canvas.setAttribute('aria-hidden', 'true');
        return canvas;
    }
    function coverColor(story) {
        const i = NSS.Library.all().indexOf(story);
        return COVERS[(i < 0 ? 0 : i) % COVERS.length];
    }
    function pagesLabel(story) { return story.pageCount + (story.pageCount === 1 ? ' page' : ' pages'); }

    // --- library ---------------------------------------------------------------------

    function storyCount(n) { return n + (n === 1 ? ' story' : ' stories'); }

    function inPageRange(story, range) { return story.pageCount >= range.min && story.pageCount <= range.max; }
    function hasLibraryFilter() { return !!(libraryTag || libraryLength); }

    function sortLabel() { return SORTS.find(sort => sort.key === librarySort).label; }

    function setLibrarySort(key) {
        librarySort = key;
        libraryPage = 0;
        try { localStorage.setItem(SORT_KEY, key); } catch (e) { /* Keep the choice for this session. */ }
    }

    function filteredStories() {
        const range = PAGE_RANGES.find(r => r.key === libraryLength);
        const stories = NSS.Library.all().filter(story =>
            (!libraryTag || story.tags.some(tag => tag.toLowerCase() === libraryTag)) && (!range || inPageRange(story, range)));
        // Unread stories follow recent reads; new releases break history ties.
        stories.sort((a, b) => {
            let order = 0;
            if (librarySort === 'alphabetical') order = a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true });
            else if (librarySort === 'recent') order = NSS.ReadingHistory.lastRead(b.id) - NSS.ReadingHistory.lastRead(a.id);
            else if (librarySort === 'most-read') order = NSS.ReadingHistory.count(b.id) - NSS.ReadingHistory.count(a.id);
            return order || b.availableOn.localeCompare(a.availableOn);
        });
        return stories;
    }

    function filterTags() {
        const tags = new Map();
        NSS.Library.all().forEach(story => story.tags.forEach(label => {
            const key = label.toLowerCase();
            if (!tags.has(key)) tags.set(key, { key: key, label: label, count: 0 });
            tags.get(key).count++;
        }));
        return Array.from(tags.values()).sort((a, b) => a.label.localeCompare(b.label));
    }

    function librarySummary() {
        const tag = filterTags().find(t => t.key === libraryTag);
        const range = PAGE_RANGES.find(r => r.key === libraryLength);
        return (range ? range.label : tag ? tag.label : 'All stories') + ' · ' + storyCount(filteredStories().length);
    }

    function libraryCapacity() {
        return C.storiesPerScreen;
    }

    function libraryPages() { return Math.max(1, Math.ceil(filteredStories().length / librarySize)); }

    function storiesOnScreen() {
        const all = filteredStories();
        libraryPage = Math.min(libraryPage, libraryPages() - 1);
        return all.slice(libraryPage * librarySize, (libraryPage + 1) * librarySize);
    }

    function renderLibrary() {
        const nextSize = libraryCapacity();
        libraryPage = Math.floor(libraryPage * librarySize / nextSize);
        librarySize = nextSize;
        const list = storiesOnScreen();
        el.tiles.innerHTML = '';
        el.library.scrollTop = 0;
        list.forEach(function (story) {
            const t = button('nss-shelf-book', el.tiles);
            t.dataset.story = story.id;
            t.setAttribute('aria-label', story.title);
            const bk = node('span', 'bk', t);
            bk.style.setProperty('--cover', coverColor(story));
            node('span', 'bk-cover', bk);
            storyCanvas(node('span', 'bk-page bk-left', bk), story, 0);
            const right = node('span', 'bk-page bk-right', bk);
            const words = node('span', 'bk-shelf-words', right);
            node('span', 'bk-title', words, story.title);
            const tags = node('span', 'bk-tags', words);
            story.tags.forEach(tag => node('span', 'bk-tag', tags, tag));
            node('span', 'bk-count', right, pagesLabel(story));
            // The corner that flutters when this book is highlighted.
            node('span', 'bk-corner', bk);
            const description = node('span', 'nss-shelf-about', t, story.description);
            description.id = 'description-' + story.id;
            t.setAttribute('aria-describedby', description.id);
        });
        const none = !NSS.Library.all().length;
        el.librarySub.textContent = none ? 'No stories yet.' : librarySummary() +
            (libraryPages() > 1 ? ' · Page ' + (libraryPage + 1) + ' of ' + libraryPages() : '');
        el.libraryEmpty.hidden = none || list.length > 0;
        el.libraryPrevious.hidden = el.libraryNext.hidden = libraryPages() <= 1;
        el.libraryPrevious.disabled = libraryPage === 0;
        el.libraryNext.disabled = libraryPage === libraryPages() - 1;
        el.clearFilter.style.display = hasLibraryFilter() ? '' : 'none';
        el.filterBtn.querySelector('.nss-menu-label').textContent = hasLibraryFilter() ? 'Change Filter' : 'Filter Stories';
        el.sortBtn.querySelector('.nss-menu-label').textContent = 'Sort: ' + sortLabel();
        el.sortBtn.setAttribute('aria-label', 'Sort: ' + sortLabel());
        el.sortBtn.title = 'Press to change the story order';
    }

    function chooseLibraryFilter(options) {
        const next = options || {};
        if (next.mostRead) setLibrarySort('most-read');
        else {
            libraryTag = next.tag || '';
            libraryLength = next.length || '';
        }
        libraryPage = 0;
        show('library');
    }

    function renderFilters() {
        const nextSize = window.innerHeight < 600 ? 2 : 6;
        filterPage = Math.floor(filterPage * filterSize / nextSize);
        filterSize = nextSize;
        const tags = filterTags();
        const pages = Math.max(1, Math.ceil(tags.length / filterSize));
        filterPage = Math.min(filterPage, pages - 1);
        el.filterStatus.textContent = 'Showing: ' + librarySummary() + (pages > 1 ? ' · Tags ' + (filterPage + 1) + ' of ' + pages : '');
        el.filterChoices.innerHTML = '';
        [{ key: '', label: 'All Stories', count: NSS.Library.all().length },
            { key: null, label: 'Most Read', count: NSS.Library.all().length },
            { pageCounts: true, label: 'By Page Count' }]
            .concat(tags.slice(filterPage * filterSize, (filterPage + 1) * filterSize))
            .forEach(tag => {
                const b = button('nss-menu-item nss-filter-choice', el.filterChoices);
                const mostRead = tag.key === null, pageCounts = !!tag.pageCounts;
                const selected = pageCounts ? !!libraryLength : mostRead ? librarySort === 'most-read' : !libraryLength && tag.key === libraryTag;
                if (pageCounts) b.dataset.pageCounts = 'true';
                else if (mostRead) b.dataset.sort = 'most-read';
                else b.dataset.tag = tag.key;
                b.setAttribute('aria-pressed', String(selected));
                b.setAttribute('aria-label', tag.label + (mostRead ? ' in this browser. ' : '. ') + (pageCounts ? 'Choose a page range' : storyCount(tag.count)) + (selected ? '. Selected.' : '.'));
                const label = node('span', 'nss-menu-label', b, tag.label);
                if (selected) node('span', 'nss-filter-selected', label, 'Selected');
                node('span', 'nss-filter-count', b, pageCounts ? 'Choose ›' : mostRead ? 'This browser' : storyCount(tag.count));
            });
        el.filterMore.style.display = pages > 1 ? '' : 'none';
    }

    function filterScannables() {
        const list = Array.from(el.filterChoices.children).map(b => ({
            id: b.dataset.pageCounts ? 'filter:page-count' : b.dataset.sort === 'most-read' ? 'filter:most-read' : 'filter:tag:' + b.dataset.tag, el: b,
            speak: b.getAttribute('aria-label'),
            action: function () {
                if (b.dataset.pageCounts) show('lengths');
                else chooseLibraryFilter({ tag: b.dataset.tag, mostRead: b.dataset.sort === 'most-read' });
            }
        }));
        if (filterTags().length > filterSize) list.push({
            id: 'filter:more', el: el.filterMore, speak: 'More Tags',
            action: function () {
                filterPage = (filterPage + 1) % Math.ceil(filterTags().length / filterSize);
                renderFilters(); fit(); NSS.Input.refresh(true);
                NSS.Input.announce('More tags. ' + el.filterStatus.textContent);
            }
        });
        list.push({ id: 'filter:back', el: el.filterBack, speak: 'Back to Stories', action: function () {
            show('library'); NSS.Input.refresh(true, 'library:filter');
        } });
        return list;
    }

    function renderLengths() {
        el.lengthStatus.textContent = 'Showing: ' + librarySummary();
        el.lengthChoices.innerHTML = '';
        PAGE_RANGES.forEach(range => {
            const count = NSS.Library.all().filter(story => inPageRange(story, range)).length;
            const selected = libraryLength === range.key;
            const b = button('nss-menu-item nss-filter-choice', el.lengthChoices);
            b.dataset.range = range.key;
            b.setAttribute('aria-pressed', String(selected));
            b.setAttribute('aria-label', range.speak + '. ' + storyCount(count) + (selected ? '. Selected.' : '.'));
            const label = node('span', 'nss-menu-label', b, range.label);
            if (selected) node('span', 'nss-filter-selected', label, 'Selected');
            node('span', 'nss-filter-count', b, storyCount(count));
        });
    }

    function lengthScannables() {
        const list = Array.from(el.lengthChoices.children).map(b => ({
            id: 'length:' + b.dataset.range, el: b, speak: b.getAttribute('aria-label'),
            action: function () { chooseLibraryFilter({ length: b.dataset.range }); }
        }));
        list.push({ id: 'length:back', el: el.lengthBack, speak: 'Back to Filters', action: function () {
            show('filters'); NSS.Input.refresh(true, 'filter:page-count');
        } });
        return list;
    }

    function libraryScannables() {
        const list = [{ id: 'library:sort', el: el.sortBtn, speak: 'Sort: ' + sortLabel(),
            action: function () {
                const index = SORTS.findIndex(sort => sort.key === librarySort);
                setLibrarySort(SORTS[(index + 1) % SORTS.length].key);
                renderLibrary(); fit(); paintPictures();
                NSS.Input.refresh(true, 'library:sort');
                NSS.Input.announce('Sort: ' + sortLabel());
            } }, { id: 'library:filter', el: el.filterBtn, speak: hasLibraryFilter() ? 'Change Filter' : 'Filter Stories',
            action: function () { filterPage = 0; show('filters'); } }];
        if (hasLibraryFilter()) list.push({ id: 'library:clear', el: el.clearFilter, speak: 'Show All Stories', action: function () { chooseLibraryFilter(); } });
        storiesOnScreen().forEach(function (story) {
            list.push({
                id: 'library:' + story.id,
                el: el.tiles.querySelector('[data-story="' + CSS.escape(story.id) + '"]'),
                speak: story.title,
                description: story.description,
                action: function () { openBook(story.id); }
            });
        });
        if (libraryPages() > 1) {
            if (!el.libraryPrevious.disabled) list.push({
                id: 'library:previous', el: el.libraryPrevious,
                speak: 'Previous books. Page ' + libraryPage + ' of ' + libraryPages(),
                action: () => changeLibraryPage(-1)
            });
            if (!el.libraryNext.disabled) list.push({
                id: 'library:next', el: el.libraryNext,
                speak: 'Next books. Page ' + (libraryPage + 2) + ' of ' + libraryPages(),
                action: () => changeLibraryPage(1)
            });
        }
        list.push({ id: 'library:home', el: el.libraryHome, speak: 'Main Menu', action: function () { show('home'); } });
        return list;
    }

    // --- the main menu ----------------------------------------------------------------

    const HOME_ACTIONS = {
        books: function () { show('library'); },
        help: function () { show('help'); },
        settings: function () { settingsFrom = 'home'; show('settings'); },
        exit: function () { NSS.Game.exit(); }
    };
    function homeScannables() {
        return Array.from(el.homeList.children).map(b => ({
            id: 'home:' + b.dataset.home, el: b, speak: b.querySelector('.nss-menu-label').textContent,
            action: HOME_ACTIONS[b.dataset.home]
        }));
    }

    // --- one opened book ----------------------------------------------------------------

    function peekPages(story) {
        // Never reach the ending of a very short book.
        return (PEEKS[story.id] || [1, 2]).filter(i => i < story.pages.length - 1);
    }
    function bookLine() {
        const story = NSS.Library.get(bookId);
        return story ? story.title + '. ' + pagesLabel(story) + '. Read this book, or peek inside.' : '';
    }

    /** Fill one side of the opened book. View 0 is about the book; the others are peeks. */
    function fillPage(target, story, view, side) {
        target.replaceChildren();
        target.classList.toggle('bk-peek', view > 0);
        if (!view) {
            if (side === 'left') { storyCanvas(target, story, 0); return; }
            const about = node('div', 'bk-about', target);
            node('h2', 'bk-title', about, story.title);
            node('p', 'bk-teaser', about, story.description);
            const tags = node('div', 'bk-tags', about);
            node('span', 'bk-tag bk-tag-pages', tags, pagesLabel(story));
            story.tags.forEach(tag => node('span', 'bk-tag', tags, tag));
            return;
        }
        // One wide picture runs across both pages, with the page's words below it.
        const index = peekPages(story)[view - 1], p = story.pages[index];
        storyCanvas(node('div', 'bk-wide', target), story, index, 'bk-wide-pic bk-wide-' + side);
        const words = (p.textParts ? p.textParts[0] : p.text).trim();
        const caption = words || 'A picture from the story';
        if (side === 'left') { node('p', 'bk-caption', target, caption); return; }
        // Upright phones: the picture fills the top page and the words fill this one.
        node('p', 'bk-words' + (caption.length > 90 ? ' bk-words-long' : ''), target, caption);
        node('p', 'bk-caption bk-caption-page', target, 'Page ' + (index + (story.numberedCover ? 1 : 0)));
    }

    function peekLabel() {
        const story = NSS.Library.get(bookId);
        if (!bookView) return 'Peek Inside';
        return bookView < peekPages(story).length ? 'Next Picture' : 'About This Book';
    }
    function setPeekLabel() { el.bookPeek.querySelector('.nss-menu-label').textContent = peekLabel(); }

    function renderBook() {
        const story = NSS.Library.get(bookId);
        turning++;
        bookView = 0;
        el.bigLeaf.classList.remove('on');
        el.bigBook.style.setProperty('--cover', coverColor(story));
        fillPage(el.bigLeft, story, 0, 'left');
        fillPage(el.bigRight, story, 0, 'right');
        el.bookPeek.style.display = peekPages(story).length ? '' : 'none';
        setPeekLabel();
    }

    /** Turn one page of the opened book: forward to a peek, back to its details. */
    function turnBook(view) {
        const story = NSS.Library.get(bookId), from = bookView, back = view < from, token = ++turning;
        bookView = view;
        const settle = function () {
            if (token !== turning) return;
            fillPage(el.bigLeft, story, view, 'left');
            fillPage(el.bigRight, story, view, 'right');
            el.bigLeaf.classList.remove('on');
            paintPictures();
        };
        if (reduced() || S().cvi() || !el.bigLeaf.animate) { settle(); return Promise.resolve(); }
        // The moving leaf has the earlier spread's right page on its front and
        // the later spread's left page on its back.
        const early = back ? view : from, late = back ? from : view;
        fillPage(el.bigLeft, story, early, 'left');
        fillPage(el.leafFront, story, early, 'right');
        fillPage(el.leafBack, story, late, 'left');
        fillPage(el.bigRight, story, late, 'right');
        el.bigLeaf.classList.add('on');
        paintPictures();
        const frames = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
        const move = el.bigLeaf.animate(back ? frames.reverse() : frames, { duration: 850, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
        return Promise.resolve(move.finished).catch(() => {}).then(function () { settle(); if (move.cancel) move.cancel(); });
    }

    function openBook(id) {
        const story = NSS.Library.get(id);
        if (!story) return;
        const shelf = el.tiles.querySelector('[data-story="' + CSS.escape(id) + '"] .bk');
        const from = shelf && shelf.getBoundingClientRect();
        bookId = id;
        show('book');
        // Start loading the peeks now, so their pages are ready to turn to.
        peekPages(story).forEach(function (i) {
            const c = document.createElement('canvas');
            c.width = 40; c.height = 25;
            NSS.Scene.paintStill(c.getContext('2d'), 40, 25, story.pages[i], { cover: true });
        });
        // The small book glides from its place on the shelf and grows.
        const to = el.bigBook.getBoundingClientRect();
        if (!from || !from.width || !to.width || reduced() || S().cvi() || !el.bigBook.animate) return;
        const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
        el.bigBook.animate([
            { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + from.width / to.width + ',' + from.height / to.height + ')' },
            { transform: 'none' }
        ], { duration: 700, easing: 'cubic-bezier(.22,.8,.3,1)' });
    }

    function readBook() {
        if (leaving) return;
        const id = bookId;
        if (reduced() || S().cvi()) { NSS.Game.openStory(id); return; }
        leaving = true;
        NSS.Input.setEnabled(false);
        el.book.classList.add('leaving');
        setTimeout(function () {
            NSS.Input.setEnabled(true);
            if (screen === 'book' && leaving && bookId === id) NSS.Game.openStory(id);
            leaving = false;
        }, 650);
    }

    function bookScannables() {
        const list = [{ id: 'book:read', el: el.bookRead, speak: 'Read This Book', action: readBook }];
        const story = NSS.Library.get(bookId);
        if (story && peekPages(story).length) list.push({ id: 'book:peek', el: el.bookPeek, speak: peekLabel, action: function () {
            if (leaving) return;
            const count = peekPages(story).length;
            turnBook(bookView < count ? bookView + 1 : 0);
            setPeekLabel();
            NSS.Input.refresh(false);
            const p = bookView ? story.pages[peekPages(story)[bookView - 1]] : null;
            NSS.Input.announce(p ? (p.textParts ? p.textParts[0] : p.text).trim() || 'A picture from the story.' : story.title + '.');
        } });
        list.push({ id: 'book:back', el: el.bookBack, speak: 'Back to Books', action: function () {
            if (leaving) return;
            const id = bookId;
            show('library'); NSS.Input.refresh(true, 'library:' + id);
        } });
        return list;
    }

    function changeLibraryPage(direction) {
        libraryPage = Math.max(0, Math.min(libraryPages() - 1, libraryPage + direction));
        renderLibrary(); fit(); paintPictures();
        const first = storiesOnScreen()[0];
        NSS.Input.refresh(true, first ? 'library:' + first.id : 'library:sort');
    }

    // --- the story screen ---------------------------------------------------------------

    /** Put a page's words on screen. */
    let readingParts = null;
    function setWords(text, parts) {
        const book = NSS.Story.view()?.story;
        el.story.classList.toggle('wordless', !!book?.wordless);
        el.story.dataset.story = book?.id || '';
        el.words.textContent = text;
        readingParts = parts || null;
        reserveReadingHeight();
    }

    // Reserve the tallest passage on this page, so continuing the text does
    // not move or resize the picture. Recalculate for fonts, settings and resize.
    function reserveReadingHeight() {
        if (!el.words) return;
        el.words.style.minHeight = '';
        if (!readingParts || readingParts.length < 2 || el.words.offsetParent === null) return;
        const text = el.words.textContent;
        let height = 0;
        readingParts.forEach(part => {
            el.words.textContent = part;
            height = Math.max(height, el.words.getBoundingClientRect().height);
        });
        el.words.textContent = text;
        el.words.style.minHeight = Math.ceil(height) + 'px';
    }

    function setSpread(on) { el.story.classList.toggle('has-spread', on); }

    let creditRequest = null;

    function openCreditWarning(link) {
        const request = creditRequest = { url: link.href, restore: NSS.Input.state()?.id };
        const message = 'Opening ' + link.textContent + ' at ' + link.hostname +
            ' will stop switch scanning. You may need help to return to Switch Stories.';
        el.creditText.textContent = message;
        el.creditOpen.disabled = true;
        NSS.Story.pause();
        show('creditWarning');
        const speech = NSS.Voice.speak(message, { force: true, longForm: true });
        request.release = window.NarbeChoiceScanAdapter?.holdForSpeech(speech, message);
        function ready() {
            if (screen !== 'creditWarning' || creditRequest !== request) return;
            el.creditOpen.disabled = false;
            NSS.Input.refresh(false);
        }
        Promise.resolve(speech?.finished).then(ready, ready);
    }

    function creditChoices() {
        const choices = [{ id: 'credit:cancel', el: el.creditCancel,
            speak: () => el.creditOpen.disabled ? '' : 'Cancel', action: () => closeCreditWarning(false) }];
        if (!el.creditOpen.disabled) choices.push({ id: 'credit:open', el: el.creditOpen,
            speak: 'Open website', action: () => closeCreditWarning(true) });
        return choices;
    }

    function closeCreditWarning(open) {
        const request = creditRequest;
        if (!request || screen !== 'creditWarning' || (open && el.creditOpen.disabled)) return;
        creditRequest = null;
        request.release?.();
        NSS.Voice.cancel();
        NSS.Game.resume();
        if (request.restore) NSS.Input.refresh(true, request.restore);
        if (!open) return;
        function failed() { NSS.Voice.speak('The website could not open. You are back in Switch Stories.', { force: true }); }
        try {
            if (window.electronAPI?.openExternal) {
                Promise.resolve(window.electronAPI.openExternal(request.url)).catch(failed);
            } else {
                window.open(request.url, '_blank', 'noopener,noreferrer');
            }
        } catch (error) { failed(); }
    }

    function setCredits(credits) {
        el.credits.replaceChildren();
        el.credits.hidden = !credits;
        if (!credits) return;
        node('span', '', el.credits, credits.text + ' ');
        credits.links.forEach(function (link, i) {
            if (i) el.credits.appendChild(document.createTextNode(' · '));
            const a = node('a', '', el.credits, link.label);
            a.href = link.url; a.draggable = false; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.tabIndex = -1; a.dataset.scanIgnore = 'true';
        });
    }

    function setHint(text) {
        el.hint.textContent = text || (scanMode() ? 'Please wait' : '');
        el.hint.setAttribute('aria-label', el.hint.textContent || 'Story');
    }
    function setPageNo(text) {
        el.pageNo.textContent = text || '';
        el.textbox.classList.toggle('numbered', !!text);
    }
    function fadeWords(on) { el.textbox.classList.toggle('fade', !!on); }

    /** Read Again and Pick a Different Story, after The End. */
    function showEndChoices(on) {
        el.textbox.classList.toggle('choosing', !!on);
        el.story.classList.toggle('choosing', !!on);
    }

    /** Foreground action space above the caption. Backgrounds fill the viewport. */
    let lastPictureHeight = 0;
    function pictureHeight() {
        // While a menu covers the story, its words are hidden: keep the last height.
        if (el.textbox.offsetParent !== null) lastPictureHeight = Math.max(80, el.textbox.offsetTop - 18);
        return lastPictureHeight || Math.max(80, window.innerHeight * 0.7 - 10);
    }

    // Short landscape screens have room beside Pause, rather than underneath it.
    let lastPictureWidth = 0;
    let lastPictureControls = [];
    function pictureControls() {
        const controls = [el.pauseBtn, el.pauseTip].filter(control => control.offsetParent !== null);
        if (controls.length) lastPictureControls = controls.map(control => {
            const r = control.getBoundingClientRect();
            return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        });
        return lastPictureControls;
    }
    function pictureWidth() {
        if (window.innerHeight > 500 || window.innerWidth <= window.innerHeight) return window.innerWidth;
        const controls = pictureControls();
        if (controls.length) lastPictureWidth = Math.max(80,
            Math.min.apply(null, controls.map(control => control.left)) - 12);
        return Math.min(window.innerWidth, lastPictureWidth || window.innerWidth);
    }

    function storyScannables() {
        if (NSS.Story.isChoosing()) {
            return [
                { id: 'end:again', el: el.againBtn, speak: 'Read Again', action: function () { NSS.Game.readAgain(); } },
                { id: 'end:library', el: el.libraryBtn, speak: 'Pick a Different Story', action: function () { NSS.Game.toLibrary(); } },
                { id: 'story:pause', el: el.pauseBtn, speak: 'Pause', action: function () { NSS.Game.pause(); } }
            ];
        }
        if (!scanMode()) return [];
        return [
            { id: 'story:page', el: el.pageBtn, speak: function () { return S().is('storyPrompts', 'on') ? el.hint.textContent : ''; }, action: function () { NSS.Story.press(); } },
            { id: 'story:pause', el: el.pauseBtn, speak: 'Pause', action: function () { NSS.Game.pause(); } }
        ];
    }

    // --- pause ------------------------------------------------------------------------

    /** I Need Help, as in the other NARBE games: said on the speaker chosen in Hub Settings
     *  (Speaker Mode), otherwise in the hub voice, even with Text to Speech off. The story stays paused. */
    function callForHelp() {
        const message = 'I need help, please! I need help, please!';
        const fallback = function () { try { return window.NarbeVoiceManager.speak(message, { force: true }); } catch (e) { return null; } };
        if (window.NarbeCommunicationSpeech) window.NarbeCommunicationSpeech.help(fallback, message);
        else fallback();
    }

    const PAUSE_ITEMS = [
        { label: 'Continue', icon: 'play', action: function () { NSS.Game.resume(); } },
        { label: 'I Need Help', icon: 'hand', quiet: true, speak: 'I need help. Choose this to call a helper.', action: callForHelp },
        { label: 'Go to Page', icon: 'book', action: function () { show('pages'); } },
        { label: 'Start Over', icon: 'restart', action: function () { NSS.Game.startOver(); } },
        { label: 'Settings', icon: 'settings', action: function () { settingsFrom = 'pause'; show('settings'); } },
        { label: 'How to Play', icon: 'help', action: function () { show('help'); } },
        { label: 'Story Library', icon: 'books', action: function () { NSS.Game.toLibrary(); } },
        { label: 'Exit Game', icon: 'exit', hub: true, action: function () { NSS.Game.exit(); } }
    ].filter(function (m) { return !(m.hub && NSS.STANDALONE); });

    function pauseScannables() {
        const at = i => el.pauseList.querySelector('[data-pause="' + i + '"]');
        return PAUSE_ITEMS.map(function (m, i) {
            return { id: 'pause:' + i, el: at(i), speak: m.speak || m.label, quiet: m.quiet, action: m.action };
        });
    }

    function renderPageChoices() {
        const v = NSS.Story.view();
        const last = v ? v.story.pages.length - 1 : 0;
        pageGroup = Math.max(0, Math.min(pageGroup, Math.ceil(last / PAGES_PER_GROUP) - 1));
        const first = pageGroup * PAGES_PER_GROUP + 1;
        const end = Math.min(last, first + PAGES_PER_GROUP - 1);
        const offset = v && v.story.numberedCover ? 1 : 0; // The numbered cover is a separate choice.
        el.pageStatus.textContent = last ? 'Pages ' + (first + offset) + ' to ' + (end + offset) + ' of ' + (last + offset) : 'Cover';
        el.pageChoices.innerHTML = '';
        for (let i = first; i <= end; i++) {
            const currentPage = i === v.index;
            const b = button('nss-menu-item nss-page-choice', el.pageChoices);
            b.dataset.storyPage = String(i);
            b.setAttribute('aria-label', 'Page ' + (i + offset) + (i === last ? ', The End' : '') + (currentPage ? ', current page' : ''));
            if (currentPage) b.setAttribute('aria-current', 'page');
            node('span', 'nss-page-number', b, String(i + offset));
            node('span', 'nss-page-caption', b, currentPage ? 'Current' : i === last ? 'The End' : 'Page');
        }
        el.pagePrevious.disabled = pageGroup === 0;
        el.pageNext.disabled = end >= last;
    }

    function changePageGroup(step) {
        pageGroup += step;
        renderPageChoices();
        fit();
        NSS.Input.refresh(true);
        NSS.Input.announce(el.pageStatus.textContent + '. Choose a page.');
    }

    function pageScannables() {
        const list = Array.from(el.pageChoices.children).map(b => ({
            id: 'pages:' + b.dataset.storyPage, el: b, speak: b.getAttribute('aria-label'),
            action: function () { NSS.Story.goToPage(Number(b.dataset.storyPage)); }
        }));
        if (!el.pagePrevious.disabled) list.push({ id: 'pages:previous', el: el.pagePrevious, speak: 'Previous pages', action: () => changePageGroup(-1) });
        if (!el.pageNext.disabled) list.push({ id: 'pages:next', el: el.pageNext, speak: 'Next pages', action: () => changePageGroup(1) });
        list.push({ id: 'pages:cover', el: el.pageCover, speak: 'Cover', action: () => NSS.Story.goToPage(0) });
        list.push({ id: 'pages:back', el: el.pageBack, speak: 'Back to Pause', action: function () {
            show('pause');
            // Land back on Go to Page, wherever it sits in the pause list.
            NSS.Input.refresh(true, 'pause:' + PAUSE_ITEMS.findIndex(function (m) { return m.label === 'Go to Page'; }));
        } });
        return list;
    }

    // --- how to play ------------------------------------------------------------------

    /** Printed AND read aloud from these same lines, so the two never drift. */
    function helpLines() {
        const { select, parking } = window.NarbeSwitchInput.hints();
        const lines = ['*Choose a book:* ' + window.NarbeSwitchInput.menuHint()];
        const animations = S().is('switchAnimations', 'on');
        lines.push(scanMode()
            ? (animations
                ? '*Read:* Choose the button below the picture. It tells you when to keep reading, play an animation, or turn the page.'
                : '*Read:* Choose the button below the picture to keep reading or turn the page.')
            : '*Read:* Press and release your switch, or tap the screen. Follow the button below the picture.');
        if (parking && scanMode()) lines.push('*Parking:* Each page starts parked so the highlight stays still while you read.');
        lines.push('*Listen:* With *Read Aloud* on, the words continue automatically. Page turns wait for you.');
        if (S().is('quickPageTurn', 'on')) lines.push('*Quick Page Turn:* Press during speech to move ahead.' +
            (animations ? ' Animations still finish.' : ''));
        if (S().is('imageDescriptions', 'on')) lines.push('*Picture descriptions:* Press after each description to continue.');
        lines.push(scanMode()
            ? '*Pause:* Choose *Pause* to change settings or jump to another page.'
            : '*Pause:* Hold *' + select + '* or tap *Pause* to change settings or jump to another page.');
        lines.push('*Finish:* Choose *Read Again* or *Pick a Different Story*.');
        return lines;
    }

    function renderHelp() {
        el.helpBody.innerHTML = helpLines().map(function (line) {
            return '<p>' + line.replace(/\*([^*]+)\*/g, '<b>$1</b>') + '</p>';
        }).join('');
    }

    /** Read the directions, holding the scanner still; any press stops it. */
    function readAloud() {
        const text = helpLines().map(l => l.replace(/\*/g, '')).join(' ');
        const ticket = NSS.Voice.speak(text);
        if (!ticket) return;
        let released = false;
        const release = function () {
            if (released) return;
            released = true;
            clearTimeout(timer);
            document.removeEventListener('keyup', onPress, true);
            document.removeEventListener('pointerdown', onPress, true);
            NSS.Input.setEnabled(true);
        };
        const onPress = function (e) {
            e.preventDefault(); e.stopImmediatePropagation();
            NSS.Voice.cancel(); release();
        };
        NSS.Input.setEnabled(false);
        const timer = setTimeout(release, Math.ceil(text.length / 13 * 1000) + 800);
        Promise.resolve(ticket.finished).then(function (r) { if (r && r.reason !== 'timeout') release(); });
        document.addEventListener('keyup', onPress, true);
        document.addEventListener('pointerdown', onPress, true);
    }

    function helpScannables() {
        return [
            { id: 'help:read', el: el.helpTitle, speak: 'How to Play', action: readAloud },
            {
                id: 'help:back', el: el.helpBack, speak: 'Back',
                action: function () { NSS.Voice.cancel(); show(NSS.Story.active() ? 'pause' : 'home'); }
            }
        ];
    }

    // --- settings ---------------------------------------------------------------------

    function vm() { return window.NarbeVoiceManager; }
    function sm() { return window.NarbeScanManager; }
    function ttsOn() { try { return !!vm().getSettings().ttsEnabled; } catch (e) { return false; } }
    function voiceName() { try { return vm().getVoiceDisplayName(vm().getCurrentVoice()); } catch (e) { return 'Default'; } }
    function autoOn() { try { return !!sm().getSettings().autoScan; } catch (e) { return false; } }
    function speedLabel() { try { return (sm().getScanInterval() / 1000) + ' s'; } catch (e) { return '2 s'; } }

    const PAGES = {
        top: { title: 'Settings' },
        reading: { title: 'Reading', icon: 'book' },
        look: { title: 'How It Looks', icon: 'eye' },
        switches: { title: 'Switches', icon: 'switch' },
        sound: { title: 'Sound & Voice', icon: 'speaker' }
    };
    const PAGE_ORDER = ['reading', 'look', 'switches', 'sound'];

    function quickPageTurnNote() {
        if (!S().is('readAloud', 'on')) return 'Read Aloud is off. Press to move on at your own pace.';
        const note = S().option('quickPageTurn').note;
        return S().is('quickPageTurn', 'on') && S().is('switchAnimations', 'on')
            ? note + ' Animations still play before the page turns.' : note;
    }

    /**
     * One of this game's own settings. Enter moves it on to the next choice;
     * the choice's note (or `extra`) is said after.
     */
    function gameSetting(key, label, extra) {
        return {
            id: key, label: label,
            value: () => S().label(key),
            action: () => { S().next(key); settingChanged(key); },
            after: () => {
                const o = S().option(key);
                const more = extra ? extra() : o.note;
                return label + ', ' + o.label.toLowerCase() + '.' + (more ? ' ' + more : '');
            }
        };
    }

    /** What else needs to happen when one of this game's settings changes. */
    function settingChanged(key) {
        if (/^(look|textSize|outline|characterSize)$/.test(key)) { applyLook(); NSS.Scene.refresh(); }
        if (NSS.Story.settingChanged) NSS.Story.settingChanged(key);
        if (key === 'switchAnimations') NSS.Scene.refresh();
    }

    function backItem() {
        return {
            id: 'back', label: '← Back', icon: 'back', nav: true,
            action: () => {
                if (page === 'top') show(settingsFrom === 'pause' ? 'pause' : 'home');
                else openPage('top', 'set:' + page);
            }
        };
    }

    /**
     * Each page's rows. Hub order within the pages: the game's own options
     * first, then switches, then Text to Speech, Voice and sound.
     */
    function pageItems() {
        const s = S();
        if (page === 'top') {
            return PAGE_ORDER.map(function (p) {
                return { id: p, label: PAGES[p].title, icon: PAGES[p].icon, nav: true, action: () => openPage(p) };
            }).concat([
                ...(settingsFrom === 'library' && !NSS.STANDALONE ? [{
                    id: 'exit', label: 'Exit Game', icon: 'exit', nav: true,
                    action: () => NSS.Game.exit()
                }] : []),
                backItem()
            ]);
        }
        if (page === 'reading') {
            return [
                gameSetting('readAloud', 'Read Aloud'),
                gameSetting('imageDescriptions', 'Image Descriptions'),
                gameSetting('storyPrompts', 'Speak Story Prompts'),
                gameSetting('rate', 'Reading Speed', () => 'This is how fast the computer voice reads.'),
                { ...gameSetting('switchAnimations', 'Switch Animations'),
                    note: s.option('switchAnimations').note },
                { ...gameSetting('quickPageTurn', 'Quick Page Turn', quickPageTurnNote),
                    note: quickPageTurnNote() },
                backItem()
            ];
        }
        if (page === 'look') {
            return [
                gameSetting('look', 'Look'),
                gameSetting('textSize', 'Text Size', () => ''),
                // These choices belong to the simplified accessibility look.
                ...(S().cvi() ? [gameSetting('outline', 'Outline'), gameSetting('characterSize', 'Character Size')] : []),
                backItem()
            ];
        }
        if (page === 'switches') {
            return [
                {
                    id: 'pause', label: 'Pause', value: () => scanMode() ? 'Scan to Pause' : 'Hold ' + window.NarbeSwitchInput.label('select'),
                    action: () => {
                        if (!window.NarbeSwitchInput?.tapEnabled?.()) s.set('pauseMode', scanMode() ? 'hold' : 'scan');
                    },
                    after: () => window.NarbeSwitchInput?.tapEnabled?.()
                        ? 'Tap controls keep Pause in the scan. Your hold setting stays saved for regular play.'
                        : scanMode()
                        ? 'Pause, scan to pause. In the story, the highlight moves between the directions at the bottom and Pause.'
                        : 'In the story, every press counts. Hold ' + window.NarbeSwitchInput.label('select') + ' to pause.'
                },
                {
                    id: 'auto', label: 'Auto Scan', value: () => autoOn() ? 'On — One Switch' : 'Off — Two Switches',
                    action: () => { try { sm().toggleAutoScan(); } catch (e) { /* none */ } },
                    after: () => window.NarbeSwitchInput.autoHint()
                },
                {
                    id: 'speed', label: 'Scan Speed', value: speedLabel,
                    action: () => { try { sm().cycleScanSpeed(); } catch (e) { /* none */ } },
                    after: () => 'Scan speed, ' + speedLabel() + '.'
                },
                {
                    id: 'hlstyle', label: 'Highlight Style', value: () => s.get('highlightStyle') === 'full' ? 'Block' : 'Bold Band',
                    action: () => s.set('highlightStyle', s.get('highlightStyle') === 'full' ? 'outline' : 'full'),
                    after: () => s.get('highlightStyle') === 'full'
                        ? 'Highlight style, block. The whole button fills with colour.'
                        : 'Highlight style, bold band. A thick band goes around the button.'
                },
                {
                    id: 'hlcolor', label: 'Highlight Color', value: () => s.highlightColorName(),
                    swatch: () => s.highlightColor(),
                    action: () => s.cycle('highlightColorIndex', s.HIGHLIGHT_COLORS.length),
                    after: () => 'Highlight color, ' + s.highlightColorName() + '.'
                },
                backItem()
            ];
        }
        return [
            {
                id: 'tts', label: 'Speak Menus', value: () => onOff(ttsOn()),
                action: () => { try { vm().toggleTTS(); } catch (e) { /* none */ } },
                after: () => ttsOn() ? 'Speak menus on. Menus and choices are read aloud.' : ''
            },
            {
                id: 'voice', label: 'Voice', value: voiceName,
                action: () => { try { vm().cycleVoice(); } catch (e) { /* none */ } },
                after: () => 'Voice, ' + voiceName() + '. This is the voice you will hear.'
            },
            {
                id: 'sound', label: 'Sound Effects', value: () => onOff(s.get('sound')),
                action: () => { s.toggle('sound'); NSS.Sound.sample(); },
                after: () => s.get('sound') ? 'Sound effects on.' : 'Sound effects off.'
            },
            {
                id: 'volume', label: 'Volume', value: () => s.volumeName(),
                action: () => { s.cycle('volumeIndex', s.VOLUMES.length); NSS.Sound.sample(); },
                after: () => 'Volume, ' + s.volumeName() + '.'
            },
            backItem()
        ];
    }

    let settingsCache = [];

    /** Show a settings page. Coming back to the top lands on the page's own row. */
    function openPage(next, restoreId) {
        page = next;
        el.root.dataset.page = page;
        renderSettings();
        NSS.Input.refresh(true, restoreId);
        if (!restoreId) NSS.Input.announce(PAGES[page].title + '.');
    }

    /** The preview is a small copy of the whole screen, the same shape as it. */
    function sizePreview() {
        if (page !== 'look') return;
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        let w, h;
        if (aspect >= 1) {
            w = Math.min(380, window.innerWidth * 0.34);
            h = w / aspect;
        } else {
            h = Math.min(300, window.innerHeight * 0.28);
            w = h * aspect;
        }
        el.preview.style.width = Math.round(w) + 'px';
        el.preview.style.height = Math.round(h) + 'px';
    }

    function renderSettings() {
        settingsCache = pageItems();
        el.settingsTitle.textContent = PAGES[page].title;
        el.settingsCard.classList.toggle('nss-card-top', page === 'top');
        el.settingsCard.classList.toggle('with-preview', page === 'look');
        el.settingsList.innerHTML = '';
        settingsCache.forEach(function (item) {
            let b;
            if (page === 'top' && item.icon) {
                b = menuItem(el.settingsList, item.id === 'back' ? 'Back' : item.label, item.icon);
            } else {
                b = button('nss-row' + (item.nav ? ' nss-row-nav' : ''), el.settingsList);
                const copy = item.note ? node('span', 'nss-row-copy', b) : b;
                node('span', 'nss-row-label', copy, item.label);
                if (item.note) {
                    const note = node('span', 'nss-row-note', copy, item.note);
                    note.id = 'setting-note-' + item.id;
                    b.setAttribute('aria-label', item.label + (item.value ? ', ' + item.value() : ''));
                    b.setAttribute('aria-describedby', note.id);
                }
                if (item.value) {
                    const v = node('span', 'nss-row-value', b);
                    const sw = item.swatch && item.swatch();
                    if (sw) node('span', 'nss-swatch', v).style.background = sw;
                    node('span', '', v, item.value());
                }
            }
            b.dataset.setting = item.id;
        });
        sizePreview();
        fit();
        paintPictures();
    }

    function settingsScannables() {
        return settingsCache.map(function (item) {
            return {
                id: 'set:' + item.id,
                el: el.settingsList.querySelector('[data-setting="' + item.id + '"]'),
                speak: function () {
                    if (!item.value) return item.id === 'back' ? 'Back' : item.label;
                    return item.label + ', ' + item.value();
                },
                action: function () {
                    const before = page;
                    item.action();
                    if (item.nav || screen !== 'settings' || page !== before) return;
                    // Redraw and stay on the same row, then say what it means now.
                    renderSettings();
                    NSS.Input.refresh(false);
                    const line = item.after && item.after();
                    if (line) NSS.Input.announce(line);
                }
            };
        });
    }

    // --- scanning ---------------------------------------------------------------------

    function scannables() {
        switch (screen) {
            case 'home': return homeScannables();
            case 'book': return bookScannables();
            case 'library': return libraryScannables();
            case 'filters': return filterScannables();
            case 'lengths': return lengthScannables();
            case 'creditWarning': return creditChoices();
            case 'story': return storyScannables();
            case 'settings': return settingsScannables();
            case 'pause': return pauseScannables();
            case 'pages': return pageScannables();
            case 'help': return helpScannables();
            default: return [];
        }
    }

    let scanHost = null;
    /** Where the shared "Parked" badge lives, outside the choices. */
    function scanContext() {
        if (!scanHost) scanHost = node('div', 'nss-scan-status');
        const parent = screen === 'story' ? el.story : el[screen] && el[screen].querySelector('.nss-card, .nss-panel');
        if (parent && scanHost.parentElement !== parent) parent.prepend(scanHost);
        let key = screen;
        if (screen === 'story') key = NSS.Story.isChoosing() ? 'story:end' : 'story:' + S().get('pauseMode');
        else if (screen === 'settings') key = 'settings:' + page;
        else if (screen === 'library') key = 'library:' + librarySort + ':' + (libraryLength ? 'pages:' + libraryLength : 'tag:' + libraryTag) + ':' + libraryPage;
        else if (screen === 'book') key = 'book:' + bookId;
        else if (screen === 'filters') key = 'filters:' + filterPage;
        else if (screen === 'pages') key = 'pages:' + pageGroup;
        return { key: key, host: scanHost };
    }

    return {
        build: build,
        show: show,
        view: function () { return { screen: screen, book: bookId, peek: bookView }; },
        current: current,
        page: function () { return page; },
        scannables: scannables,
        scanContext: scanContext,
        holdRing: holdRing,
        paintPictures: paintPictures,
        stageEl: function () { return el.stage; },
        setWords: setWords,
        setSpread: setSpread,
        setCredits: setCredits,
        setHint: setHint,
        setPageNo: setPageNo,
        fadeWords: fadeWords,
        showEndChoices: showEndChoices,
        pictureHeight: pictureHeight,
        pictureWidth: pictureWidth,
        pictureControls: pictureControls
    };
})();
