import { DOMParser, onErrorStopParsing, type Element } from '@xmldom/xmldom';
import { SourceError, sourceText } from './http.ts';

export function xmlRoot(bytes: Uint8Array, rootName: string): Element {
  let root: Element | null;
  try {
    const xml = sourceText(bytes);
    if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Declaraciones XML no admitidas.');
    root = new DOMParser({ onError: onErrorStopParsing }).parseFromString(xml, 'application/xml').documentElement;
  } catch {
    throw new SourceError('format', 'La fuente devolvió XML inválido o no admitido.');
  }
  if (!root || root.tagName !== rootName) throw new SourceError('format', 'Se esperaba un documento XML ' + rootName + '.');
  return root;
}

export function children(element: Element, name?: string): Element[] {
  return Array.from(element.childNodes).filter((node): node is Element => node.nodeType === 1)
    .filter((child) => name === undefined || child.tagName === name);
}

export function childValue(element: Element, name: string): string | undefined {
  return children(element, name)[0]?.textContent?.trim() || undefined;
}

export function textParts(element: Element): { text: string; notes: string[] } {
  const notes: string[] = [];
  function read(parent: Element): string {
    return Array.from(parent.childNodes, (node) => {
      if (node.nodeType === 3 || node.nodeType === 4) return node.nodeValue ?? '';
      if (node.nodeType !== 1) return '';
      const part = node as Element;
      if (part.tagName === 'blockquote' && children(part).some((item) => item.getAttribute('class') === 'nota_pie') ||
          part.getAttribute('class')?.split(/\s+/).includes('nota_pie')) {
        const note = part.textContent?.trim();
        if (note) notes.push(note);
        return '';
      }
      if (part.tagName === 'br') return '\n';
      const value = read(part);
      return ['p', 'div', 'li', 'tr', 'h2', 'h3', 'h4'].includes(part.tagName) ? value + '\n' : value;
    }).join('');
  }
  return { text: read(element).split(/\r?\n/).map((line) => line.trim()).filter(Boolean).join('\n'), notes };
}
