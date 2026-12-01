import sanitizeHtml from 'sanitize-html';

/** True when the string looks like it contains HTML markup (or escaped entities). */
export function looksLikeHtml(s: string | null | undefined): boolean {
  return !!s && /<\/?[a-z][\s\S]*?>|&(?:[a-z]+|#\d+);/i.test(s);
}

/**
 * Clean rich-text pasted from Word/Outlook/editors: keep structural tags,
 * drop inline styles, scripts, and empty paragraphs. Demotes <h1> to <h2>
 * so the page keeps a single H1 (the trip name).
 */
export function sanitizeRichText(html: string): string {
  const clean = sanitizeHtml(html, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'blockquote'],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    transformTags: {
      h1: 'h2',
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }),
    },
    exclusiveFilter: (frame) =>
      frame.tag === 'p' && !frame.text.replace(/ /g, '').trim() && !frame.mediaChildren.length,
  });
  return clean.replace(/(<p>\s*(<br\s*\/?>)?\s*<\/p>\s*)+/gi, '').trim();
}

/** Plain text for meta descriptions / JSON-LD. */
export function richTextToPlain(s: string | null | undefined): string {
  if (!s) return '';
  const text = sanitizeHtml(s.replace(/<(br|\/p|\/h\d|\/li|hr)[^>]*>/gi, ' '), { allowedTags: [], allowedAttributes: {} });
  return text
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();
}
