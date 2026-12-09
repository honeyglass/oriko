/**
 * The facts a folder README states, read from the code by the TypeScript compiler.
 *
 * Code, Edge, codeOf: the top-level folders, their files, and the imports between them.
 * specsOf: every path one file imports, for the layout test, which checks each one.
 * Docs, docsOf: the doc comments of one file, as material for whoever writes its sentence.
 *
 * Only the compiler reads the code, never a pattern, so every import form it parses is seen.
 * An import() whose path is no literal is an issue, since nothing can tell where it leads.
 * A #<folder> import lands in that folder's index.ts; any other # import is an issue.
 *
 * @example const { folders, files, edges } = codeOf(root);
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import ts from 'typescript';
import * as issue from './issues.ts';
import type { Issue } from './issues.ts';

/** One import from a file in one top-level folder to a path outside that folder. */
export type Edge = { from: string; file: string; spec: string; target: string; to: string };

export type Code = {
  folders: string[];
  files: Map<string, string[]>;
  edges: Edge[];
  issues: Issue[];
};

export type Docs = { header: string | undefined; exports: { name: string; doc: string }[] };

/**
 * Reads every top-level folder; hidden folders and node_modules hold no code of the project.
 *
 * @param root - the repository root
 * @returns the folders sorted, each one's files as paths below it, and every import that leaves one
 */
export function codeOf(root: string): Code {
  const folders = foldersOf(root);
  const files = new Map(folders.map(folder => [folder, filesOf(root, folder)]));
  const issues: Issue[] = [];
  const edges = folders.flatMap(folder =>
    (files.get(folder) ?? [])
      .filter(file => file.endsWith('.ts'))
      .flatMap(file => edgesOf(root, folders, folder, file, issues)),
  );
  return { folders, files, edges, issues };
}

/**
 * Every path one file loads code from, as written: a path, a #, a library or a module of Node.
 *
 * @param path - the path of a .ts file
 * @returns each path in the order of the file, and null for an import() whose path is no literal
 */
export function specsOf(path: string) {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest);
  const specs: (string | null)[] = [];
  collect(source, specs);
  return specs;
}

/**
 * The header and the comments of the exported names of one file, raw as they stand.
 *
 * @param path - the path of a .ts file
 * @returns the comment above the first line of code, and each export that has one of its own
 */
export function docsOf(path: string): Docs {
  const text = readFileSync(path, 'utf8');
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const header = headerOf(text);
  const exports = source.statements.flatMap(statement =>
    exportDocs(statement, source, header?.pos),
  );
  return { header: header?.text, exports };
}

function foldersOf(root: string) {
  return readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && hidden(entry.name) === false)
    .map(entry => entry.name)
    .filter(name => name !== 'node_modules')
    .sort();
}

// Every file below a folder except its READMEs, which describe the files and are none of them. A
// link counts as a file by its own name, so the walk never enters a linked folder.
function filesOf(root: string, folder: string): string[] {
  return readdirSync(join(root, folder), { withFileTypes: true })
    .filter(entry => hidden(entry.name) === false && entry.name !== 'README.md')
    .flatMap(entry =>
      entry.isDirectory()
        ? filesOf(join(root, folder), entry.name).map(file => `${entry.name}/${file}`)
        : [entry.name],
    )
    .sort();
}

const hidden = (name: string) => name.startsWith('.');

// Each import into the repository: a relative path, or #<folder> when that folder exists.
function edgesOf(
  root: string,
  folders: string[],
  folder: string,
  file: string,
  issues: Issue[],
): Edge[] {
  const specs = specsOf(join(root, folder, file));
  const unreadable = specs.filter(spec => spec === null);
  issues.push(...unreadable.map(() => issue.dynamicImport(`${folder}/${file}`)));
  const local = specs
    .filter(spec => spec !== null)
    .filter(spec => spec.startsWith('.') || spec.startsWith('#'));
  const unknown = local.filter(
    spec => spec.startsWith('#') && folders.includes(spec.slice(1)) === false,
  );
  issues.push(...unknown.map(spec => issue.noFolder(`${folder}/${file}`, spec)));
  return local
    .filter(spec => unknown.includes(spec) === false)
    .map(spec => edgeOf(root, folder, file, spec))
    .filter(edge => edge.to !== folder);
}

// The target as a path from the root with /, and its first part: a folder, a root file, or '..'.
// #<folder> lands in the folder's index.ts, as the "imports" line of package.json maps it.
function edgeOf(root: string, folder: string, file: string, spec: string): Edge {
  const resolved = spec.startsWith('#')
    ? join(root, spec.slice(1), 'index.ts')
    : resolve(join(root, folder, file, '..'), spec);
  const target = relative(root, resolved).split(sep).join('/');
  return { from: folder, file, spec, target, to: target.split('/')[0] ?? '' };
}

/**
 * Walks the syntax tree for every path a file loads code from.
 *
 * Covers import and export declarations, import() calls and import('…').Type references.
 *
 * @param node - the node to search, the whole file at first
 * @param specs - collects each path as written, and null for an import() no tool can follow
 */
function collect(node: ts.Node, specs: (string | null)[]) {
  const spec = specOf(node);
  if (spec !== undefined) specs.push(spec);
  ts.forEachChild(node, child => collect(child, specs));
}

// A path as written, null for an import() no tool can follow, undefined for any other node.
function specOf(node: ts.Node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
    const spec = node.moduleSpecifier;
    return spec !== undefined && ts.isStringLiteral(spec) ? spec.text : undefined;
  }
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
    const literal = node.argument.literal;
    return ts.isStringLiteral(literal) ? literal.text : undefined;
  }
  if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
    const [first] = node.arguments;
    return first !== undefined && ts.isStringLiteralLike(first) ? first.text : null;
  }
  return undefined;
}

// The comment at the very start of a file, after a shebang, when it is a doc comment.
function headerOf(text: string) {
  const start = ts.getShebang(text)?.length ?? 0;
  const [first] = ts.getLeadingCommentRanges(text, start) ?? [];
  if (first === undefined) return undefined;
  const comment = text.slice(first.pos, first.end);
  return comment.startsWith('/**') ? { pos: first.pos, text: comment } : undefined;
}

// The names one statement exports with the doc comment right above it, never the file header.
function exportDocs(statement: ts.Statement, source: ts.SourceFile, header: number | undefined) {
  const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined;
  const exported = modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword);
  const doc = ts
    .getJSDocCommentsAndTags(statement)
    .filter(ts.isJSDoc)
    .filter(jsDoc => jsDoc.getStart(source) !== header)
    .at(-1);
  if (exported !== true || doc === undefined) return [];
  return namesOf(statement, source).map(name => ({ name, doc: doc.getText(source) }));
}

function namesOf(statement: ts.Statement, source: ts.SourceFile) {
  if (ts.isVariableStatement(statement))
    return statement.declarationList.declarations.map(item => item.name.getText(source));
  const name = namedDeclaration(statement) ? statement.name : undefined;
  return name === undefined ? [] : [name.getText(source)];
}

function namedDeclaration(statement: ts.Statement) {
  return (
    ts.isFunctionDeclaration(statement) ||
    ts.isClassDeclaration(statement) ||
    ts.isInterfaceDeclaration(statement) ||
    ts.isTypeAliasDeclaration(statement) ||
    ts.isEnumDeclaration(statement)
  );
}
