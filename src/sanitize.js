(() => {
  const htmlTags = [
    'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'col', 'colgroup', 'dd',
    'del', 'details', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'h1', 'h2', 'h3',
    'h4', 'h5', 'h6', 'hr', 'i', 'img', 'kbd', 'li', 'mark', 'ol', 'p', 'pre',
    's', 'samp', 'small', 'span', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody',
    'td', 'th', 'thead', 'tfoot', 'time', 'tr', 'u', 'ul'
  ];
  const svgTags = [
    'svg', 'g', 'defs', 'title', 'desc', 'path', 'rect', 'circle', 'ellipse', 'line',
    'polyline', 'polygon', 'text', 'textPath', 'tspan', 'clipPath', 'mask', 'use',
    'marker', 'pattern', 'linearGradient', 'radialGradient', 'stop', 'symbol'
  ];
  const attributes = [
    'alt', 'title', 'href', 'src', 'id', 'width', 'height', 'start', 'value', 'reversed',
    'colspan', 'rowspan', 'scope', 'span', 'open', 'datetime', 'role', 'aria-label',
    'data-cpdf-tex', 'data-cpdf-display', 'data-cpdf-language', 'data-cpdf-image',
    'viewBox', 'preserveAspectRatio', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy',
    'r', 'rx', 'ry', 'd', 'points', 'transform', 'fill', 'fill-rule', 'fill-opacity',
    'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset',
    'stroke-linecap', 'stroke-linejoin', 'opacity', 'clip-path', 'clip-rule', 'mask',
    'marker-start', 'marker-mid', 'marker-end', 'markerWidth', 'markerHeight', 'refX',
    'refY', 'orient', 'markerUnits', 'patternUnits', 'patternTransform', 'offset',
    'stop-color', 'stop-opacity', 'gradientTransform', 'gradientUnits', 'fx', 'fy',
    'text-anchor', 'dominant-baseline', 'font-size', 'font-family', 'font-weight', 'dx',
    'dy', 'textLength', 'lengthAdjust', 'vector-effect', 'xlink:href'
  ];
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const urlAttributes = ['fill', 'stroke', 'clip-path', 'mask', 'marker-start', 'marker-mid', 'marker-end'];
  const rasterMime = /^image\/(?:png|jpeg|gif|webp|avif|bmp|x-icon|vnd\.microsoft\.icon)$/i;
  const rasterData = /^data:image\/(?:png|jpeg|gif|webp|avif|bmp|x-icon|vnd\.microsoft\.icon);base64,[a-z\d+/=]+$/i;
  const localReference = /^url\(\s*#[a-z\d_:.%-]+\s*\)$/i;

  function linkUrl(value, base) {
    if (!value?.trim()) return '';
    try {
      const url = new URL(value, base);
      if (['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)
          && !url.username && !url.password) return url.href;
    } catch {}
    return '';
  }

  function sanitize(html, base) {
    const fragment = DOMPurify.sanitize(html, {
      ALLOWED_TAGS: [...htmlTags, ...svgTags],
      ALLOWED_ATTR: attributes,
      ADD_ATTR: ['xlink:href'],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
      RETURN_DOM_FRAGMENT: true
    });
    for (const node of fragment.querySelectorAll('*')) {
      if (node.namespaceURI === svgNamespace) {
        for (const name of ['href', 'xlink:href']) {
          if (node.hasAttribute(name) && !/^#[a-z\d_:.%-]+$/i.test(node.getAttribute(name))) {
            node.removeAttribute(name);
          }
        }
        for (const name of urlAttributes) {
          const value = node.getAttribute(name);
          if (value && /url|[\\()]/i.test(value) && !localReference.test(value)
              && !/^(?:rgba?|hsla?)\([\d.,%+\s-]+\)$/i.test(value)) {
            node.removeAttribute(name);
          }
        }
        continue;
      }
      if (!/^cpdf-note-[\w-]+$/.test(node.id)) node.removeAttribute('id');
      if (node.localName === 'a') {
        const href = node.getAttribute('href');
        const url = /^#cpdf-note-[\w-]+$/.test(href || '') ? href : linkUrl(href, base);
        if (url) node.setAttribute('href', url);
        else node.removeAttribute('href');
      }
      if (node.localName === 'img' && !rasterData.test(node.getAttribute('src') || '')) {
        node.removeAttribute('src');
      }
    }
    return fragment;
  }

  globalThis.chatPdfSafe = Object.freeze({sanitize, linkUrl, rasterMime, rasterData, urlAttributes});
})();
