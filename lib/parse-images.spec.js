import autoGlobals from 'auto-globals';
import {
    test as tape,
    stub,
} from 'supertape';
import parseImages, {
    _addListenerOnce,
    _rmListener,
    _onload,
    _onKeydown,
} from './parse-images.js';

const {create} = autoGlobals;

const test = autoGlobals(tape);

test('parse-imagse: addListenerOnce', (t) => {
    const el = create();
    const fn = stub();
    
    _addListenerOnce(el, 'click', fn);
    
    t.ok(el.addEventListener.called, 'should call addEventListener');
    t.end();
});

test('parse-imagse: rmListener: removeEventListener', (t) => {
    const el = create();
    const fn = stub();
    
    const f = _rmListener(el, 'click', fn);
    const e = null;
    
    f(e);
    
    t.ok(el.removeEventListener.called, 'should call addEventListener');
    t.end();
});

test('parse-imagse: rmListener: fn', (t) => {
    const el = create();
    const fn = stub();
    
    const f = _rmListener(el, 'click', fn);
    const e = null;
    
    f(e);
    
    t.calledWith(fn, [e], 'should call fn');
    t.end();
});

test('parse-images: createElement', (t) => {
    const createElement = stub();
    const parent = create();
    const query = stub(create);
    
    const images = [{
        title: 'hello',
        href: 'world',
    }];
    
    parseImages(parent, images, {
        index: 0,
        helpers: {},
        query,
        createElement,
    });
    
    const options = {
        className: 'modal-nav modal-nav-right',
        dataName: 'modal-nav-right',
        innerHTML: '<span data-name="modal-next"></span>',
    };
    
    t.calledWith(createElement, ['div', options], 'should call createElement');
    t.end();
});

test('parse-images: showTitle', (t) => {
    const createElement = stub();
    const showTitle = stub();
    const parent = create();
    const el = create();
    
    const query = stub().returns(el);
    
    const images = [{
        title: 'hello',
        href: 'world',
    }];
    
    parseImages(parent, images, {
        index: 0,
        helpers: {
            title: true,
        },
        showTitle,
        createElement,
        query,
    });
    
    el.hidden = true;
    
    t.calledWith(showTitle, ['hello', el], 'should call showTitle');
    t.end();
});

test('parse-images: onKeydown: ArrowLeft', (t) => {
    const move = stub();

    _onKeydown(move)({keyCode: 37});

    t.calledWith(move, [-1]);
    t.end();
});

test('parse-images: onKeydown: ArrowRight', (t) => {
    const move = stub();

    _onKeydown(move)({keyCode: 39});

    t.calledWith(move, [1]);
    t.end();
});

test('parse-images: onKeydown: Esc', (t, {document}) => {
    const listener = _onKeydown(stub());

    listener({keyCode: 27});

    t.calledWith(document.body.removeEventListener, ['keydown', listener]);
    t.end();
});

test('parse-images: onKeydown: other key', (t) => {
    const move = stub();

    _onKeydown(move)({keyCode: 1});

    t.notCalled(move);
    t.end();
});

test('parse-images: onKeydown: keep video seek keys', (t) => {
    const move = stub();

    _onKeydown(move)({
        key: 'ArrowRight',
        target: {
            tagName: 'VIDEO',
        },
    });

    t.notCalled(move);
    t.end();
});

test('parse-images: onload: parent', (t) => {
    const afterShow = stub();
    const parent = {};
    
    const f = _onload(parent, afterShow);
    
    f();
    
    t.notOk(parent.hidden, 'should not be hidden');
    t.end();
});

test('parse-images: onload: afterShow', (t) => {
    const afterShow = stub();
    const parent = {};
    
    const f = _onload(parent, afterShow);
    
    f();
    
    t.calledWithNoArgs(afterShow, 'should call afterShow');
    t.end();
});
