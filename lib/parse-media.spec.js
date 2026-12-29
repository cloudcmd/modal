import autoGlobals from 'auto-globals';
import {test as tape, stub} from 'supertape';
import parseImages from './parse-images.js';
import parseMedia from './parse-media.js';

const test = autoGlobals(tape);

test('parse-media: case-insensitive extension before query and fragment', (t) => {
    const {className} = parseMedia({href: 'clip.MP4?download=1#t=1'});

    t.equal(className, 'modal-video');
    t.end();
});

test('parse-media: WebM extension', (t) => {
    const {className} = parseMedia({href: 'clip.webm'});

    t.equal(className, 'modal-video');
    t.end();
});

test('parse-media: video MIME type', (t) => {
    const {className} = parseMedia({href: 'stream', type: 'video/mp4'});

    t.equal(className, 'modal-video');
    t.end();
});

test('parse-media: explicit video type', (t) => {
    const {className} = parseMedia({href: 'blob:clip', type: 'video'});

    t.equal(className, 'modal-video');
    t.end();
});

test('parse-media: ignore extensions in a query', (t) => {
    const {className} = parseMedia({href: 'image.png?name=clip.mp4'});

    t.equal(className, 'modal-image');
    t.end();
});

test('parse-media: explicit image type overrides the extension', (t) => {
    const {className} = parseMedia({href: 'image.mp4', type: 'image/png'});

    t.equal(className, 'modal-image');
    t.end();
});

const createGallery = (document) => {
    const parent = autoGlobals.create();
    const left = new EventTarget();
    const right = new EventTarget();
    const afterShow = stub();
    const showTitle = stub();
    const query = (name) => ({
        'nav-left': left,
        'nav-right': right,
        'child': parent,
    })[name];

    document.createElement = (tagName) => Object.assign(new EventTarget(), {
        tagName,
        pause: stub(),
        removeAttribute: stub(),
        load: stub(),
        remove: stub(),
    });

    const items = [
        {href: 'cover.jpg', title: 'Cover'},
        {href: 'one.mp4', title: 'One'},
        {href: 'two.webm', title: 'Two'},
    ];

    const dispose = parseImages(parent, items, {
        index: 1,
        helpers: {title: true},
        query,
        createElement: stub(),
        afterShow,
        showTitle,
    });

    const current = () => parent.appendChild.args.at(-1)[0];
    const [, keydown] = document.body.addEventListener.args[0];

    return {
        parent,
        current,
        left,
        right,
        afterShow,
        showTitle,
        keydown,
        dispose,
    };
};

test('parse-media: show the selected video with controls', (t, {document}) => {
    const {current} = createGallery(document);
    const {tagName, src, title, controls, playsInline} = current();

    t.deepEqual([tagName, src, title, controls, playsInline], ['video', 'one.mp4', 'One', true, true]);
    t.end();
});

test('parse-media: click through videos and stop at the end', (t, {document}) => {
    const {right, keydown, current} = createGallery(document);
    const first = current();

    right.dispatchEvent(new Event('click'));
    keydown({key: 'ArrowRight'});

    t.deepEqual([first.pause.called, current().src, right.hidden, current().pause.called], [true, 'two.webm', true, false]);
    t.end();
});

test('parse-media: switch to image and update title', (t, {document}) => {
    const {keydown, current, left, showTitle} = createGallery(document);

    keydown({key: 'ArrowLeft'});
    left.dispatchEvent(new Event('click'));

    const {tagName, alt, src} = current();

    t.deepEqual([tagName, src, alt, left.hidden, showTitle.args.at(-1)[0]], ['img', 'cover.jpg', 'Cover', true, 'Cover']);
    t.end();
});

test('parse-media: ignore stale events and show once', (t, {document}) => {
    const {current, keydown, afterShow} = createGallery(document);
    const first = current();

    keydown({key: 'ArrowRight'});
    first.dispatchEvent(new Event('error'));

    const before = afterShow.callCount;

    current().dispatchEvent(new Event('loadedmetadata'));
    current().dispatchEvent(new Event('error'));

    t.deepEqual([before, afterShow.callCount], [0, 1]);
    t.end();
});

test('parse-media: release the video and keyboard listener', (t, {document}) => {
    const {current, dispose, keydown} = createGallery(document);
    const video = current();

    dispose();

    const [[event, listener]] = document.body.removeEventListener.args;

    t.deepEqual([video.pause.called, video.load.called, event, listener === keydown], [true, true, 'keydown', true]);
    t.end();
});
