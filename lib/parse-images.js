import wraptile from 'wraptile';
import _createElement from '@cloudcmd/create-element';
import _showTitle from './show-title.js';
import _query from './query.js';
import parseMedia from './parse-media.js';

const onload = wraptile((parent, afterShow) => {
    parent.hidden = false;
    afterShow();
});

const onKeydown = (move) => function keydownListener(e) {
    const {key, keyCode, target} = e;

    if (key === 'Escape' || keyCode === 27)
        return document.body.removeEventListener('keydown', keydownListener);

    if (target && target.tagName === 'VIDEO')
        return;

    if (key === 'ArrowLeft' || keyCode === 37)
        move(-1);
    else if (key === 'ArrowRight' || keyCode === 39)
        move(1);
};

export default parseImages;

function parseImages(parent, items, overrides = {}) {
    const {
        afterShow,
        helpers,
        index,
        query = _query,
        createElement = _createElement,
        showTitle = _showTitle,
    } = overrides;

    parent.appendChild(createElement('div', {
        className: 'modal-nav modal-nav-left',
        dataName: 'modal-nav-left',
        innerHTML: '<span></span>',
    }));

    parent.appendChild(createElement('div', {
        className: 'modal-nav modal-nav-right',
        dataName: 'modal-nav-right',
        innerHTML: '<span data-name="modal-next"></span>',
    }));

    const left = query('nav-left');
    const right = query('nav-right');
    const loaded = onload(parent, afterShow);
    let current;
    let position = index;
    let shown = false;

    const release = () => {
        if (!current)
            return;

        if (current.controls) {
            current.pause();
            current.removeAttribute('src');
            current.load();
        }

        current.remove();
        current = null;
    };

    const show = (i) => {
        if (i < 0 || i >= items.length)
            return;

        release();
        position = i;
        left.hidden = !i;
        right.hidden = i === items.length - 1;

        const item = items[i];
        const el = parseMedia(item);

        current = el;
        parent.appendChild(el);

        if (!shown) {
            // Keep controls accessible when the browser delays preloading.
            parent.hidden = !el.controls;

            const ready = () => {
                if (el !== current || shown)
                    return;

                shown = true;
                loaded();
            };

            addListenerOnce(el, el.controls ? 'loadedmetadata' : 'load', ready);
            addListenerOnce(el, 'error', ready);
        }

        if (helpers.title)
            showTitle(item.title, query('child'));

        el.src = item.href;
    };

    const move = (delta) => show(position + delta);
    const keydown = onKeydown(move);

    left.addEventListener('click', () => move(-1));
    right.addEventListener('click', () => move(1));
    document.body.addEventListener('keydown', keydown);
    show(index);

    return () => {
        document.body.removeEventListener('keydown', keydown);
        release();
    };
}

export const _rmListener = rmListener;

function rmListener(el, name, fn) {
    return function f(e) {
        fn(e);
        el.removeEventListener(name, f);
    };
}

export const _addListenerOnce = addListenerOnce;

function addListenerOnce(el, name, fn) {
    el.addEventListener(name, rmListener(el, name, fn));
}

export const _onKeydown = onKeydown;
export const _onload = onload;
