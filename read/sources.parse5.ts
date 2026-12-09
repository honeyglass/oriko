/**
 * The nodes of an HTML page as parse5 reads them, the one file of read/ that imports parse5.
 *
 * parsed: the nodes of a page, each with its kind, in the order of the page.
 * Node, Element: one node of a page, and one element with its attributes and child nodes.
 *
 * @example const nodes = parsed(html);
 */
import { parse } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

export type Node =
  Element | { kind: 'text'; value: string } | { kind: 'comment' } | { kind: 'doctype' };
export type Element = {
  kind: 'element';
  tagName: string;
  attrs: { name: string; value: string }[];
  childNodes: Node[];
};

/**
 * @param html - the page
 * @returns the nodes at the top of the page, each with the nodes it holds
 */
export const parsed = (html: string) => parse(html).childNodes.map(nodeOf);

function nodeOf(node: DefaultTreeAdapterMap['childNode']): Node {
  if ('tagName' in node)
    return {
      kind: 'element',
      tagName: node.tagName,
      attrs: node.attrs.map(({ name, value }) => ({ name, value })),
      childNodes: node.childNodes.map(nodeOf),
    };
  switch (node.nodeName) {
    case '#text':
      return { kind: 'text', value: node.value };
    case '#comment':
      return { kind: 'comment' };
    case '#documentType':
      return { kind: 'doctype' };
  }
}
