const isVideo = ({type, href}) => {
    if (type)
        return /^video(?:\/|$)/i.test(type);

    const [path] = href.split(/[?#]/);

    return /\.(mp4|m4v|webm|ogv|mov|avi)$/i.test(path);
};

export default (item) => {
    const {title = ''} = item;
    const video = isVideo(item);
    const el = document.createElement(video ? 'video' : 'img');

    el.title = title;

    if (video) {
        el.className = 'modal-video';
        el.controls = true;
        el.playsInline = true;
        el.preload = 'metadata';
    } else {
        el.className = 'modal-image';
        el.alt = title;
    }

    return el;
};
