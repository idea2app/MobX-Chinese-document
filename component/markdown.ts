import { marked } from 'marked';
import filterXSS from 'xss';

export const renderMarkdown = (text: string) =>
  filterXSS(marked(text, { async: false, gfm: true }), {
    onTag(tag, html) {
      if (
        tag === 'input' &&
        (html === '<input disabled="" type="checkbox">' ||
          html === '<input checked="" disabled="" type="checkbox">')
      )
        return html;
    },
    whiteList: {
      a: ['href', 'title'],
      blockquote: [],
      br: [],
      code: ['class'],
      del: [],
      em: [],
      h1: [],
      h2: [],
      h3: [],
      h4: [],
      h5: [],
      h6: [],
      hr: [],
      img: ['src', 'alt', 'title'],
      li: [],
      ol: ['start'],
      p: [],
      pre: [],
      strong: [],
      table: [],
      tbody: [],
      td: ['align'],
      th: ['align'],
      thead: [],
      tr: [],
      ul: []
    },
    stripIgnoreTag: true,
    stripIgnoreTagBody: ['script', 'style']
  });
