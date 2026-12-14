var header = document.querySelector('.header');
function updateHeaderBackground() {
    header.classList.toggle('is-scrolled', window.scrollY > 0);
}
window.addEventListener('scroll', updateHeaderBackground, { passive: true });
window.addEventListener('pageshow', updateHeaderBackground);
updateHeaderBackground();

var body = document.querySelector('body')
var menuTrigger = document.querySelector('#toggle-main-menu-mobile');
var menuContainer = document.querySelector('#main-menu-mobile');

menuTrigger.onclick = function() {
    menuContainer.classList.toggle('open');
    menuTrigger.classList.toggle('is-active')
    body.classList.toggle('lock-scroll')
}

const languageSwitcher = document.querySelector('.language-switcher');
if (languageSwitcher) {
    const languageTrigger = languageSwitcher.querySelector('summary');
    const languageOptions = languageSwitcher.querySelector('.language-options');
    let mouseOverLanguageSwitcher = false;
    languageSwitcher.addEventListener('pointerenter', function(event) {
        if (event.pointerType !== 'mouse') return;
        mouseOverLanguageSwitcher = true;
        languageSwitcher.open = true;
    });
    languageSwitcher.addEventListener('pointerleave', function(event) {
        if (event.pointerType !== 'mouse') return;
        mouseOverLanguageSwitcher = false;
        if (!languageOptions.contains(document.activeElement)) languageSwitcher.open = false;
    });
    languageTrigger.addEventListener('click', function(event) {
        if (mouseOverLanguageSwitcher && languageSwitcher.open && event.detail > 0) event.preventDefault();
    });
    document.addEventListener('click', function(event) {
        if (!languageSwitcher.contains(event.target)) languageSwitcher.open = false;
    });
    languageSwitcher.addEventListener('focusout', function(event) {
        if (event.relatedTarget && !languageSwitcher.contains(event.relatedTarget)) languageSwitcher.open = false;
    });
    languageSwitcher.addEventListener('keydown', function(event) {
        if (event.key !== 'Escape' || !languageSwitcher.open) return;
        languageSwitcher.open = false;
        languageTrigger.focus();
    });
}

var screenshotDialog = document.querySelector('.screenshot-dialog');
if (screenshotDialog) {
    var screenshotThumbnails = document.querySelectorAll('.screenshot-preview img');
    var screenshotIndex = 0;
    var screenshotPrevious = screenshotDialog.querySelector('.screenshot-previous');
    var screenshotNext = screenshotDialog.querySelector('.screenshot-next');
    function showScreenshot(index) {
        if (index < 0 || index >= screenshotThumbnails.length) return;
        screenshotIndex = index;
        var thumbnail = screenshotThumbnails[index];
        var preview = screenshotDialog.querySelector('img');
        preview.src = thumbnail.src;
        preview.alt = thumbnail.alt;
        screenshotPrevious.disabled = index === 0;
        screenshotNext.disabled = index === screenshotThumbnails.length - 1;
    }
    document.querySelectorAll('.screenshot-preview').forEach(function(button, index) {
        button.addEventListener('click', function() {
            showScreenshot(index);
            screenshotDialog.showModal();
        });
    });
    screenshotPrevious.addEventListener('click', function() { showScreenshot(screenshotIndex - 1); });
    screenshotNext.addEventListener('click', function() { showScreenshot(screenshotIndex + 1); });
    document.addEventListener('keydown', function(event) {
        if (!screenshotDialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            showScreenshot(screenshotIndex + (event.key === 'ArrowLeft' ? -1 : 1));
        }
    });
    screenshotDialog.querySelector('.screenshot-close').addEventListener('click', function() {
        screenshotDialog.close();
    });
    screenshotDialog.addEventListener('click', function(event) {
        if (event.target === screenshotDialog) screenshotDialog.close();
    });
}

var screenshotVideo = document.querySelector('.screenshot-video');
if (screenshotVideo) {
    var videoObserver = new IntersectionObserver(function(entries, observer) {
        if (entries.some(function(entry) { return entry.intersectionRatio >= 0.25; })) {
            observer.disconnect();
            screenshotVideo.play().catch(function() {
                // Native controls remain available when autoplay is blocked.
            });
        }
    }, { threshold: 0.25 });
    videoObserver.observe(screenshotVideo);
}

var screenshotTrack = document.querySelector('.screenshots-track');
if (screenshotTrack) {
    var screenshotControls = document.querySelector('.screenshots-controls');
    var screenshotPages = [];
    function updateScreenshotControls() {
        var nearest = 0;
        screenshotPages.forEach(function(position, index) {
            if (Math.abs(position - screenshotTrack.scrollLeft) < Math.abs(screenshotPages[nearest] - screenshotTrack.scrollLeft)) nearest = index;
        });
        screenshotControls.querySelectorAll('button').forEach(function(dot, index) {
            dot.setAttribute('aria-current', index === nearest ? 'true' : 'false');
        });
    }
    function buildScreenshotControls() {
        var maxScroll = screenshotTrack.scrollWidth - screenshotTrack.clientWidth;
        var count = Math.ceil(screenshotTrack.scrollWidth / screenshotTrack.clientWidth);
        screenshotControls.replaceChildren();
        screenshotPages = [];
        for (var i = 0; i < count; i++) {
            let position = Math.min(i * screenshotTrack.clientWidth, maxScroll);
            screenshotPages.push(position);
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute('aria-label', screenshotControls.dataset.pageLabel.replace('{page}', i + 1));
            dot.setAttribute('aria-controls', 'screenshots-track');
            dot.addEventListener('click', function() {
                screenshotTrack.scrollTo({
                    left: position,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
                });
            });
            screenshotControls.appendChild(dot);
        }
        updateScreenshotControls();
    }
    screenshotTrack.addEventListener('scroll', updateScreenshotControls);
    window.addEventListener('resize', buildScreenshotControls);
    buildScreenshotControls();
}
