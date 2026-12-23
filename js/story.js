/**
 * NARBE Switch Stories - the page flow (from the Story Time prototype).
 *
 * The cover opens and is read straight away. Then each page:
 *   the words are read aloud. If Switch Animations is on and the page
 *   has an action, the character glows with a soft chime:
 *   it is the player's turn, and their press makes the action happen; then
 *   a press turns the page. Every book continues spoken text passages on
 *   the same picture. Physical pages always wait for the player's press.
 *   Optional image descriptions come before the first passage and after the
 *   action. Each description passage waits for a fresh press. They use the
 *   same Read Aloud preference and cancellation as the story narration.
 *
 * A press while the words are read gets a soft tick, and the words are
 * read to the end unless Quick Page Turn is on. That option interrupts
 * the current passage and starts the next one. A press during the action is
 * remembered unless the story requires a fresh press after the action.
 *
 * After The End, the story goes back to its cover with two choices: Read
 * Again, and Pick a Different Story.
 *
 * state is one of:
 *   'idle'     before the cover is read (only for a moment)
 *   'reading'  the words are being read
 *   'describing' an image/action description is being read
 *   'descriptionReady' waiting to continue the description, story, or next page
 *   'waiting'  waiting for the press that makes the action happen
 *   'acting'   the action is happening
 *   'actionOutro' a closing action sound finishes before its description
 *   'done'     the action is finished; a press turns the page
 *   'turning'  fading to the next page
 *   'end'      back on the cover after The End: Read Again or Pick a Different Story
 */

window.NSS = window.NSS || {};

NSS.Story = (function () {
    'use strict';

    const C = NSS.CONFIG;
    const TURN_HALF = 0.25;     // seconds to fade out, then the same to fade in
    const AFTER_SOUND_DELAY = 250;  // ms after the action ends before a page's afterSound

    let story = null;
    let index = 0;
    let partIndex = 0;
    let descriptionKind = '', descriptionParts = [], descriptionIndex = 0;
    let state = 'idle';
    let actionT = 0, turnT = 0;
    let outroT = 0, outroSeconds = 0;
    let acted = false, turnQueued = false, swapped = false, ending = false;
    let afterSoundTimer = null;
    let promptTimer = null;
    const counts = { presses: 0, actions: 0, turns: 0, ticks: 0, afterSounds: 0 };

    function S() { return NSS.Settings; }
    function page() { return story.pages[index]; }
    function isLast() { return index === story.pages.length - 1; }
    function parts() { return page().textParts || [page().text]; }
    function readingText() { return parts()[partIndex]; }
    function hasMoreText() { return partIndex < parts().length - 1; }
    function seconds() { return C.actions[page().action].seconds; }
    function descriptionsOn() { return S().is('imageDescriptions', 'on'); }
    function animationsOn() { return !S().is('switchAnimations', 'off'); }
    function hasAction() { return page().action !== 'none' && animationsOn(); }
    // A few pages need the final pose to show the subject. The chart provides
    // a matching still description even when spoken descriptions are disabled.
    function stillImage() {
        return NSS.Descriptions?.get(story.id, index, S().cvi(), 'still') || '';
    }
    function descriptionText(kind) {
        if (!animationsOn()) {
            if (kind === 'after') return '';
            const still = stillImage();
            if (still) return still;
        }
        return NSS.Descriptions.get(story.id, index, S().cvi(), kind);
    }
    function captionParts() {
        return descriptionsOn() ? parts().concat(NSS.Descriptions.parts(descriptionText('before')), NSS.Descriptions.parts(descriptionText('after'))) : parts();
    }
    function isDescription() { return state === 'describing' || state === 'descriptionReady'; }

    function clearPageSounds() {
        clearPrompt();
        clearTimeout(afterSoundTimer);
        afterSoundTimer = null;
        const currentPage = story && page();
        if (currentPage) {
            NSS.Sound.stopFile(currentPage.actionSound);
            NSS.Sound.stopFile(currentPage.afterSound);
        }
    }

    // --- what is on screen ------------------------------------------------------------

    function hint() {
        if (S().is('quickPageTurn', 'on') && state !== 'turning' && state !== 'end' && state !== 'acting') {
            if (isDescription()) return descriptionHint();
            if (!acted && hasMoreText()) return 'Press to keep reading';
            if (!acted && hasAction()) return 'Press to see what happens';
            return isLast() ? 'Press to finish' : 'Press to turn the page';
        }
        if (state === 'idle') return 'Press to start';
        if (state === 'waiting') return 'Press to see what happens';
        if (state === 'descriptionReady') return descriptionHint();
        if (state === 'done') return hasMoreText() ? 'Press to keep reading' : isLast() ? 'Press to finish' : 'Press to turn the page';
        return '';
    }

    function descriptionHint() {
        if (descriptionIndex < descriptionParts.length - 1) return 'Press to continue description';
        if (descriptionKind === 'before') {
            if (story.wordless) return hasAction() ? 'Press to see what happens' :
                (isLast() ? 'Press to finish' : 'Press to turn the page');
            return 'Press to read the story';
        }
        return isLast() ? 'Press to finish' : 'Press to turn the page';
    }

    function setState(s) {
        clearPrompt();
        state = s;
        NSS.UI.setHint(hint());
    }

    function clearPrompt() {
        clearTimeout(promptTimer);
        promptTimer = null;
    }

    // Directions are story speech, even when menu speech is off or the player
    // uses Hold Enter. Keep the page ready so a press can interrupt the prompt.
    function speakPrompt(delay = 0) {
        clearPrompt();
        if (!story || !S().is('readAloud', 'on') || !S().is('storyPrompts', 'on') ||
            !['waiting', 'done', 'descriptionReady'].includes(state) || NSS.UI.current() !== 'story') return;
        const currentPage = page(), currentState = state, text = hint();
        if (!text) return;
        const speak = function () {
            promptTimer = null;
            if (!story || page() !== currentPage || state !== currentState || NSS.UI.current() !== 'story' ||
                !S().is('readAloud', 'on') || !S().is('storyPrompts', 'on')) return;
            NSS.Reader.read({ text: text + '.' }, function () {});
        };
        if (delay > 0) promptTimer = setTimeout(speak, delay);
        else speak();
    }

    /** Put this page's words up, and get its sounds ready (and the next page's). */
    function showPage() {
        acted = false;
        partIndex = 0;
        descriptionKind = ''; descriptionParts = []; descriptionIndex = 0;
        NSS.Scene.newPage();
        NSS.UI.setWords(readingText(), captionParts());
        syncSpread();
        NSS.UI.setCredits(index === 0 ? story.credits : null);
        showPageNumber();
        prepareSounds();
    }

    function prepareSounds() {
        if (!animationsOn()) return;
        [page(), story.pages[index + 1]].forEach(function (p) {
            if (!p) return;
            if (p.actionSound) NSS.Sound.check(p.actionSound);
            if (p.afterSound) NSS.Sound.check(p.afterSound);
        });
    }

    function pageLabel() {
        if (!index) return 'Cover';
        return story.numberedCover ? (index + 1) + ' of ' + story.pages.length : index + ' of ' + (story.pages.length - 1);
    }

    function showPageNumber() {
        const part = parts().length > 1 ? ' · Part ' + (partIndex + 1) + ' of ' + parts().length : '';
        NSS.UI.setPageNo(index === 0 ? '' : pageLabel() + part);
    }

    function continueReading() {
        NSS.Reader.stop();
        partIndex++;
        readCurrent();
    }

    function readCurrent() {
        NSS.UI.setWords(readingText(), captionParts());
        showPageNumber();
        setState('reading');
        // An empty picture page is ready immediately. Never send an empty utterance.
        if (story.wordless && !readingText()) { afterReading(); return; }
        // Silent readers of a continuous book choose their own pace immediately.
        if (story.autoReadParts && !S().is('readAloud', 'on')) { afterReading(); return; }
        const spoken = story.wordless && index === 0 ? story.title + '. ' + readingText() : readingText();
        NSS.Reader.read({ text: spoken, ...(page().speechSequence ? { speechSequence: page().speechSequence } : {}) }, afterReading);
    }

    function readDescription() {
        NSS.UI.setWords(descriptionParts[descriptionIndex], captionParts());
        NSS.UI.setPageNo(pageLabel() +
            (descriptionKind === 'before' ? ' · Image description' : ' · What happened'));
        setState('describing');
        // The optional direction uses the same preference as the scanned story
        // button. The description itself still follows Read Aloud independently.
        const prompt = S().is('quickPageTurn', 'on') ? hint() : descriptionHint();
        const introduce = story.wordless && !index && descriptionKind === 'before' && !descriptionIndex;
        const spoken = (introduce ? story.title + '. ' : '') + descriptionParts[descriptionIndex] +
            (S().is('readAloud', 'on') && S().is('storyPrompts', 'on') ? ' ' + prompt + '.' : '');
        NSS.Reader.read({ text: spoken }, function () {
            if (state === 'describing') setState('descriptionReady');
        });
    }

    function describe(kind) {
        descriptionKind = kind;
        descriptionIndex = 0;
        descriptionParts = NSS.Descriptions.parts(descriptionText(kind));
        if (!descriptionParts.length) {
            if (kind === 'before') readCurrent(); else setState('done');
            return;
        }
        clearPageSounds();
        turnQueued = false;
        readDescription();
    }

    function continueDescription() {
        if (descriptionIndex < descriptionParts.length - 1) { descriptionIndex++; readDescription(); }
        else if (descriptionKind === 'before' && story.wordless) {
            if (hasAction()) startAction(); else turnPage();
        }
        else if (descriptionKind === 'before') readCurrent();
        else turnPage();
    }

    // --- the flow ---------------------------------------------------------------------

    function beginPage() {
        acted = false;
        turnQueued = false;
        NSS.Scene.newPage();
        if (descriptionsOn()) describe('before'); else readCurrent();
        // Auto park: the page starts parked, so the scan does not move while it is read.
        NSS.Input.parkForPage();
    }

    function afterReading() {
        if (state !== 'reading') return;
        if (hasMoreText()) {
            if (story.autoReadParts && S().is('readAloud', 'on')) { continueReading(); return; }
            setState('done');
        }
        else if (hasAction()) { setState('waiting'); NSS.Sound.play('ready'); }
        else setState('done');
        speakPrompt(state === 'waiting' ? AFTER_SOUND_DELAY : 0);
    }

    function startAction() {
        NSS.Reader.stop();
        setState('acting');
        actionT = 0;
        counts.actions++;
        const a = page().action;
        if (a !== 'splash') NSS.Sound.action(page());   // splash makes its sound when Rocky lands
        if (a === 'celebrate') NSS.Scene.celebrate();
    }

    function finishAction() {
        acted = true;
        if (descriptionsOn()) {
            // Keep an action's closing sound (such as Rocky's bark), then
            // explain it without the effect talking over the narration.
            outroSeconds = page().afterSound ? (NSS.Sound.after(page()) || 0) : 0;
            if (outroSeconds > 0) { counts.afterSounds++; outroT = 0; setState('actionOutro'); }
            else describe('after');
            return;
        }
        if (page().afterSound) {
            const p = page();
            clearTimeout(afterSoundTimer);
            afterSoundTimer = setTimeout(function () {
                afterSoundTimer = null;
                if (story && page() === p) {
                    const duration = NSS.Sound.after(p) || 0;
                    counts.afterSounds++;
                    speakPrompt(duration * 1000);
                }
            }, AFTER_SOUND_DELAY);
        }
        setState('done');
        if (turnQueued) {
            turnQueued = false;
            if (!S().is('quickPageTurn', 'on')) turnPage();
        }
        if (state === 'done' && !page().afterSound) speakPrompt();
    }

    function turnPage() {
        NSS.Reader.stop();
        clearPageSounds();
        ending = isLast();
        turnT = 0;
        swapped = false;
        counts.turns++;
        setState('turning');
        NSS.UI.fadeWords(true);
        NSS.Sound.play('flip');
    }

    function tick(dt) {
        if (!story) return;
        if (state === 'acting') {
            actionT += dt;
            if (actionT >= seconds()) finishAction();
        } else if (state === 'actionOutro') {
            outroT += dt;
            if (outroT >= outroSeconds) describe('after');
        } else if (state === 'turning') {
            turnT += dt;
            if (turnT >= TURN_HALF && !swapped) {
                swapped = true;
                index = ending ? 0 : index + 1;
                showPage();
                if (ending) NSS.UI.showEndChoices(true);
                NSS.UI.fadeWords(false);
            }
            if (turnT >= TURN_HALF * 2) {
                if (ending) {
                    ending = false;
                    setState('end');
                    NSS.Input.refresh(true);
                    NSS.Input.announce('The End. Read again, pick a different story, or pause.');
                } else {
                    beginPage();
                }
            }
        }
    }

    /** What a press does, depending on the moment. */
    function press() {
        if (!story) return;
        // Switch bounce is filtered by the shared input guard. A second local
        // cooldown would discard valid taps at the user's saved sensitivity.
        counts.presses++;
        // Helper browsing interrupts only the current passage. Start speaking
        // each next passage, then play the full action before a fresh turn press.
        if (S().is('quickPageTurn', 'on') && state !== 'turning' && state !== 'end') {
            turnQueued = false;
            if (state === 'acting') { tickSound(); return; }
            if (state === 'idle') beginPage();
            else if (isDescription()) {
                NSS.Reader.stop();
                continueDescription();
            } else if (state === 'actionOutro') {
                clearPageSounds();
                describe('after');
            } else if (!acted && hasMoreText()) continueReading();
            else if (!acted && hasAction()) {
                startAction();
            } else turnPage();
            return;
        }
        switch (state) {
            case 'idle': beginPage(); break;
            case 'reading': tickSound(); break;                         // the words are always read to the end
            case 'describing': tickSound(); break;
            case 'actionOutro': tickSound(); break;
            case 'descriptionReady':
                continueDescription();
                break;
            case 'waiting': startAction(); break;
            case 'acting':
                if (!story.requireFreshTurn && !descriptionsOn()) turnQueued = true;
                tickSound(); break;
            case 'done': if (hasMoreText()) continueReading(); else turnPage(); break;
            case 'turning': tickSound(); break;
            case 'end': break;                                          // the choices are scanned
        }
    }

    function tickSound() { counts.ticks++; NSS.Sound.play('tick'); }

    // --- opening, pausing, starting again ----------------------------------------------

    /** Jumping always starts at the first passage, without a queued action or turn. */
    function resetPage(nextIndex) {
        NSS.Reader.stop();
        clearPageSounds();
        index = nextIndex;
        turnQueued = false;
        ending = false;
        swapped = false;
        actionT = turnT = outroT = outroSeconds = 0;
        NSS.UI.fadeWords(false);
        NSS.UI.showEndChoices(false);
        showPage();
        setState('idle');
    }

    /** Opening a story reads its cover straight away (choosing it was the press). */
    function open(s) {
        NSS.Reader.stop();
        clearPageSounds();
        story = s;
        resetPage(0);
        NSS.UI.show('story');
        beginPage();
    }

    function close() {
        NSS.Reader.stop();
        clearPageSounds();
        story = null;
        state = 'idle';
        NSS.UI.showEndChoices(false);
    }

    /** Going to Pause stops the voice; the picture holds still. */
    function pause() {
        NSS.Reader.stop();
        clearPageSounds();
    }

    /** Back from Pause: a page that was being read is read again from the start. */
    function resume() {
        if (!story) return;
        NSS.UI.setHint(hint());
        if (state === 'reading') readCurrent();
        else if (state === 'describing') readDescription();
        else if (state === 'actionOutro') describe('after');
        else speakPrompt();
    }

    /** Start Over: back to the cover, read straight away. */
    function restart() {
        goToPage(0);
    }

    /** Page numbers match the story display: 0 is the cover, 1 is page 1. */
    function goToPage(nextIndex) {
        if (!story || !Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= story.pages.length) return;
        resetPage(nextIndex);
        NSS.UI.show('story');
        beginPage();
    }

    /** Read Again, after The End: the cover is read straight away. */
    function readAgain() {
        goToPage(0);
    }

    // Settings is over the paused story. Change the next press in place,
    // without starting speech, replaying a passage or honoring a queued turn.
    function changeAnimations() {
        clearPageSounds();
        NSS.Scene.newPage();
        turnQueued = false;
        if (animationsOn()) {
            prepareSounds();
            if (state === 'done' && !hasMoreText() && !acted) setState('waiting');
        } else if (['waiting', 'acting', 'actionOutro'].includes(state) ||
            (isDescription() && descriptionKind === 'after')) {
            descriptionKind = '';
            descriptionParts = [];
            descriptionIndex = 0;
            setState('done');
        }
        // Re-read only if the picture changed or a wordless page now has
        // a different spoken instruction. Keep other passages in place.
        if (isDescription() && stillImage()) {
            descriptionParts = NSS.Descriptions.parts(descriptionText('before'));
            descriptionIndex = 0;
            setState('describing');
        } else if (isDescription() && story.wordless && descriptionIndex === descriptionParts.length - 1) {
            setState('describing');
        }
        if (state !== 'end' && state !== 'turning') {
            NSS.UI.setWords(isDescription() ? descriptionParts[descriptionIndex] : readingText(), captionParts());
            if (!isDescription()) showPageNumber();
        }
    }

    function settingChanged(key) {
        if (story && key === 'switchAnimations' && page().action !== 'none') changeAnimations();
        if (story && story.wordless && key === 'imageDescriptions' && descriptionsOn() &&
            (state === 'waiting' || state === 'done')) {
            descriptionKind = acted && hasAction() ? 'after' : 'before';
            descriptionParts = NSS.Descriptions.parts(descriptionText(descriptionKind));
            descriptionIndex = 0;
            if (descriptionParts.length) {
                NSS.UI.setWords(descriptionParts[0], captionParts());
                setState('describing'); // Continue starts speech after the menu closes.
            }
        }
        // Enabling narration while paused on silent text starts that same group
        // on Continue; it does not speak over Settings or skip unread words.
        if (story && !story.wordless && story.autoReadParts && key === 'readAloud' &&
            S().is('readAloud', 'on') && state === 'done') setState('reading');
        if (story && (key === 'storyPrompts' || key === 'readAloud') &&
            ['waiting', 'done', 'descriptionReady'].includes(state)) {
            clearPrompt();
            NSS.Reader.stop();
            speakPrompt();
        }
        if (story && key === 'imageDescriptions' && !descriptionsOn() && state === 'actionOutro') {
            clearPageSounds(); setState('done');
        }
        if (story && key === 'imageDescriptions' && !descriptionsOn() && isDescription()) {
            NSS.Reader.stop();
            NSS.UI.setWords(readingText(), parts());
            showPageNumber();
            // Settings covers the paused story: resume starts speech, never the menu.
            setState(descriptionKind === 'before' ? 'reading' : 'done');
        }
        if (story && key === 'look' && isDescription()) {
            NSS.Reader.stop();
            descriptionParts = NSS.Descriptions.parts(descriptionText(descriptionKind));
            descriptionIndex = 0;
            if (descriptionParts.length) {
                NSS.UI.setWords(descriptionParts[0], captionParts());
                setState('describing');
            } else setState(descriptionKind === 'before' ? 'reading' : 'done');
        }
        if (story) { NSS.UI.setHint(hint()); syncSpread(); }
    }

    function syncSpread() {
        NSS.UI.setSpread(!!page().spread && !(S().cvi() && page().spreadAction));
    }

    function view() {
        if (!story) return null;
        const still = page().action !== 'none' && !animationsOn();
        const p = still ? (stillImage() ? 1 : 0) : state === 'acting' ? Math.min(1, actionT / seconds()) :
            (acted || (state === 'done' && !hasMoreText()) ? 1 : 0);
        const fade = state === 'turning' ? (turnT < TURN_HALF ? turnT / TURN_HALF : 1 - (turnT - TURN_HALF) / TURN_HALF) : 0;
        return {
            story: story, page: page(), index: index, partIndex: partIndex, still: still,
            // Render the resting pose before a description, the completed pose
            // afterward. The input state remains separate in stats()/press().
            state: state === 'actionOutro' ? 'done' : isDescription() ? (descriptionKind === 'after' ? 'done' : 'reading') : state, progress: p, fade: fade,
            onLand: function () { NSS.Sound.action(page()); }
        };
    }

    return {
        open: open,
        close: close,
        active: function () { return !!story; },
        title: function () { return story ? story.title : ''; },
        view: view,
        tick: tick,
        press: press,
        pause: pause,
        resume: resume,
        restart: restart,
        goToPage: goToPage,
        readAgain: readAgain,
        settingChanged: settingChanged,
        isChoosing: function () { return !!story && state === 'end'; },
        isReading: function () { return !!story && (state === 'reading' || state === 'describing' || state === 'actionOutro'); },
        /** For the automated test. */
        stats: function () { return Object.assign({ state: state, index: index, partIndex: partIndex, descriptionKind, descriptionIndex }, counts); }
    };
})();
