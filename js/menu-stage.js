/**
 * Switch Stories - the pop-up book on the main menu.
 *
 * A page turns, one story's character stands up out of the book, holds still,
 * then folds away for the next. The characters are the books' own cut-outs.
 * Add a new book here to give it a turn: art is the picture, page is what the
 * open pages show under it, size is its height (1 fills the stage).
 *
 * Simple High Contrast shows one character at a time on black, and reduced
 * motion fades them. Nothing runs while another screen is open.
 */
window.NSS = window.NSS || {};

NSS.MenuStage = (function () {
    'use strict';

    const HOLD = 5500, TURN = 1000, POP = 750;
    const wash = (sky, ground) => 'linear-gradient(' + sky + ' 0 54%, ' + ground + ' 54%)';
    const scene = path => 'url("stories/' + path + '")';
    const night = 'radial-gradient(circle at 18% 30%, #fff 0 .5%, transparent .8%), radial-gradient(circle at 70% 22%, #ffe98a 0 .7%, transparent 1%), radial-gradient(circle at 42% 62%, #fff 0 .4%, transparent .7%), radial-gradient(circle at 86% 66%, #fff 0 .5%, transparent .8%), linear-gradient(#17256b, #31479f)';
    const CAST = [
        { story: 'rocky-says-hello', art: 'stories/rocky-says-hello/sprites/rocky-wave.webp', cvi: 'stories/rocky-says-hello/sprites/rocky-wave-cvi.webp', page: wash('#9fd8ff', '#8fd08a'), size: 0.94 },
        { story: 'lily-loves-books', art: 'stories/lily-loves-books/sprites/lily-waving.webp', cvi: 'stories/lily-loves-books/sprites/lily-waving-cvi.webp', page: scene('lily-loves-books/backgrounds/bedroom.webp'), size: 1 },
        { story: 'lost-toy', art: 'images/menu/dog-and-giraffe.webp', page: scene('lost-toy/backgrounds/waterfront.webp'), size: 0.9 },
        { story: 'the-bright-night', art: 'stories/the-bright-night/sprites/cover-girl.webp', page: night, size: 0.9 },
        { story: 'little-fox', art: 'stories/little-fox/sprites/fox-show-high.webp', page: scene('little-fox/backgrounds/florida-beach.webp'), size: 0.96 },
        { story: 'real-heroes', art: 'stories/real-heroes/simple/cover-cvi.webp', page: 'repeating-conic-gradient(from 4deg at 50% 60%, #ffd83b 0 10deg, #ffc21a 10deg 20deg)', size: 0.98 },
        { story: 'whose-button-is-this', art: 'images/menu/tinny-tim.webp', page: wash('#8fd45c', '#5cb53a'), size: 1 },
        { story: 'polaris-the-north-star', art: 'stories/polaris-the-north-star/simple/cover-cvi.webp', page: night, size: 0.94 },
        { story: 'cat-and-dog-tea', art: 'stories/cat-and-dog-tea/sprites/cover-group.webp', page: scene('cat-and-dog-tea/backgrounds/tea-stall.webp'), size: 0.86 },
        { story: 'i-love-to-read', art: 'stories/i-love-to-read/art/01-simple.webp', page: wash('#e2559a', '#c93a80'), size: 0.94 },
        { story: 'froggy-family-goes-to-cape-cod', art: 'stories/froggy-family-goes-to-cape-cod/sprites/cover-car.webp', page: scene('froggy-family-goes-to-cape-cod/backgrounds/beach.webp'), size: 1 },
        { story: 'little-ants-big-plan', art: 'stories/little-ants-big-plan/simple/cover-cvi.webp', page: wash('#8cc6f7', '#a9e29a'), size: 0.92 },
        { story: 'come-stay-with-me', art: 'images/menu/toby-and-bella.webp', page: wash('#f8e3bd', '#e39a35'), size: 0.92 },
        { story: 'abcd', art: 'stories/abcd/sprites/cat-0.webp', page: wash('#ecc6e2', '#cf9cc4'), size: 0.8 }
    ];

    const el = {};
    let at = 0, run = 0, first = true;

    function node(cls, parent, tag) {
        const n = document.createElement(tag || 'div');
        n.className = cls;
        parent.appendChild(n);
        return n;
    }
    function calm() {
        try { return NSS.Settings.cvi() || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return NSS.Settings.cvi(); }
    }
    const wait = ms => new Promise(done => setTimeout(done, ms));

    function build(parent) {
        el.stage = node('ms-stage', parent);
        el.stage.setAttribute('aria-hidden', 'true');
        const table = node('ms-table', el.stage);
        el.book = node('ms-book', table);
        node('ms-cover', el.book);
        el.left = node('ms-page ms-left', el.book);
        el.right = node('ms-page ms-right', el.book);
        el.leaf = node('ms-leaf', el.book);
        el.front = node('ms-page ms-right ms-face', el.leaf);
        el.back = node('ms-page ms-left ms-face ms-back', el.leaf);
        el.shadow = node('ms-shadow', el.stage);
        el.actor = node('ms-actor', el.stage);
        el.img = node('ms-art', el.actor, 'img');
        el.img.alt = '';
        el.caption = node('ms-caption', el.stage);
        return el.stage;
    }

    function load(src) {
        return new Promise(done => {
            const probe = new Image();
            probe.onload = () => done(true);
            probe.onerror = () => done(false);
            probe.src = src;
        });
    }

    function paint(page, member) { page.style.backgroundImage = member.page; }

    /** The right-hand page lifts and lands on the left, showing the next story's scene. */
    async function turn(member, live) {
        if (first || calm()) { paint(el.left, member); paint(el.right, member); first = false; return; }
        el.front.style.backgroundImage = el.right.style.backgroundImage;
        paint(el.back, member);
        el.leaf.classList.add('on');
        void el.leaf.offsetWidth;            // start from flat
        paint(el.right, member);
        el.leaf.classList.add('over');
        await wait(TURN);
        if (!live()) return;                 // a newer run owns the book now
        paint(el.left, member);
        el.leaf.classList.remove('on', 'over');
    }

    async function play(id) {
        const live = () => id === run;
        let failed = 0;
        while (live() && failed < CAST.length) {
            const member = CAST[at % CAST.length];
            const story = NSS.Library.get(member.story);
            const src = NSS.Settings.cvi() && member.cvi || member.art;
            if (!story || !await load(src)) { at++; failed++; continue; }
            if (!live()) return;
            failed = 0;
            await turn(member, live);
            if (!live()) return;
            el.img.src = src;
            el.actor.style.setProperty('--size', member.size);
            el.caption.textContent = story.title;
            void el.actor.offsetWidth;
            el.stage.classList.add('up');
            await wait(POP + HOLD);
            if (!live()) return;
            el.stage.classList.remove('up');
            await wait(POP);
            if (!live()) return;
            at++;
        }
    }

    function start() { stop(); play(run); }
    function stop() {
        run++;
        if (!el.stage) return;
        el.stage.classList.remove('up');
        el.leaf.classList.remove('on', 'over');
    }

    document.addEventListener('visibilitychange', () => {
        if (!el.stage || NSS.UI.current() !== 'home') return;
        if (document.hidden) stop(); else start();
    });

    return { build: build, start: start, stop: stop, cast: CAST };
})();
