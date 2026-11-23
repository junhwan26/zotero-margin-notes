(function (root) {
  'use strict';

  const MATHML = 'http://www.w3.org/1998/Math/MathML';
  const MAX_SOURCE = 2000;
  // Presentation attributes KaTeX emits. Links, scripts, and event handlers
  // are not MathML presentation attributes and are therefore never copied.
  const ATTRIBUTES = new Set(['accent', 'accentunder', 'columnalign', 'columnlines', 'columnspacing',
    'depth', 'display', 'displaystyle', 'encoding', 'fence', 'form', 'height', 'largeop', 'linethickness',
    'lspace', 'mathbackground', 'mathcolor', 'mathsize', 'mathvariant', 'maxsize', 'minsize', 'movablelimits',
    'notation', 'rowalign', 'rowlines', 'rowspacing', 'rspace', 'scriptlevel', 'separator', 'stretchy',
    'symmetric', 'voffset', 'width']);

  // MathML Core engines (current Firefox, so Zotero, and Chromium) ignore
  // mathvariant values other than "normal", so \mathbb{R} or \mathcal{L} would
  // show as plain letters. Write those letters as Unicode Mathematical
  // Alphanumeric Symbols instead: [first capital, first small, first digit].
  const VARIANTS = {
    'bold': [0x1D400, 0x1D41A, 0x1D7CE],
    'italic': [0x1D434, 0x1D44E],
    'bold-italic': [0x1D468, 0x1D482],
    'script': [0x1D49C, 0x1D4B6],
    'bold-script': [0x1D4D0, 0x1D4EA],
    'fraktur': [0x1D504, 0x1D51E],
    'double-struck': [0x1D538, 0x1D552, 0x1D7D8],
    'bold-fraktur': [0x1D56C, 0x1D586],
    'sans-serif': [0x1D5A0, 0x1D5BA, 0x1D7E2],
    'bold-sans-serif': [0x1D5D4, 0x1D5EE, 0x1D7EC],
    'sans-serif-italic': [0x1D608, 0x1D622],
    'sans-serif-bold-italic': [0x1D63C, 0x1D656],
    'monospace': [0x1D670, 0x1D68A, 0x1D7F6],
  };
  // Letters Unicode encoded earlier in Letterlike Symbols; their slots in the
  // alphanumeric block are left empty.
  const HOLES = {
    'italic': { h: 0x210E },
    'script': { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211B,
      e: 0x212F, g: 0x210A, o: 0x2134 },
    'fraktur': { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 },
    'double-struck': { C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A, R: 0x211D, Z: 0x2124 },
  };

  function styled(text, variant) {
    const base = VARIANTS[variant];
    if (!base) return text;
    return Array.from(text, character => {
      const hole = HOLES[variant]?.[character];
      if (hole) return String.fromCodePoint(hole);
      const code = character.codePointAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(base[0] + code - 65);
      if (code >= 97 && code <= 122) return String.fromCodePoint(base[1] + code - 97);
      if (code >= 48 && code <= 57 && base[2]) return String.fromCodePoint(base[2] + code - 48);
      return character;
    }).join('');
  }

  function copy(doc, source, inherited) {
    const target = doc.createElementNS(MATHML, source.localName);
    const variant = source.getAttribute?.('mathvariant') || inherited;
    for (const attribute of source.attributes) {
      // A variant written as Unicode letters must not be styled a second time.
      if (attribute.name === 'mathvariant' && VARIANTS[attribute.value]) continue;
      if (ATTRIBUTES.has(attribute.name)) target.setAttribute(attribute.name, attribute.value);
    }
    // A converted single-letter <mi> would otherwise be italicized as well.
    if (VARIANTS[variant] && source.localName === 'mi') target.setAttribute('mathvariant', 'normal');
    for (const child of source.childNodes) {
      if (child.nodeType === 3) target.appendChild(doc.createTextNode(styled(child.nodeValue, variant)));
      // The <annotation> child repeats the TeX source; the comment already stores it.
      else if (child.nodeType === 1 && child.namespaceURI === MATHML && child.localName !== 'annotation') target.appendChild(copy(doc, child, variant));
    }
    return target;
  }

  function markup(source, display) {
    const katex = root.MarginNotesVendor?.katex;
    if (!katex || typeof source !== 'string' || !source.trim() || source.length > MAX_SOURCE) return null;
    try {
      return katex.renderToString(source, { output: 'mathml', displayMode: !!display,
        throwOnError: true, trust: false, strict: 'ignore', maxExpand: 200, maxSize: 20 });
    } catch (_) {
      // An unfinished or unsupported formula stays visible as its source text.
      return null;
    }
  }

  // KaTeX only produces a string. Parse it in an inert document and rebuild the
  // MathML with DOM calls, so nothing from a comment enters the reader as HTML.
  function render(doc, source, display) {
    const html = markup(source, display);
    if (!html) return null;
    const parsed = new doc.defaultView.DOMParser().parseFromString(html, 'text/html');
    const math = parsed.querySelector('math');
    if (!math || math.namespaceURI !== MATHML) return null;
    const node = copy(doc, math);
    node.setAttribute('class', display ? 'mn-math mn-math-display' : 'mn-math');
    return node;
  }

  root.MarginNotesMath = { render, markup, available: () => !!root.MarginNotesVendor?.katex };
})(this);
