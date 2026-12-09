import assert from 'node:assert/strict';
import {
  mkdtempSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { isBuiltin } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { z } from 'zod';
import { codeOf, specsOf } from '../../tools/readmes/code.ts';
import type { Code } from '../../tools/readmes/code.ts';
import { repository } from '../utils/repository.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const TYPE_ROOTS = fileURLToPath(new URL('../../node_modules/@types', import.meta.url));

/** The folders with rules of their own; every other top-level folder with code is a feature. */
const SHELL = new Set(['bin', 'cli', 'tests', 'tools']);

/** The folders that keep the repository, which use Node as they need. */
const MAINTAINER = new Set(['tests', 'tools']);

/**
 * The adapter to Node, the one folder of code that imports a module of Node. Its imports follow
 * the rule of a feature: it imports only core/ and itself, and neither core/ nor a feature imports
 * it.
 */
const ADAPTER = 'node';

/**
 * The globals of WinterTC's Minimum Common Web API, open to every folder though only Node's
 * types declare them where TypeScript's lib has no DOM: a definition, the index of section 5 of
 * https://min-common-api.proposal.wintertc.org/ (Draft, 31 July 2026, read 2026-12-09), each name
 * written without globalThis. and (). A dotted name opens one member. Only the person adds to it.
 */
const COMMON_GLOBALS = [
  'AbortController',
  'AbortSignal',
  'Event',
  'EventTarget',
  'CustomEvent',
  'ErrorEvent',
  'MessageChannel',
  'MessageEvent',
  'MessagePort',
  'PromiseRejectionEvent',
  'DOMException',
  'Headers',
  'Request',
  'Response',
  'FormData',
  'Blob',
  'File',
  'CompressionStream',
  'DecompressionStream',
  'ByteLengthQueuingStrategy',
  'CountQueuingStrategy',
  'ReadableByteStreamController',
  'ReadableStream',
  'ReadableStreamBYOBReader',
  'ReadableStreamBYOBRequest',
  'ReadableStreamDefaultController',
  'ReadableStreamDefaultReader',
  'TransformStream',
  'TransformStreamDefaultController',
  'WritableStream',
  'WritableStreamDefaultController',
  'WritableStreamDefaultWriter',
  'TextDecoder',
  'TextDecoderStream',
  'TextEncoder',
  'TextEncoderStream',
  'URL',
  'URLSearchParams',
  'URLPattern',
  'Crypto',
  'CryptoKey',
  'SubtleCrypto',
  'Performance',
  'WebAssembly.Global',
  'WebAssembly.Instance',
  'WebAssembly.Memory',
  'WebAssembly.Module',
  'WebAssembly.Table',
  'WebAssembly.Tag',
  'WebAssembly.Exception',
  'WebAssembly.CompileError',
  'WebAssembly.LinkError',
  'WebAssembly.RuntimeError',
  'globalThis',
  'atob',
  'btoa',
  'clearTimeout',
  'clearInterval',
  'navigator.userAgent',
  'onerror',
  'onunhandledrejection',
  'onrejectionhandled',
  'queueMicrotask',
  'reportError',
  'self',
  'setTimeout',
  'setInterval',
  'structuredClone',
  'fetch',
  'console',
  'crypto',
  'performance',
  'WebAssembly.compile',
  'WebAssembly.compileStreaming',
  'WebAssembly.instantiate',
  'WebAssembly.instantiateStreaming',
  'WebAssembly.JSTag',
  'WebAssembly.validate',
];

/**
 * A definition: TypeScript's own web lib for a runtime without a window, with the language it builds
 * on, whose members of each global are the web platform's. lib.dom.d.ts declares no WinterTC global
 * that lib.webworker.d.ts lacks; both lack URLPattern.
 */
const WEB_LIB = [
  'lib.es2024.d.ts',
  'lib.webworker.d.ts',
  'lib.webworker.iterable.d.ts',
  'lib.webworker.asynciterable.d.ts',
];

/** The type of import.meta, which every module has; the web lib declares its url and resolve. */
const IMPORT_META = 'ImportMeta';

/** What a global name may stand for: a value, a type or a namespace. */
const MEANING = ts.SymbolFlags.Value | ts.SymbolFlags.Type | ts.SymbolFlags.Namespace;

/** The most jobs a folder holds; a folder over it is cut by feature. */
const JOBS = 15;

/** The files the rule names in every folder: they count as no job, and none is a part. */
const FIXED = new Set(['index', 'issues', 'limits']);

/**
 * The other files Node runs as modules besides .ts, as Node's docs on modules and on type
 * stripping name them. oriko writes .ts only, and no check reads these.
 */
const OTHER_MODULES = ['.js', '.mjs', '.cjs', '.mts', '.cts'];

/** The function that declares an error code: the export `name` of `library`, through core/adx.ts. */
const CODE = { library: '@honeyglass/adx', name: 'code' };

/** The literals of ECMAScript, the smallest parts a constant is made of. */
const LITERALS = new Set([
  ts.SyntaxKind.NumericLiteral,
  ts.SyntaxKind.BigIntLiteral,
  ts.SyntaxKind.StringLiteral,
  ts.SyntaxKind.NoSubstitutionTemplateLiteral,
  ts.SyntaxKind.RegularExpressionLiteral,
  ts.SyntaxKind.TrueKeyword,
  ts.SyntaxKind.FalseKeyword,
  ts.SyntaxKind.NullKeyword,
]);

/**
 * The properties of the global object that no code can write, as ECMAScript 2024 section 19.1
 * defines them: a constant may be made of them as of a literal, so [undefined, false] is one.
 */
const READ_ONLY_GLOBALS = new Set(['Infinity', 'NaN', 'undefined']);

/**
 * The members of Math in ECMAScript 2024, section 21.3, past Math.random: each gives the same
 * value for the same arguments.
 */
const MATH = [
  'E',
  'LN10',
  'LN2',
  'LOG10E',
  'LOG2E',
  'PI',
  'SQRT1_2',
  'SQRT2',
  'abs',
  'acos',
  'acosh',
  'asin',
  'asinh',
  'atan',
  'atan2',
  'atanh',
  'cbrt',
  'ceil',
  'clz32',
  'cos',
  'cosh',
  'exp',
  'expm1',
  'floor',
  'fround',
  'hypot',
  'imul',
  'log',
  'log10',
  'log1p',
  'log2',
  'max',
  'min',
  'pow',
  'round',
  'sign',
  'sin',
  'sinh',
  'sqrt',
  'tan',
  'tanh',
  'trunc',
];

/**
 * The built-ins of the language that make a constant of constants, called, as the tag of a template
 * or read: each gives the same value for the same arguments and changes nothing. Any other
 * built-in makes none, such as Date.now or Math.random. Only the person adds to this list.
 */
const PURE = new Set([
  'new Date',
  'new Map',
  'new Set',
  'Date.UTC',
  'Number.MAX_SAFE_INTEGER',
  'Object.freeze',
  'String.raw',
  'globalThis.undefined',
  ...MATH.map(member => `Math.${member}`),
]);

/**
 * The methods that change the object they are called on, as the ECMAScript specification
 * defines them for Set (add, delete, clear), Map (set, delete, clear) and Array (push, pop, shift,
 * unshift, splice, sort, reverse, fill, copyWithin). A binding called with one is no constant.
 */
const MUTATING = new Set([
  'add',
  'delete',
  'clear',
  'set',
  'push',
  'pop',
  'shift',
  'unshift',
  'splice',
  'sort',
  'reverse',
  'fill',
  'copyWithin',
]);

/**
 * The libraries that enter only through a part of one kind: zod through <job>.schema.ts files. Such
 * a part may also name a type of its library in a type alias or an interface it exports, the one
 * way that type leaves it. Only the person adds to this list.
 */
const LIBRARY_PARTS = new Map([['zod', 'schema']]);

/**
 * The binary operators besides the assignments that yield one of their operands, as ECMAScript
 * defines them: &&, ||, ?? and the comma. Every other binary operator yields a primitive.
 */
const PASSING = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
  ts.SyntaxKind.CommaToken,
]);

/** The most levels refersToLibrary walks into a type; a deeper type counts as undecided. */
const TYPE_DEPTH = 12;

/**
 * The flags of a type the checker cannot decide: any, unknown, and a conditional, an indexed
 * access, a substitution or a keyof, which a generic leaves open until it is instantiated.
 */
const UNDECIDED =
  ts.TypeFlags.Any |
  ts.TypeFlags.Unknown |
  ts.TypeFlags.Conditional |
  ts.TypeFlags.IndexedAccess |
  ts.TypeFlags.Substitution |
  ts.TypeFlags.Index;

/**
 * The package.json and tsconfig.json of a tree in oriko's form, so the compiler resolves its
 * imports as it resolves oriko's.
 */
const CONFIG = {
  'package.json': JSON.stringify({ type: 'module', imports: { '#*': './*/index.ts' } }),
  'tsconfig.json': JSON.stringify({
    compilerOptions: {
      module: 'nodenext',
      allowImportingTsExtensions: true,
      noEmit: true,
      types: ['node'],
      typeRoots: [TYPE_ROOTS],
    },
  }),
};

/**
 * One import of one file: the path as written, and the file it really reaches from the root,
 * null when that file lies outside the repository; resolved is false when nothing resolves it.
 * spec is null for a load whose path is no literal, which no tool can follow.
 */
type Import = {
  file: string;
  from: string;
  spec: string | null;
  target: string | null;
  resolved: boolean;
};

/**
 * A program of files of the repository, with the package of each of its library files.
 *
 * The package is the name its package.json gives, so a library is named alike, installed or
 * linked from outside the repository.
 */
type Project = { program: ts.Program; libraries: Map<string, string> };

// Each import from one top-level folder that reaches a file of the repository outside the allowed
// folders, a require among them.
function crossings(imports: Import[], folder: string, allowed: Set<string>) {
  return imports
    .filter(
      i => i.from === folder && i.target !== null && allowed.has(folderOf(i.target)) === false,
    )
    .map(i => `${i.file} imports ${i.spec}`);
}

// The folders of the program's code, where the rules for files hold: the features, core/ and
// cli/. bin/ only calls cli/.
function codeFolders(code: Code) {
  return code.folders
    .filter(name => MAINTAINER.has(name) === false && name !== 'bin')
    .filter(name => (code.files.get(name) ?? []).some(file => file.endsWith('.ts')));
}

// Every top-level folder that holds a .ts file and has no rule of its own.
function features(code: Code) {
  return codeFolders(code).filter(name => SHELL.has(name) === false && name !== 'core');
}

// Each import of a maintainer tool from outside tests, so no tool ends up in what users run.
function toolImports(code: Code) {
  return code.edges
    .filter(edge => edge.to === 'tools' && edge.from !== 'tests')
    .map(edge => `${edge.from}/${edge.file} imports ${edge.spec}`);
}

// Every file of the root and of the top-level folders, as a path from the root, a link by its own
// name; the reader of the folders leaves the root out.
function filesOf(code: Code, root: string) {
  const top = readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() === false)
    .map(entry => entry.name)
    .sort();
  const below = code.folders.flatMap(folder =>
    (code.files.get(folder) ?? []).map(file => `${folder}/${file}`),
  );
  return [...top, ...below];
}

// Every file the checks read: each .ts file, at the root and in the folders, a link by its own
// name.
function sourcesOf(code: Code, root: string) {
  return filesOf(code, root).filter(file => file.endsWith('.ts'));
}

// Each module file of another kind than .ts: no check reads it, so it is refused.
// A declaration file, such as .d.mts, holds types only, and Node runs none.
function unreadModules(code: Code, root: string) {
  return filesOf(code, root).filter(file =>
    OTHER_MODULES.some(kind => file.endsWith(kind) && file.endsWith(`.d${kind}`) === false),
  );
}

// Every import of every file the checks read, resolved with the options of tsconfig.json: each
// path its syntax tree holds, and each one a call of Node's require names.
function importsOf(code: Code, root: string): Import[] {
  const options = optionsOf(root);
  const real = realpathSync(root);
  const files = sourcesOf(code, root);
  const project = projectOf(
    root,
    files.map(file => join(real, file)),
  );
  return files.flatMap(file => {
    const path = join(real, file);
    const loads = [...specsOf(path), ...requiresOf(project, project.program.getSourceFile(path))];
    return loads.map(spec => importOf(real, options, file, spec));
  });
}

// Each load of Node's require in a file, in its order: the path a call names, whatever the
// function is called, and null for one no tool can follow, as a call of no literal or a require
// kept in a binding.
function requiresOf(project: Project, source: ts.SourceFile | undefined): (string | null)[] {
  return nodesOf(source).flatMap(node => {
    if (ts.isCallExpression(node) && isRequire(project, node.expression)) {
      const [first] = node.arguments;
      return [first !== undefined && ts.isStringLiteralLike(first) ? first.text : null];
    }
    return heldRequire(project, node) ? [null] : [];
  });
}

// Node's require anywhere but called: kept, passed on or read as an object, as in
// const load = createRequire(import.meta.url), where no tool can follow what it loads.
function heldRequire(project: Project, node: ts.Node) {
  const value =
    ts.isIdentifier(node) ||
    ts.isPropertyAccessExpression(node) ||
    ts.isElementAccessExpression(node) ||
    ts.isCallExpression(node);
  if (value === false) return false;
  const called = ts.isCallExpression(node.parent) && node.parent.expression === node;
  const skipped = called || ts.isPartOfTypeNode(node) || ownName(node);
  return skipped === false && isRequire(project, node);
}

// The name a node gives itself or a member, as in const load = … or x.require.
const ownName = (node: ts.Node) => 'name' in node.parent && node.parent.name === node;

// Whether an expression is Node's require: its type has a call signature that requireSignature
// names, whatever the expression is called.
function isRequire({ program, libraries }: Project, node: ts.Node) {
  const type = program.getTypeChecker().getTypeAtLocation(node);
  return type.getCallSignatures().some(signature => requireSignature(libraries, signature));
}

/**
 * A definition, from Node's docs on CommonJS modules: the two calls that load a module, as
 * @types/node declares them. One is the call of the interface NodeJS.Require, which the global
 * require and createRequire() answer; the other is the method require of NodeJS.Module.
 */
function requireSignature(libraries: Map<string, string>, signature: ts.Signature) {
  const declaration = signature.declaration;
  if (declaration === undefined) return false;
  const owner = declaration.parent;
  const ownedBy = (name: string) => ts.isInterfaceDeclaration(owner) && owner.name.text === name;
  const call = ts.isCallSignatureDeclaration(declaration) && ownedBy('Require');
  const named = ts.isMethodSignature(declaration) && ts.isIdentifier(declaration.name);
  const method = named && declaration.name.text === 'require' && ownedBy('Module');
  const file = declaration.getSourceFile().fileName;
  return (call || method) && libraries.get(file) === '@types/node';
}

function importOf(
  root: string,
  options: ts.CompilerOptions,
  file: string,
  spec: string | null,
): Import {
  if (spec === null) return { file, from: folderOf(file), spec, target: null, resolved: false };
  const mode = ts.ModuleKind.ESNext;
  const path = join(root, file);
  const resolved = ts.resolveModuleName(spec, path, options, ts.sys, undefined, undefined, mode);
  const reached = resolved.resolvedModule?.resolvedFileName;
  const target = reached === undefined ? null : insideOf(root, reached);
  return { file, from: folderOf(file), spec, target, resolved: reached !== undefined };
}

// The path of a file from the root, past every link, so a linked folder leads no way around a
// door; null when the file lies outside the repository, such as in node_modules/.
function insideOf(root: string, file: string) {
  const parts = relative(root, realpathSync(file)).split(sep);
  return parts[0] === '..' || parts[0] === 'node_modules' ? null : parts.join('/');
}

// A bare name, as Node names a package: never a path, a # or an address such as file:.
function bare(spec: string) {
  return ['.', '/', '#'].includes(spec.charAt(0)) === false && spec.includes(':') === false;
}

// The top-level folder of a path from the root, '' for a file at the root.
const folderOf = (path: string) => (path.includes('/') ? (path.split('/')[0] ?? '') : '');

// A path from the root with /, as the answers show it.
const fileOf = (root: string, path: string) => relative(root, path).split(sep).join('/');

// Each import in a form the list does not allow.
// Each import in a form the list does not allow; sources are the files the checks read.
function disallowedImports(imports: Import[], sources: string[]) {
  return imports.filter(i => allowed(i, sources) === false).map(i => `${i.file} imports ${i.spec}`);
}

// The list: a module of Node as node:<name>; a library by its bare name, when it resolves outside
// the repository; inside it, a relative path into the own folder, and exactly #<folder> where it
// resolves to that folder's index.ts. Everything else is refused, an unresolved path and a load
// no tool can follow among it.
function allowed(i: Import, sources: string[]) {
  if (i.spec === null) return false;
  if (isBuiltin(i.spec)) return i.spec.startsWith('node:');
  if (i.target === null) return i.resolved && bare(i.spec);
  const to = folderOf(i.target);
  const relativePath = i.spec.startsWith('.');
  if (to === i.from) return relativePath;
  if (i.spec === `#${to}`) return i.target === `${to}/index.ts`;
  return relativePath && testReach(i, i.target, sources);
}

// A test reaches tools/, which has no door, by path; an internals test reaches by path only the
// file it is named after.
function testReach(i: Import, target: string, sources: string[]) {
  if (i.from !== 'tests') return false;
  if (folderOf(target) === 'tools') return true;
  return i.file.startsWith('tests/internals/') && namedAfter(i.file, target, sources);
}

// classic.render.internals.spec.ts is named after classic/render.ts; measure.internals.spec.ts is
// named after measure.ts only while one file outside tests/ bears that name.
function namedAfter(test: string, target: string, sources: string[]) {
  const [name] = basename(test).split('.internals.');
  if (name === stemOf(target).split('/').join('.')) return true;
  const bearers = sources.filter(file => folderOf(file) !== 'tests');
  const named = bearers.filter(file => basename(stemOf(file)) === name);
  return named.length === 1 && named[0] === target;
}

const stemOf = (file: string) => (file.endsWith('.ts') ? file.slice(0, -'.ts'.length) : file);

// Each import of a module of Node outside the adapter and the folders that keep the repository.
function platformImports(imports: Import[]) {
  return imports
    .filter(i => MAINTAINER.has(i.from) === false && i.from !== ADAPTER)
    .filter(i => i.spec !== null && isBuiltin(i.spec))
    .map(i => `${i.file} imports ${i.spec}`);
}

// Each name of Node's process.getBuiltinModule outside the folders that keep the repository: it
// loads a module of Node with no import. The checker resolves every name that reaches it, so a
// call, an alias, .call, an argument, process['getBuiltinModule'] and a name taken out of process
// all count; a way through `any` or a computed name stays unseen.
function builtinLoads({ program, libraries }: Project, root: string) {
  const checker = program.getTypeChecker();
  return program.getRootFileNames().flatMap(path =>
    nodesOf(program.getSourceFile(path))
      .filter(node => nodeLoader(referenced(checker, node), libraries))
      .map(() => `${fileOf(root, path)} names process.getBuiltinModule`),
  );
}

// The symbol a name or a string in x['name'] stands for; a name taken out of an object, as in
// const { getBuiltinModule } = process, stands for the object's property.
function referenced(checker: ts.TypeChecker, node: ts.Node) {
  if (ts.isIdentifier(node) === false && ts.isStringLiteral(node) === false) return undefined;
  const element = node.parent;
  const taken = ts.isBindingElement(element) && element.name === node;
  if (taken && element.propertyName === undefined && ts.isObjectBindingPattern(element.parent)) {
    return checker.getTypeAtLocation(element.parent).getProperty(node.text);
  }
  return checker.getSymbolAtLocation(node);
}

// Whether a symbol is the getBuiltinModule of Node's types, wherever their package lies.
function nodeLoader(symbol: ts.Symbol | undefined, libraries: Map<string, string>) {
  return (symbol?.declarations ?? []).some(declaration => {
    const name = ts.getNameOfDeclaration(declaration);
    const file = declaration.getSourceFile().fileName;
    const named = name !== undefined && ts.isIdentifier(name) && name.text === 'getBuiltinModule';
    return named && libraries.get(file) === '@types/node';
  });
}

// Each name outside node/ that only Node's types declare and COMMON_GLOBALS does not open. bin/
// and the root count as code; tests/ and tools/ lie outside the program.
function nodeNamesOf({ program, libraries }: Project, root: string) {
  const checker = program.getTypeChecker();
  const open = openOf(checker);
  const found = program
    .getRootFileNames()
    .filter(path => folderOf(fileOf(root, path)) !== ADAPTER)
    .flatMap(path => namesOf(program.getSourceFile(path), checker))
    .filter(named => onlyNode(named.symbol, libraries))
    .filter(named => opened(checker, open, named.symbol) === false)
    .map(named => `${fileOf(root, named.path)} uses ${named.name}`);
  return [...new Set(found)];
}

type Named = { path: string; name: string; symbol: ts.Symbol | undefined };

// Every name of a file with the symbol the checker binds it to: each identifier, and the string of
// x['name'], so globalThis['process'] names process too.
function namesOf(source: ts.SourceFile | undefined, checker: ts.TypeChecker): Named[] {
  if (source === undefined) return [];
  return nodesOf(source).flatMap(node => {
    const name = nameOf(node);
    if (name === undefined) return [];
    return [{ path: source.fileName, name, symbol: referenced(checker, node) }];
  });
}

// The name a node gives: an identifier, or the string of x['name']; undefined for any other node.
function nameOf(node: ts.Node) {
  if (ts.isIdentifier(node)) return node.text;
  const member = ts.isStringLiteral(node) && ts.isElementAccessExpression(node.parent);
  return member ? node.text : undefined;
}

// A name exists only on Node when @types/node declares it, and neither TypeScript's lib nor the
// repository; the package of a file is read from its package.json, wherever the file lies.
function onlyNode(symbol: ts.Symbol | undefined, libraries: Map<string, string>) {
  const files = (symbol?.declarations ?? []).map(d => d.getSourceFile().fileName);
  if (files.length === 0) return false;
  return files.every(file => libraries.get(file) === '@types/node');
}

/**
 * What COMMON_GLOBALS opens: each global it names, and on the types of each, and of import.meta,
 * the `members` TypeScript's web lib declares there, or the one a dotted name gives.
 */
type Open = { globals: Set<ts.Symbol>; types: { type: ts.Type; members: Set<string> }[] };

// Each name of the list as the checker resolves it among the globals, with the members it opens;
// a name the program does not declare, such as WebAssembly without the DOM lib, opens nothing.
// The type of import.meta opens the members the web lib gives it too, though it is no global.
function openOf(checker: ts.TypeChecker): Open {
  const web = webChecker();
  const entries = COMMON_GLOBALS.flatMap(entry => {
    const [name = '', member] = entry.split('.');
    return openingOf(checker, web, name, member) ?? [];
  });
  const meta = openingOf(checker, web, IMPORT_META, undefined);
  const opening = meta === undefined ? entries : [...entries, meta];
  return {
    globals: new Set(entries.map(({ symbol }) => symbol)),
    types: opening.flatMap(({ symbol, members }) =>
      typesOf(checker, symbol).map(type => ({ type, members })),
    ),
  };
}

// A global of the program and the members it opens, all or the one `member` names: those the web
// lib declares on it, or, for a global of the list the web lib lacks, such as URLPattern, those its
// own types have, as no web reference exists to narrow them.
function openingOf(
  checker: ts.TypeChecker,
  web: ts.TypeChecker,
  name: string,
  member: string | undefined,
) {
  const symbol = checker.resolveName(name, undefined, MEANING, false);
  if (symbol === undefined) return undefined;
  const declared = web.resolveName(name, undefined, MEANING, false);
  const names =
    declared === undefined ? memberNamesOf(checker, symbol) : memberNamesOf(web, declared);
  const members = new Set(names.filter(each => member === undefined || each === member));
  return { symbol, members };
}

// The checker of TypeScript's web lib alone; its files declare no default lib beside them.
function webChecker() {
  const directory = dirname(ts.getDefaultLibFilePath({}));
  const files = WEB_LIB.map(name => join(directory, name));
  return ts.createProgram(files, { noEmit: true, types: [] }).getTypeChecker();
}

// The names of the members a checker's types of a global have.
function memberNamesOf(checker: ts.TypeChecker, symbol: ts.Symbol) {
  return typesOf(checker, symbol).flatMap(type => type.getProperties().map(each => each.name));
}

// The types whose members a global opens: the type it declares, the type of its value, and what
// its constructor makes, as new URL() makes the URL of node:url.
function typesOf(checker: ts.TypeChecker, symbol: ts.Symbol): ts.Type[] {
  const named = (symbol.flags & (ts.SymbolFlags.Class | ts.SymbolFlags.Interface)) !== 0;
  const declared = named ? [checker.getDeclaredTypeOfSymbol(symbol)] : [];
  const value =
    (symbol.flags & ts.SymbolFlags.Value) !== 0 ? [checker.getTypeOfSymbol(symbol)] : [];
  const made = value.flatMap(type => type.getConstructSignatures().map(s => s.getReturnType()));
  return [...declared, ...value, ...made];
}

// Whether the list opens a name: a global only when the list names it, even when it is read as a
// member, as in globalThis.process; any other name when a type the list opens has it as a member,
// declared there, and the web lib declares it on that global too, such as pathname of URL, but
// never one Node adds, such as eventLoopUtilization of performance.
function opened(checker: ts.TypeChecker, open: Open, symbol: ts.Symbol | undefined) {
  if (symbol === undefined) return false;
  const isGlobal = checker.resolveName(symbol.name, undefined, MEANING, false) === symbol;
  if (isGlobal) return open.globals.has(symbol);
  return open.types.some(
    ({ type, members }) =>
      members.has(symbol.name) && declares(type.getProperty(symbol.name), symbol),
  );
}

// Whether a member of a type is the symbol, by its declarations, as a member of a generic type is
// another symbol for each of its type arguments.
function declares(member: ts.Symbol | undefined, symbol: ts.Symbol) {
  const declarations = member?.declarations ?? [];
  return (symbol.declarations ?? []).every(declaration => declarations.includes(declaration));
}

// Every node below one, the node itself first.
function nodesOf(node: ts.Node | undefined, found: ts.Node[] = []) {
  if (node === undefined) return found;
  found.push(node);
  ts.forEachChild(node, child => {
    nodesOf(child, found);
  });
  return found;
}

// Each folder of code without the index.ts that #<folder> resolves to.
function withoutIndex(code: Code) {
  return codeFolders(code).filter(
    name => (code.files.get(name) ?? []).includes('index.ts') === false,
  );
}

// Each folder of code with more jobs than the rule allows.
function tooManyJobs(code: Code) {
  return codeFolders(code)
    .map(name => ({ name, jobs: jobsOf(code.files.get(name) ?? []) }))
    .filter(folder => folder.jobs.length > JOBS)
    .map(folder => `${folder.name}/ holds ${folder.jobs.length} jobs`);
}

// The part of each file name before its first dot, so all with.<option>.ts files are one job.
function jobsOf(files: string[]) {
  const jobs = new Set(files.map(file => file.split('.')[0] ?? ''));
  return [...jobs].filter(job => FIXED.has(job) === false);
}

// Each file named as a job, <job>.ts, that only one other file of its folder imports: a part,
// which the rule names <job>.<kind>.ts. The door stands for the callers outside; a test is none.
function partsNamedAsJobs(code: Code, imports: Import[]) {
  return codeFolders(code)
    .flatMap(folder => (code.files.get(folder) ?? []).map(file => `${folder}/${file}`))
    .filter(namedAsJob)
    .map(path => ({ path, importers: importersOf(imports, path) }))
    .filter(({ path, importers }) => partOf(path, importers))
    .map(({ path, importers }) => `${path} is imported only by ${importers.join(', ')}`);
}

function namedAsJob(path: string) {
  const [job, extension, ...rest] = basename(path).split('.');
  return extension === 'ts' && rest.length === 0 && FIXED.has(job ?? '') === false;
}

function importersOf(imports: Import[], path: string) {
  const importers = imports.filter(i => i.target === path && i.from !== 'tests');
  return [...new Set(importers.map(i => i.file))];
}

function partOf(path: string, importers: string[]) {
  const [importer] = importers;
  const beside = importer !== undefined && folderOf(importer) === folderOf(path);
  return importers.length === 1 && beside && basename(importer) !== 'index.ts';
}

// The program of the code users run: every file the checks read outside the folders that keep the
// repository, with the options of tsconfig.json, whatever its "include" names.
function programOf(code: Code, root: string): Project {
  const paths = sourcesOf(code, root)
    .filter(file => MAINTAINER.has(folderOf(file)) === false)
    .map(file => join(root, file));
  return projectOf(root, paths);
}

// The program of the files at the paths, with the options of tsconfig.json.
function projectOf(root: string, paths: string[]): Project {
  const program = ts.createProgram(paths, optionsOf(root));
  // the checker binds every file, which gives each node the parent read below
  program.getTypeChecker();
  return { program, libraries: librariesOf(root, program) };
}

function optionsOf(root: string) {
  const path = join(root, 'tsconfig.json');
  const { config } = ts.readConfigFile(path, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(config, ts.sys, root, undefined, path).options;
}

// The package of each library file of the program, wherever the file really lies. insideOf tells
// a library's file as it does for an import; TypeScript's own lib declares the language and is
// none.
function librariesOf(root: string, program: ts.Program) {
  const real = realpathSync(root);
  const paths = program
    .getSourceFiles()
    .filter(file => program.isSourceFileDefaultLibrary(file) === false)
    .map(file => file.fileName)
    .filter(path => insideOf(real, path) === null);
  return new Map(paths.map(path => [path, packageOf(dirname(path)) ?? path]));
}

// The name of the package a directory belongs to: the "name" of the nearest package.json at or
// above it that has one, such as zod for node_modules/zod/v4/core/.
function packageOf(directory: string): string | undefined {
  const name = nameIn(join(directory, 'package.json'));
  if (name !== undefined) return name;
  const parent = dirname(directory);
  return parent === directory ? undefined : packageOf(parent);
}

/** The part of a package.json that names its package; any other shape names none. */
const Manifest = z.object({ name: z.string() });

function nameIn(path: string) {
  const text = ts.sys.readFile(path);
  if (text === undefined) return undefined;
  const parsed = Manifest.safeParse(ts.parseConfigFileTextToJson(path, text).config);
  return parsed.success ? parsed.data.name : undefined;
}

// Each module-level constant of a folder of code outside its limits.ts and issues.ts.
function strayConstants(program: ts.Program, root: string) {
  const context = { program, changed: changedOf(program) };
  return program
    .getRootFileNames()
    .map(path => ({ path, file: fileOf(root, path) }))
    .filter(({ file }) => ['', 'bin'].includes(folderOf(file)) === false)
    .filter(({ file }) => ['limits.ts', 'issues.ts'].includes(basename(file)) === false)
    .flatMap(({ path, file }) => constantsOf(context, path).map(name => `${file} ${name}`));
}

// Each use of the function CODE names but a call that runs once, as the issues.ts of a folder of
// code loads, by its call or the expression it stands in. Such a call declares the folder's error
// codes; any other declares one outside it, and any other use, such as const make = code or a
// function that calls code(), lets any file declare one.
function strayCodes({ program }: Project, root: string) {
  const declaring = exportOf(program, root, CODE.library, CODE.name);
  if (declaring === undefined) return [];
  return program.getRootFileNames().flatMap(path => {
    const file = fileOf(root, path);
    return nodesOf(program.getSourceFile(path))
      .filter(node => usesValue(program, node, declaring))
      .map(node => ({ node, call: callOf(node) }))
      .filter(({ call }) => call === undefined || inIssues(file) === false || enclosed(call))
      .map(({ node, call }) => `${file} ${(call ?? referenceOf(node)).getText()}`);
  });
}

// The symbol a library exports under a name, past its aliases, as resolved from the root.
// undefined where the library or the name is missing.
function exportOf(program: ts.Program, root: string, library: string, name: string) {
  const checker = program.getTypeChecker();
  const options = program.getCompilerOptions();
  const from = join(root, 'package.json');
  const mode = ts.ModuleKind.ESNext;
  const resolved = ts.resolveModuleName(library, from, options, ts.sys, undefined, undefined, mode);
  const path = resolved.resolvedModule?.resolvedFileName;
  const source = path === undefined ? undefined : program.getSourceFile(path);
  const module = source === undefined ? undefined : checker.getSymbolAtLocation(source);
  const exported = module === undefined ? [] : checker.getExportsOfModule(module);
  const symbol = exported.find(found => found.name === name);
  return symbol === undefined ? undefined : aliasedOf(program, symbol);
}

// Whether a node uses the value of a symbol: a name, or the string of x['name'], that the checker
// resolves to it past every alias, so an import under another name counts too, and so does a name
// taken out of an object, as in const { code } = core. A name in an import or an export only
// passes it on, one in a type runs nothing, and the name of its declaration uses nothing.
function usesValue(program: ts.Program, node: ts.Node, symbol: ts.Symbol) {
  const name =
    ts.isIdentifier(node) ||
    (ts.isStringLiteral(node) && ts.isElementAccessExpression(node.parent));
  if (name === false || passedOn(node) || typed(node, node.getSourceFile())) return false;
  const checker = program.getTypeChecker();
  const found = ts.isShorthandPropertyAssignment(node.parent)
    ? valueSymbolOf(checker, node)
    : referenced(checker, node);
  const target = found === undefined ? undefined : aliasedOf(program, found);
  const declared = (target?.declarations ?? []).some(d => ts.getNameOfDeclaration(d) === node);
  return target === symbol && declared === false;
}

// Whether a name stands in an import or an export.
function passedOn(node: ts.Node) {
  const exported = ts.isExportAssignment(node.parent) && node.parent.expression === node;
  const declaration = ts.findAncestor(
    node,
    found =>
      ts.isImportDeclaration(found) ||
      ts.isImportEqualsDeclaration(found) ||
      ts.isExportDeclaration(found),
  );
  return exported || declaration !== undefined;
}

// The expression a name stands for: the name, or the member it names, as core.code or
// core['code'].
function referenceOf(node: ts.Node): ts.Node {
  const parent = node.parent;
  const member =
    (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
    (ts.isElementAccessExpression(parent) && parent.argumentExpression === node);
  return member ? parent : node;
}

// The call whose callee a name is, as in code('X') or core.code('X'); undefined for any other use.
function callOf(node: ts.Node) {
  const reference = referenceOf(node);
  const call = reference.parent;
  return ts.isCallExpression(call) && call.expression === reference ? call : undefined;
}

// Whether a function or a class encloses a call, which then runs each time it is called or made.
const enclosed = (call: ts.Node) =>
  ts.findAncestor(call.parent, node => ts.isFunctionLike(node) || ts.isClassLike(node)) !==
  undefined;

// Whether a file is the issues.ts of a folder of code, which the root and bin/ are not.
function inIssues(file: string) {
  const folder = folderOf(file);
  return ['', 'bin'].includes(folder) === false && file === `${folder}/issues.ts`;
}

/** The program, and the declaration of each binding the program changes after it. */
type Context = { program: ts.Program; changed: Set<ts.Node> };

// The names of a file's module-level bindings whose value is a constant.
function constantsOf(context: Context, path: string) {
  const source = context.program.getSourceFile(path);
  return (source?.statements ?? [])
    .flatMap(statement => bindingsOf(statement))
    .filter(binding => moduleConstant(context, binding, new Set()))
    .map(binding => (ts.isExportAssignment(binding) ? 'default' : binding.name.getText(source)));
}

// The module-level bindings of one statement: each declaration of a const, let or var, the value
// of export default, and an enum.
function bindingsOf(
  statement: ts.Statement,
): (ts.VariableDeclaration | ts.ExportAssignment | ts.EnumDeclaration)[] {
  if (ts.isVariableStatement(statement)) return [...statement.declarationList.declarations];
  if (ts.isExportAssignment(statement) && statement.isExportEquals !== true) return [statement];
  if (ts.isEnumDeclaration(statement)) return [statement];
  return [];
}

// A binding at the top of a file of the repository whose value is a constant, whatever its
// keyword: made only of literals, other constants and the pure built-ins, and never changed after
// it; an enum whose every member is one, and a member of such an enum by its own value. A value a
// function of oriko, a library or Node makes is none. `seen` holds the bindings on the way here,
// so a cycle ends as no constant.
function moduleConstant(context: Context, node: ts.Node, seen: Set<ts.Node>): boolean {
  if (seen.has(node) || own(context.program, node) === false) return false;
  if (declarationsIn(node).some(declaration => context.changed.has(declaration))) return false;
  const next = new Set(seen).add(node);
  if (ts.isExportAssignment(node)) return madeOfConstants(context, node.expression, next);
  if (ts.isEnumDeclaration(node)) {
    const members = node.members.every(member => moduleConstant(context, member, next));
    return ts.isSourceFile(node.parent) && members;
  }
  if (ts.isEnumMember(node)) {
    const value = node.initializer;
    const fixed = value === undefined || madeOfConstants(context, value, next);
    return ts.isSourceFile(node.parent.parent) && fixed;
  }
  if (ts.isVariableDeclaration(node) === false || node.initializer === undefined) return false;
  const list = node.parent;
  const topLevel = ts.isVariableStatement(list.parent) && ts.isSourceFile(list.parent.parent);
  const using = (list.flags & ts.NodeFlags.Using) !== 0;
  if (topLevel === false || using) return false;
  return madeOfConstants(context, node.initializer, next);
}

function own(program: ts.Program, node: ts.Node) {
  const source = node.getSourceFile();
  return source.isDeclarationFile === false && !program.isSourceFileFromExternalLibrary(source);
}

// The declarations one binding statement makes: itself, or each name a destructuring takes.
function declarationsIn(node: ts.Node): ts.Node[] {
  if (ts.isVariableDeclaration(node) === false || ts.isIdentifier(node.name)) return [node];
  return namesIn(node.name).map(name => name.parent);
}

function namesIn(name: ts.BindingName): ts.Identifier[] {
  if (ts.isIdentifier(name)) return [name];
  return name.elements.flatMap(element =>
    ts.isOmittedExpression(element) ? [] : namesIn(element.name),
  );
}

// The declaration of every binding the program changes after it, in any file it reads: written
// again, a member written or deleted, or a method called on it that changes the object.
function changedOf(program: ts.Program) {
  const checker = program.getTypeChecker();
  const changes = program
    .getRootFileNames()
    .flatMap(path => nodesOf(program.getSourceFile(path)))
    .flatMap(node => (ts.isIdentifier(node) ? changedBy(program, checker, node) : []));
  return new Set<ts.Node>(changes);
}

// The declarations a name changes: its own binding when the name is written, or the binding a
// member chain from the name changes. Through a namespace, as in core.LIST.push(1), that is the
// binding of the first member.
function changedBy(program: ts.Program, checker: ts.TypeChecker, node: ts.Identifier) {
  if (written(node)) return declarationsOf(program, valueSymbolOf(checker, node));
  const top = memberTop(node);
  if (top === node || throughMember(top) === false) return [];
  const first = memberOf(node.parent);
  const namespace = moduleOf(program, node) && first !== undefined;
  const changed = namespace
    ? checker.getSymbolAtLocation(first)
    : checker.getSymbolAtLocation(node);
  return declarationsOf(program, changed);
}

function declarationsOf(program: ts.Program, symbol: ts.Symbol | undefined): ts.Node[] {
  return symbol === undefined ? [] : (aliasedOf(program, symbol).declarations ?? []);
}

// The outermost member access a chain from one name reaches, such as V.items.push for V.
function memberTop(node: ts.Node): ts.Node {
  const parent = node.parent;
  const member = ts.isPropertyAccessExpression(parent) || ts.isElementAccessExpression(parent);
  return member && parent.expression === node ? memberTop(parent) : node;
}

// The member a property access names, or the string of x['name']; undefined for any other node.
function memberOf(node: ts.Node) {
  if (ts.isPropertyAccessExpression(node)) return node.name;
  const named = ts.isElementAccessExpression(node) && ts.isStringLiteral(node.argumentExpression);
  return named ? node.argumentExpression : undefined;
}

// Whether a member chain changes the object it starts from: it is written or deleted, or it
// calls a method that changes its object.
function throughMember(top: ts.Node) {
  const parent = top.parent;
  if (written(top) || ts.isDeleteExpression(parent)) return true;
  const method = memberOf(top)?.text ?? '';
  return ts.isCallExpression(parent) && parent.expression === top && MUTATING.has(method);
}

// The binding a name stands for; in { name } that is the variable, not the property.
function valueSymbolOf(checker: ts.TypeChecker, node: ts.Node) {
  const shorthand = ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node;
  if (shorthand) return checker.getShorthandAssignmentValueSymbol(node.parent);
  return checker.getSymbolAtLocation(node);
}

// Whether a name or a member stands where a value is written to it.
function written(node: ts.Node): boolean {
  const parent = node.parent;
  if (ts.isBinaryExpression(parent)) {
    return parent.left === node && assignment(parent.operatorToken.kind);
  }
  if (ts.isPrefixUnaryExpression(parent) || ts.isPostfixUnaryExpression(parent)) {
    const step = parent.operator;
    return step === ts.SyntaxKind.PlusPlusToken || step === ts.SyntaxKind.MinusMinusToken;
  }
  if (ts.isForInStatement(parent) || ts.isForOfStatement(parent)) {
    return parent.initializer === node;
  }
  if (ts.isPropertyAssignment(parent)) return parent.initializer === node && written(parent);
  return destructuring(parent) && written(parent);
}

// A node through which a destructuring assignment reaches the names it writes.
function destructuring(node: ts.Node) {
  const list = ts.isArrayLiteralExpression(node) || ts.isObjectLiteralExpression(node);
  const spread = ts.isSpreadElement(node) || ts.isSpreadAssignment(node);
  return (
    list || spread || ts.isShorthandPropertyAssignment(node) || ts.isParenthesizedExpression(node)
  );
}

const assignment = (kind: ts.SyntaxKind) =>
  kind >= ts.SyntaxKind.FirstAssignment && kind <= ts.SyntaxKind.LastAssignment;

// Whether an expression holds only literals, constants and pure built-ins of constants.
function madeOfConstants(context: Context, node: ts.Node, seen: Set<ts.Node>): boolean {
  const made = (part: ts.Node) => madeOfConstants(context, part, seen);
  const checker = context.program.getTypeChecker();
  if (LITERALS.has(node.kind) || readOnlyGlobal(context.program, node)) return true;
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return made(node.expression);
  if (ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) return made(node.expression);
  if (ts.isTypeAssertionExpression(node)) return made(node.expression);
  if (ts.isTypeOfExpression(node) || ts.isVoidExpression(node)) return made(node.expression);
  if (ts.isTaggedTemplateExpression(node)) {
    return PURE.has(builtInOf(context.program, node.tag) ?? '') && made(node.template);
  }
  if (ts.isSpreadElement(node) || ts.isSpreadAssignment(node)) return made(node.expression);
  if (ts.isPrefixUnaryExpression(node)) return made(node.operand);
  if (ts.isBinaryExpression(node)) {
    return assignment(node.operatorToken.kind) === false && made(node.left) && made(node.right);
  }
  if (ts.isConditionalExpression(node)) {
    return [node.condition, node.whenTrue, node.whenFalse].every(made);
  }
  if (ts.isTemplateExpression(node)) return node.templateSpans.every(span => made(span.expression));
  if (ts.isArrayLiteralExpression(node)) return node.elements.every(made);
  if (ts.isObjectLiteralExpression(node)) return node.properties.every(made);
  if (ts.isPropertyAssignment(node)) {
    const key = ts.isComputedPropertyName(node.name) ? made(node.name.expression) : true;
    return key && made(node.initializer);
  }
  if (ts.isShorthandPropertyAssignment(node)) {
    return declaredConstant(context, checker.getShorthandAssignmentValueSymbol(node), seen);
  }
  if (ts.isElementAccessExpression(node)) {
    return made(node.expression) && made(node.argumentExpression);
  }
  if (ts.isCallExpression(node) || ts.isNewExpression(node)) return pureCall(context, node, seen);
  if (ts.isPropertyAccessExpression(node)) return memberConstant(context, node, seen);
  if (ts.isIdentifier(node)) {
    return declaredConstant(context, checker.getSymbolAtLocation(node), seen);
  }
  return false;
}

// undefined, NaN or Infinity of the global object, never a binding of the same name.
function readOnlyGlobal(program: ts.Program, node: ts.Node) {
  if (ts.isIdentifier(node) === false || READ_ONLY_GLOBALS.has(node.text) === false) return false;
  const declarations = program.getTypeChecker().getSymbolAtLocation(node)?.declarations ?? [];
  return declarations.every(d => program.isSourceFileDefaultLibrary(d.getSourceFile()));
}

// A call of a pure built-in with at least one argument, each a constant. With none, a built-in
// makes a value of the moment, such as new Date(), or an empty container a file fills.
function pureCall(
  context: Context,
  node: ts.CallExpression | ts.NewExpression,
  seen: Set<ts.Node>,
) {
  const name = builtInOf(context.program, node.expression);
  const key = ts.isNewExpression(node) ? `new ${name}` : name;
  const values = node.arguments ?? [];
  const given = values.length > 0 && values.every(value => madeOfConstants(context, value, seen));
  return name !== undefined && PURE.has(key ?? '') && given;
}

// x.y is a constant when x is one, when x names a module and its export y is one, when y is a
// member of an enum that is one by its own value, as Size.S within Size, or when x.y is a pure
// built-in itself; never by what a member of any other object is declared as.
function memberConstant(context: Context, node: ts.PropertyAccessExpression, seen: Set<ts.Node>) {
  const { program } = context;
  if (madeOfConstants(context, node.expression, seen)) return true;
  if (PURE.has(builtInOf(program, node) ?? '')) return true;
  const member = program.getTypeChecker().getSymbolAtLocation(node.name);
  const enumMember = ((member?.flags ?? 0) & ts.SymbolFlags.EnumMember) !== 0;
  const declared = moduleOf(program, node.expression) || enumMember;
  return declared && declaredConstant(context, member, seen);
}

// The dotted name of a global of the language, such as Date or Math.max; undefined for any other
// expression, and for a name a binding of the repository or a library takes.
function builtInOf(program: ts.Program, node: ts.Expression): string | undefined {
  if (ts.isIdentifier(node)) return global(program, node) ? node.text : undefined;
  if (ts.isPropertyAccessExpression(node) === false) return undefined;
  const object = builtInOf(program, node.expression);
  return object === undefined ? undefined : `${object}.${node.name.text}`;
}

// A name TypeScript's own lib declares, and nothing but declaration files beside it, or one the
// checker declares itself, such as globalThis.
function global(program: ts.Program, node: ts.Identifier) {
  const symbol = program.getTypeChecker().getSymbolAtLocation(node);
  const declarations = symbol?.declarations ?? [];
  if (symbol !== undefined && declarations.length === 0) return true;
  const lib = declarations.some(d => program.isSourceFileDefaultLibrary(d.getSourceFile()));
  return lib && declarations.every(d => d.getSourceFile().isDeclarationFile);
}

// Whether an expression names a module, as `import * as core from '#core'` does.
function moduleOf(program: ts.Program, node: ts.Expression) {
  const symbol = ts.isIdentifier(node)
    ? program.getTypeChecker().getSymbolAtLocation(node)
    : undefined;
  const target = symbol === undefined ? undefined : aliasedOf(program, symbol);
  return target !== undefined && (target.flags & ts.SymbolFlags.Module) !== 0;
}

// A name of a constant: a binding of the repository whose value is a constant, reached through
// every import and re-export.
function declaredConstant(context: Context, symbol: ts.Symbol | undefined, seen: Set<ts.Node>) {
  const declarations = declarationsOf(context.program, symbol);
  const [declaration] = declarations;
  if (declarations.length !== 1 || declaration === undefined) return false;
  return moduleConstant(context, declaration, seen);
}

function aliasedOf(program: ts.Program, symbol: ts.Symbol) {
  const alias = (symbol.flags & ts.SymbolFlags.Alias) !== 0;
  return alias ? program.getTypeChecker().getAliasedSymbol(symbol) : symbol;
}

// The library an import names: its scope and name, such as @honeyglass/adx for its /test.
function libraryOf(spec: string) {
  const parts = spec.split('/');
  return (spec.startsWith('@') ? parts.slice(0, 2) : parts.slice(0, 1)).join('/');
}

// Each import of a library outside the folders that keep the repository.
function libraryImports(imports: Import[]) {
  const outside = imports.filter(
    (i): i is Import & { spec: string } => i.spec !== null && i.target === null && bare(i.spec),
  );
  const libraries = outside.filter(i => isBuiltin(i.spec) === false);
  return libraries.filter(i => MAINTAINER.has(i.from) === false);
}

// Each library that more than one file of a folder imports; zod in *.schema.ts files and
// @honeyglass/utils/ts are the exceptions of the rule.
function sharedLibraries(imports: Import[]) {
  const counted = libraryImports(imports).filter(i => exception(i) === false);
  const groups = Map.groupBy(counted, i => `${i.from}/ imports ${libraryOf(i.spec)} in`);
  return [...groups]
    .map(([group, found]) => ({ group, files: [...new Set(found.map(i => basename(i.file)))] }))
    .filter(({ files }) => files.length > 1)
    .map(({ group, files }) => `${group} ${files.join(', ')}`);
}

function exception(i: Import & { spec: string }) {
  const schema = libraryOf(i.spec) === 'zod' && i.file.endsWith('.schema.ts');
  return schema || i.spec === '@honeyglass/utils/ts';
}

// Each import of a library from a file that is no part of its kind, such as zod outside a schema.
function librariesOutsideParts(imports: Import[]) {
  return libraryImports(imports)
    .filter(i => partFor(libraryOf(i.spec), i.file) === false)
    .map(i => `${i.file} imports ${i.spec}`);
}

// Whether a file may take a library: always, unless the library enters through a part of one
// kind, such as zod through a <job>.schema.ts file.
function partFor(library: string, file: string) {
  const kind = LIBRARY_PARTS.get(library);
  return kind === undefined || file.endsWith(`.${kind}.ts`);
}

// Each import of adx past core/adx.ts, the one file that re-exports what the code uses of it.
function adxOutsideCore(imports: Import[]) {
  return libraryImports(imports)
    .filter(i => libraryOf(i.spec) === '@honeyglass/adx' && i.file !== 'core/adx.ts')
    .map(i => `${i.file} imports ${i.spec}`);
}

// Each library a file passes on by an export, types included, so its API would enter the files
// that import that one; only core/adx.ts may pass adx on, and the exports that lead through it. A
// part of a library's kind may pass on types of its library in a type alias or an interface.
function libraryExports(project: Project, root: string) {
  const checker = project.program.getTypeChecker();
  return project.program.getRootFileNames().flatMap(path => {
    const source = project.program.getSourceFile(path);
    const module = source === undefined ? undefined : checker.getSymbolAtLocation(source);
    const exports = module === undefined ? [] : checker.getExportsOfModule(module);
    const libraries = exports.flatMap(
      symbol => libraryOfName(project, root, symbol, new Set()) ?? [],
    );
    return [...new Set(libraries)].map(library => `${fileOf(root, path)} exports ${library}`);
  });
}

// The library a name passes on: the library it comes from, followed alias by alias, or the library
// any own declaration of it holds, a .d.ts file of the repository's included; none when the way
// leads through core/adx.ts. `seen` holds the declarations on the way, so a cycle ends.
function libraryOfName(
  project: Project,
  root: string,
  symbol: ts.Symbol | undefined,
  seen: Set<ts.Node>,
): string | undefined {
  const target = symbol === undefined ? undefined : followed(project, root, symbol);
  const declarations = target?.declarations ?? [];
  const library = libraryIn(project, declarations);
  if (library !== undefined) return library;
  return declarations
    .filter(declaration => seen.has(declaration) === false)
    .map(declaration => ownLibrary(project, root, declaration, new Set(seen).add(declaration)))
    .find(found => found !== undefined);
}

// A symbol followed alias by alias to its declaration; undefined when the way leads through
// core/adx.ts to a declaration of adx, the one library that file passes on, or nowhere.
function followed(project: Project, root: string, symbol: ts.Symbol): ts.Symbol | undefined {
  const way = wayOf(project.program, symbol);
  const target = way?.at(-1);
  const files = (way ?? []).flatMap(step =>
    (step.declarations ?? []).map(d => fileOf(root, d.getSourceFile().fileName)),
  );
  const adx = libraryIn(project, target?.declarations ?? []) === '@honeyglass/adx';
  return files.includes('core/adx.ts') && adx ? undefined : target;
}

// A symbol and each alias it leads through to its declaration; undefined where an alias leads
// nowhere.
function wayOf(program: ts.Program, symbol: ts.Symbol): ts.Symbol[] | undefined {
  if ((symbol.flags & ts.SymbolFlags.Alias) === 0) return [symbol];
  const next = program.getTypeChecker().getImmediateAliasedSymbol(symbol);
  const rest = next === undefined ? undefined : wayOf(program, next);
  return rest === undefined ? undefined : [symbol, ...rest];
}

// The library whose package holds the declarations; Node's own types are the platform's.
function libraryIn(project: Project, declarations: ts.Node[]) {
  const library = declarations
    .map(declaration => project.libraries.get(declaration.getSourceFile().fileName))
    .find(found => found !== undefined);
  return library === '@types/node' ? undefined : library;
}

// The library an own declaration passes on: anywhere in the types of an alias or an interface, as
// a type an interface extends, or in any other declaration as a value anywhere, as typeof a value
// anywhere, such as in the type of a variable or a signature, and as what a namespace exports. A
// declaration of the platform passes none.
function ownLibrary(project: Project, root: string, declaration: ts.Node, seen: Set<ts.Node>) {
  if (platformFile(project, declaration.getSourceFile())) return undefined;
  if (ts.isTypeAliasDeclaration(declaration)) {
    return libraryInType(project, root, declaration, seen);
  }
  if (ts.isInterfaceDeclaration(declaration)) {
    return (
      libraryExtended(project, root, declaration, seen) ??
      libraryInType(project, root, declaration, seen)
    );
  }
  return (
    libraryInValue(project, root, valueOf(declaration), seen) ??
    libraryQueried(project, root, wholeOf(declaration), seen) ??
    libraryInNamespace(project, root, declaration, seen)
  );
}

// The library typeof passes on anywhere in a declaration: a library value's type, which no part
// names as its own; a library type named in a signature stays the declaration's, as in
// isSchema(value: unknown, as: z.ZodType).
function libraryQueried(project: Project, root: string, node: ts.Node, seen: Set<ts.Node>) {
  const file = node.getSourceFile().fileName;
  return nodesOf(node)
    .filter(found => typeReferenceOf(found)?.type === false)
    .map(found => libraryNamed(project, root, found, file, seen))
    .find(library => library !== undefined);
}

// The whole declaration a name stands in: the variable or parameter a destructured name comes
// from, with its type, and any other declaration itself.
function wholeOf(declaration: ts.Node): ts.Node {
  return ts.isBindingElement(declaration)
    ? ts.walkUpBindingElementsAndPatterns(declaration)
    : declaration;
}

// The library what a namespace exports passes on, each export read as a name of its own.
function libraryInNamespace(
  project: Project,
  root: string,
  declaration: ts.Node,
  seen: Set<ts.Node>,
) {
  if (ts.isModuleDeclaration(declaration) === false) return undefined;
  const checker = project.program.getTypeChecker();
  const namespace = checker.getSymbolAtLocation(declaration.name);
  const exported = namespace === undefined ? [] : checker.getExportsOfModule(namespace);
  return exported
    .map(symbol => libraryOfName(project, root, symbol, seen))
    .find(library => library !== undefined);
}

// The library a type passes on, read at every depth with its type arguments and members: typeof a
// library value, a library type named anywhere, or what an own name it names passes on. In a part
// of a library, that library's types are the part's own, as z.ZodType or z.output<typeof Answer>
// in a *.schema.ts file, but typeof a value of it never is, as typeof z.
function libraryInType(project: Project, root: string, node: ts.Node, seen: Set<ts.Node>) {
  const file = node.getSourceFile().fileName;
  return nodesOf(node)
    .map(found => libraryNamed(project, root, found, file, seen))
    .find(library => library !== undefined);
}

// The library one type node of a file names, by the name it refers to; undefined for a node that
// refers to none.
function libraryNamed(
  project: Project,
  root: string,
  node: ts.Node,
  file: string,
  seen: Set<ts.Node>,
) {
  const reference = typeReferenceOf(node);
  if (reference === undefined) return undefined;
  const symbol = project.program.getTypeChecker().getSymbolAtLocation(reference.name);
  const target = symbol === undefined ? undefined : followed(project, root, symbol);
  const library = libraryIn(project, target?.declarations ?? []);
  if (library === undefined) return libraryOfName(project, root, symbol, seen);
  const translated = reference.type && LIBRARY_PARTS.has(library) && partFor(library, file);
  return translated ? undefined : library;
}

// The name a type node refers to, and whether it names a type rather than a value: a type
// reference, typeof, and import('…') with or without typeof.
function typeReferenceOf(node: ts.Node) {
  if (ts.isTypeReferenceNode(node)) return { name: lastOf(node.typeName), type: true };
  if (ts.isTypeQueryNode(node)) return { name: lastOf(node.exprName), type: false };
  if (ts.isImportTypeNode(node) === false) return undefined;
  const module = ts.isLiteralTypeNode(node.argument) ? node.argument.literal : node.argument;
  const name = node.qualifier === undefined ? module : lastOf(node.qualifier);
  return { name, type: node.isTypeOf === false };
}

// The part of an own declaration that holds its value: the initializer of a const, let or var,
// the whole value a destructured name comes from, the expression of export default, and any other
// declaration whole, such as a function with its body, a class with its members or a namespace.
function valueOf(declaration: ts.Node): ts.Node {
  if (ts.isVariableDeclaration(declaration)) return declaration.initializer ?? declaration;
  if (ts.isExportAssignment(declaration)) return declaration.expression;
  if (ts.isBindingElement(declaration)) return valueOf(declaration.parent.parent);
  return declaration;
}

// The library a name holds anywhere in an own value but as the callee of a call or new, as an
// operand an operator consumes, or as an argument of a call that answers no library: such as z in
// { z }, [z], () => z, a body or a member, or Document in class extends Document. z.object({})
// makes an own value, x instanceof z.ZodType a boolean, and label.replace(UNSAFE_RUN, ' ') a
// string.
function libraryInValue(project: Project, root: string, node: ts.Node, seen: Set<ts.Node>) {
  const checker = project.program.getTypeChecker();
  return (
    nodesOf(node)
      .filter(found => ts.isIdentifier(found) && valueName(found, node))
      .filter(found => callee(found) === false && consumed(found) === false)
      .map(found => ({
        found,
        library: libraryOfName(project, root, valueSymbolOf(checker, found), seen),
      }))
      // the result of a call is walked only for a name that leads to a library
      .find(({ found, library }) => library !== undefined && answeredOwn(project, found) === false)
      ?.library
  );
}

// Whether a name in a value stands for a value: not the name a node gives itself or its member,
// as in x.name, { name: 1 } or (name) => 1, not the key of a destructured member, as in
// ({ name: n }) => n, and not a name in a type. In { name } it is both.
function valueName(node: ts.Node, value: ts.Node) {
  const parent = node.parent;
  if (ts.isShorthandPropertyAssignment(parent)) return true;
  const named = 'name' in parent && parent.name === node;
  const key = ts.isBindingElement(parent) && parent.propertyName === node;
  return named === false && key === false && typed(node, value) === false;
}

// Whether a node stands in a type below the value it belongs to, such as z in x: z.ZodType; what
// a class extends is a value, though the compiler parses it as a type.
function typed(node: ts.Node, value: ts.Node): boolean {
  if (node === value || classExtends(node)) return false;
  return ts.isTypeNode(node) || typed(node.parent, value);
}

function classExtends(node: ts.Node) {
  const clause = node.parent;
  if (ts.isExpressionWithTypeArguments(node) === false || ts.isHeritageClause(clause) === false) {
    return false;
  }
  return clause.token === ts.SyntaxKind.ExtendsKeyword && ts.isClassLike(clause.parent);
}

// Whether a name and its members are the operand of an operator that yields a primitive, as in
// x instanceof z.ZodType or typeof z; only an assignment and the operators PASSING lists yield an
// operand itself.
function consumed(node: ts.Node) {
  const parent = memberTop(node).parent;
  if (ts.isBinaryExpression(parent)) {
    const kind = parent.operatorToken.kind;
    return PASSING.has(kind) === false && assignment(kind) === false;
  }
  const unary = ts.isPrefixUnaryExpression(parent) || ts.isPostfixUnaryExpression(parent);
  return unary || ts.isTypeOfExpression(parent) || ts.isVoidExpression(parent);
}

// Whether a name begins the callee of a call or new, as z in z.object({}).
function callee(node: ts.Node) {
  const top = memberTop(node);
  const parent = top.parent;
  return (ts.isCallExpression(parent) || ts.isNewExpression(parent)) && parent.expression === top;
}

// Whether a name and its members are an argument of a call or new whose result refers to no
// library, as UNSAFE_RUN in label.replace(UNSAFE_RUN, ' '): the call uses the library value, and
// what it answers is its own.
function answeredOwn(project: Project, node: ts.Node) {
  const argument = memberTop(node);
  const call = argument.parent;
  // the callee is filtered before, so a name a call holds is one of its arguments
  if (ts.isCallExpression(call) === false && ts.isNewExpression(call) === false) return false;
  const result = project.program.getTypeChecker().getTypeAtLocation(call);
  return refersToLibrary(project, result, new Set(), 0) === false;
}

// Whether a type refers to a library declaration, by its alias, its symbol or a type it is made
// of. A type the checker cannot decide counts as one, so a call that answers it stays refused;
// `seen` holds the types on the way, so a cycle ends.
function refersToLibrary(
  project: Project,
  type: ts.Type,
  seen: Set<ts.Type>,
  depth: number,
): boolean {
  if (seen.has(type)) return false;
  if (depth > TYPE_DEPTH || (type.flags & UNDECIDED) !== 0) return true;
  const symbols = [type.aliasSymbol, type.getSymbol()];
  if (symbols.some(symbol => libraryIn(project, symbol?.declarations ?? []) !== undefined)) {
    return true;
  }
  const next = new Set(seen).add(type);
  return partsOf(project, type).some(part => refersToLibrary(project, part, next, depth + 1));
}

// The types a type is made of: its type arguments, the members of a union or an intersection, the
// constraint of a type parameter, and for an object type of the code its signatures, index types,
// bases and properties. The platform's types are opened only to their type arguments.
function partsOf(project: Project, type: ts.Type): ts.Type[] {
  const checker = project.program.getTypeChecker();
  const references = isReference(type) ? checker.getTypeArguments(type) : [];
  const typeArguments = [...(type.aliasTypeArguments ?? []), ...references];
  if (type.isUnionOrIntersection()) return [...typeArguments, ...type.types];
  if ((type.flags & ts.TypeFlags.TypeParameter) !== 0) {
    return [checker.getBaseConstraintOfType(type) ?? checker.getUnknownType()];
  }
  const object = (type.flags & ts.TypeFlags.Object) !== 0;
  const own = object && platform(project, type.aliasSymbol ?? type.getSymbol()) === false;
  return own ? [...typeArguments, ...membersOf(project, type)] : typeArguments;
}

// A generic type with its type arguments, such as Promise<typeof z>.
function isReference(type: ts.Type): type is ts.TypeReference {
  const flags = 'objectFlags' in type ? type.objectFlags : 0;
  return typeof flags === 'number' && (flags & ts.ObjectFlags.Reference) !== 0;
}

// The types an object type holds: what its signatures take and answer, its index types, its bases
// and its properties.
function membersOf(project: Project, type: ts.Type) {
  const checker = project.program.getTypeChecker();
  const signatures = [...type.getCallSignatures(), ...type.getConstructSignatures()];
  const parameters = signatures.flatMap(signature =>
    signature.getParameters().map(parameter => checker.getTypeOfSymbol(parameter)),
  );
  const results = signatures.map(signature => signature.getReturnType());
  const indexes = checker.getIndexInfosOfType(type).map(info => info.type);
  const bases = type.isClassOrInterface() ? checker.getBaseTypes(type) : [];
  const properties = checker.getPropertiesOfType(type).map(p => checker.getTypeOfSymbol(p));
  return [...parameters, ...results, ...indexes, ...bases, ...properties];
}

// Whether a symbol is the platform's: TypeScript's lib or Node's types declare it.
function platform(project: Project, symbol: ts.Symbol | undefined) {
  const files = (symbol?.declarations ?? []).map(declaration => declaration.getSourceFile());
  return files.length > 0 && files.every(file => platformFile(project, file));
}

const platformFile = (project: Project, file: ts.SourceFile) =>
  project.program.isSourceFileDefaultLibrary(file) ||
  project.libraries.get(file.fileName) === '@types/node';

// The library whose type an interface extends.
function libraryExtended(
  project: Project,
  root: string,
  node: ts.InterfaceDeclaration,
  seen: Set<ts.Node>,
) {
  const checker = project.program.getTypeChecker();
  return (node.heritageClauses ?? [])
    .flatMap(clause => clause.types)
    .map(type =>
      libraryOfName(project, root, checker.getSymbolAtLocation(lastOf(type.expression)), seen),
    )
    .find(found => found !== undefined);
}

// The last name of a dotted name, such as IRunOptions in docx.IRunOptions.
function lastOf(node: ts.Node): ts.Node {
  if (ts.isQualifiedName(node)) return node.right;
  if (ts.isPropertyAccessExpression(node)) return node.name;
  return node;
}

// An empty file for each letter of jobs, each a job of its own.
function jobFiles(folder: string, jobs: string) {
  return Object.fromEntries([...jobs].map(job => [`${folder}/${job}.ts`, 'export {};\n']));
}

// A library in the tree's node_modules/, whose declarations answer every path into it.
function library(name: string, declarations: string) {
  const exports = { '.': { types: './index.d.ts' }, './*': { types: './index.d.ts' } };
  return {
    [`node_modules/${name}/package.json`]: JSON.stringify({ name, type: 'module', exports }),
    [`node_modules/${name}/index.d.ts`]: declarations,
  };
}

const code = codeOf(ROOT);
const imports = importsOf(code, ROOT);
const project = programOf(code, ROOT);

test('reads every import of the repository', () => {
  assert.deepEqual(code.issues, []);
});

test('every module file is a .ts file, which the checks read', () => {
  assert.deepEqual(unreadModules(code, ROOT), []);
});

test('a feature imports only core and itself', () => {
  const found = features(code).flatMap(name => crossings(imports, name, new Set(['core', name])));
  assert.deepEqual(found, []);
});

test('core imports only core', () => {
  assert.deepEqual(crossings(imports, 'core', new Set(['core'])), []);
});

test('only tests import from tools', () => {
  assert.deepEqual(toolImports(code), []);
});

test('a file imports its own folder by relative path, and any other only as #<folder>', () => {
  assert.deepEqual(disallowedImports(imports, sourcesOf(code, ROOT)), []);
});

test('only node/, tests and tools import a module of Node, and only tests and tools load one', () => {
  assert.deepEqual(platformImports(imports), []);
  assert.deepEqual(builtinLoads(project, ROOT), []);
});

test('only node/, tests and tools use a name that only Node has, but a common global and its members', () => {
  assert.deepEqual(nodeNamesOf(project, ROOT), []);
});

test('every folder of code has an index.ts', () => {
  assert.deepEqual(withoutIndex(code), []);
});

test('every folder of code holds at most 15 jobs', () => {
  assert.deepEqual(tooManyJobs(code), []);
});

test('no file named as a job is a part that only one file beside it imports', () => {
  assert.deepEqual(partsNamedAsJobs(code, imports), []);
});

test('every module-level constant stands in limits.ts or issues.ts', () => {
  assert.deepEqual(strayConstants(project.program, ROOT), []);
});

test('only the issues.ts of a folder calls code(), and no file uses it otherwise', () => {
  assert.notEqual(exportOf(project.program, ROOT, CODE.library, CODE.name), undefined);
  assert.deepEqual(strayCodes(project, ROOT), []);
});

test('a library enters a folder through one file, zod a schema, and adx core/adx.ts', () => {
  assert.deepEqual(sharedLibraries(imports), []);
  assert.deepEqual(librariesOutsideParts(imports), []);
  assert.deepEqual(adxOutsideCore(imports), []);
  assert.deepEqual(libraryExports(project, ROOT), []);
});

test('names a feature that imports or requires another feature, and counts a new folder as a feature', () => {
  const root = repository({
    ...CONFIG,
    'core/index.ts': 'export const w = 1;\n',
    'core/errors.ts': 'export const x = 1;\n',
    'classic/index.ts': "export * from './render.ts';\n",
    'classic/render.ts':
      "import { x } from '../core/errors.ts';\nimport { w } from '#core';\nexport const y = 1;\n",
    'brand-new/a.ts': "import { y } from '../classic/render.ts';\n",
    'brand-new/b.ts': "import { y } from '#classic';\n",
    ...library(
      'lookalike',
      'export interface Require {\n  (id: string): unknown;\n}\nexport declare const take: Require;\n',
    ),
    'node/load.ts': [
      "import { take } from 'lookalike';",
      "take('../brand-new/b.ts');",
      "import { createRequire } from 'node:module';",
      "createRequire(import.meta.url)('../classic/render.ts');",
      "require('#classic');",
      "module.require('../brand-new/a.ts');",
      "require('#core');",
      'const load = createRequire(import.meta.url);',
      'load(name);',
    ].join('\n'),
  });
  const found = codeOf(root);
  const imports = importsOf(found, root);
  rmSync(root, { recursive: true });
  assert.deepEqual(features(found), ['brand-new', 'classic', 'node']);
  assert.deepEqual(crossings(imports, 'brand-new', new Set(['core', 'brand-new'])), [
    'brand-new/a.ts imports ../classic/render.ts',
    'brand-new/b.ts imports #classic',
  ]);
  assert.deepEqual(crossings(imports, 'classic', new Set(['core', 'classic'])), []);
  // Node's require loads a module under any name, from createRequire(), as the global and as a
  // method of module; kept in a binding or called with no literal, no tool can follow it. A Require
  // another package declares is no load
  assert.deepEqual(crossings(imports, 'node', new Set(['core', 'node'])), [
    'node/load.ts imports ../classic/render.ts',
    'node/load.ts imports #classic',
    'node/load.ts imports ../brand-new/a.ts',
  ]);
  assert.deepEqual(
    imports.filter(i => i.spec === null).map(i => i.file),
    ['node/load.ts', 'node/load.ts'],
  );
});

test('names the cli when it imports a maintainer tool', () => {
  const root = repository({ 'cli/oriko.ts': "import { readmes } from '../tools/readmes/x.ts';\n" });
  assert.deepEqual(toolImports(codeOf(root)), ['cli/oriko.ts imports ../tools/readmes/x.ts']);
  rmSync(root, { recursive: true });
});

test('sees every import form, and names an import() it cannot follow and a # that is no folder', () => {
  const root = repository({
    'core/index.ts': 'export const c = 1;\n',
    'a/a.ts': [
      "import type { T } from '../core/types.ts';",
      'export * from "../core/x.ts";',
      "import '../side/effect.ts';",
      "const lazy = await import('../lazy/load.ts');",
      "type U = import('../types/t.ts').T;",
      "import { c } from '#core';",
      'const named = await import(lazy.name);',
      "import '#nope';",
      "import '#core/x.ts';",
    ].join('\n'),
  });
  const found = codeOf(root);
  assert.deepEqual(
    found.edges.map(edge => edge.target),
    ['core/types.ts', 'core/x.ts', 'side/effect.ts', 'lazy/load.ts', 'types/t.ts', 'core/index.ts'],
  );
  assert.deepEqual(
    found.issues.map(issue => [issue.code, issue.path]),
    [
      ['DYNAMIC_IMPORT', 'a/a.ts'],
      ['NO_FOLDER', 'a/a.ts'],
      ['NO_FOLDER', 'a/a.ts'],
    ],
  );
  rmSync(root, { recursive: true });
});

test('names each module file of another kind than .ts, at the root and in every folder', () => {
  const root = repository({
    'eslint.config.js': 'export default [];\n',
    'setup.ts': 'export {};\n',
    'README.md': '# root\n',
    'classic/a.ts': 'export {};\n',
    'classic/types.d.ts': 'export {};\n',
    'classic/w.d.mts': 'export {};\n',
    'classic/v.d.cts': 'export {};\n',
    'classic/data.json': '{}\n',
    'classic/x.mts': "import '../profile/y.ts';\n",
    'classic/y.cts': 'export {};\n',
    'classic/z.js': "import 'node:fs';\n",
    'tests/a.cjs': 'module.exports = {};\n',
    'tools/t.mjs': "import '../core/x.ts';\n",
  });
  // a link counts as a file by its own name, at the root and in a folder
  symlinkSync('setup.ts', join(root, 'linked.mjs'));
  symlinkSync('a.ts', join(root, 'classic/linked.js'));
  const found = codeOf(root);
  const unread = unreadModules(found, root);
  rmSync(root, { recursive: true });
  assert.deepEqual(unread, [
    'eslint.config.js',
    'linked.mjs',
    'classic/linked.js',
    'classic/x.mts',
    'classic/y.cts',
    'classic/z.js',
    'tests/a.cjs',
    'tools/t.mjs',
  ]);
});

// The "imports" of this package put a key before `#*` that sends #core past its door, and a
// second key that reaches every file of core/.
test('names each import the list does not allow, and reads no import in a doc comment', () => {
  const root = repository({
    ...CONFIG,
    ...library('zod', 'export declare const z: unknown;\n'),
    'package.json': JSON.stringify({
      type: 'module',
      imports: { '#core': './core/check.ts', '#core/*': './core/*.ts', '#*': './*/index.ts' },
    }),
    'setup.ts': "import '#list';\nimport './list/paged.ts';\nimport './other.ts';\n",
    'other.ts': 'export {};\n',
    'cli/index.ts': 'export {};\n',
    'cli/paged.ts': "import 'linked';\n",
    'core/index.ts':
      "/**\n * @example import { answer } from '#core';\n */\nexport * from './answer.ts';\n",
    'core/answer.ts': "import './check.ts';\nimport '#core';\nexport const answer = 1;\n",
    'core/check.ts': 'export const check = 1;\n',
    'list/index.ts': "export * from './paged.ts';\n",
    'list/paged.ts': [
      "import './index.ts';",
      "import '#cli';",
      "import 'zod';",
      "import 'node:fs';",
      "import 'path';",
      "import 'nonexistent-lib';",
      "import '#core';",
      "import '../core/answer.ts';",
      "import '#core/answer';",
      "import './link/check.ts';",
      "import '../setup.ts';",
      "import '#nope';",
      "import './missing.ts';",
      "import '#assets';",
    ].join('\n'),
    'list/typed.ts': "import type { answer } from '../core/answer.ts';\n",
    'list/exported.ts': "export { answer } from '../core/answer.ts';\n",
    'list/lazy.ts': "const answer = await import('../core/answer.ts');\n",
    'assets/logo.svg': '<svg/>\n',
    'tests/api/list.api.spec.ts':
      "import '#list';\nimport '../utils/x.ts';\nimport '../../list/paged.ts';\n",
    'tests/utils/x.ts': 'export {};\n',
    'tests/api/tool.api.spec.ts': "import '../../tools/t.ts';\n",
    'tests/api/load.api.spec.ts': [
      "import { createRequire } from 'node:module';",
      'const require = createRequire(import.meta.url);',
      "require('../../list/paged.ts');",
      "require('../utils/x.ts');",
    ].join('\n'),
    'tests/internals/paged.internals.spec.ts':
      "import '../../list/paged.ts';\nimport '../../core/answer.ts';\n",
    'tests/internals/list.paged.internals.spec.ts':
      "import '../../list/paged.ts';\nimport '../../cli/paged.ts';\n",
    'tests/internals/answer.internals.spec.ts': "import '../../core/answer.ts';\n",
    'tools/t.ts': "import '../core/answer.ts';\n",
    'node_modules/linked/package.json': JSON.stringify({ name: 'linked', types: 'index.d.ts' }),
  });
  // a linked folder leads into core/, a link in node_modules/ leads the library linked into list/,
  // and an absolute path names the temporary root, so they are made once repository() made the
  // root
  symlinkSync('../core', join(root, 'list/link'));
  symlinkSync('../../list/paged.ts', join(root, 'node_modules/linked/index.d.ts'));
  const absolute = join(root, 'core/answer.ts');
  writeFileSync(
    join(root, 'list/paths.ts'),
    `import '${absolute}';\nimport 'file://${absolute}';\n`,
  );
  const found = codeOf(root);
  const disallowed = disallowedImports(importsOf(found, root), sourcesOf(found, root));
  rmSync(root, { recursive: true });
  assert.deepEqual(disallowed, [
    'setup.ts imports ./list/paged.ts',
    'cli/paged.ts imports linked',
    'core/answer.ts imports #core',
    'list/exported.ts imports ../core/answer.ts',
    'list/lazy.ts imports ../core/answer.ts',
    'list/paged.ts imports path',
    'list/paged.ts imports nonexistent-lib',
    'list/paged.ts imports #core',
    'list/paged.ts imports ../core/answer.ts',
    'list/paged.ts imports #core/answer',
    'list/paged.ts imports ./link/check.ts',
    'list/paged.ts imports ../setup.ts',
    'list/paged.ts imports #nope',
    'list/paged.ts imports ./missing.ts',
    'list/paged.ts imports #assets',
    `list/paths.ts imports ${absolute}`,
    `list/paths.ts imports file://${absolute}`,
    'list/typed.ts imports ../core/answer.ts',
    'tests/api/list.api.spec.ts imports ../../list/paged.ts',
    'tests/api/load.api.spec.ts imports null',
    'tests/api/load.api.spec.ts imports ../../list/paged.ts',
    'tests/internals/list.paged.internals.spec.ts imports ../../cli/paged.ts',
    'tests/internals/paged.internals.spec.ts imports ../../list/paged.ts',
    'tests/internals/paged.internals.spec.ts imports ../../core/answer.ts',
    'tools/t.ts imports ../core/answer.ts',
  ]);
});

test('names each import of a module of Node outside node/, tests and tools, and each load outside tests and tools', () => {
  const root = repository({
    ...CONFIG,
    'setup.ts': "import { readFileSync } from 'node:fs';\n",
    'bin/oriko.ts': "import { argv } from 'node:process';\n",
    'node/platform.ts': "export { platform } from 'node:process';\n",
    'node/load.ts': "const os = process.getBuiltinModule('node:os');\n",
    'core/env.ts': [
      "import { readFile } from 'node:fs/promises';",
      "import { join } from 'path';",
      "const os = await import('node:os');",
    ].join('\n'),
    'core/doc.ts': "/**\n * @example import { readFile } from 'node:fs';\n */\nexport {};\n",
    'core/alias.ts': [
      'const g: (id: string) => unknown = process.getBuiltinModule;',
      "process.getBuiltinModule.call(process, 'node:os');",
      "Reflect.apply(process.getBuiltinModule, process, ['node:path']);",
    ].join('\n'),
    'core/load.ts': [
      "const fs = process.getBuiltinModule('node:fs');",
      "const os = globalThis.process['getBuiltinModule']('node:os');",
      'const { getBuiltinModule } = process;',
      "const path = getBuiltinModule('node:path');",
    ].join('\n'),
    'tests/api/a.api.spec.ts': "import { test } from 'node:test';\n",
    'tools/t.ts': "import { readFileSync } from 'node:fs';\nprocess.getBuiltinModule('node:os');\n",
  });
  // a file of the code that is a link to a file outside the repository is read by its own name
  const outside = repository({ 'far.ts': "import { readFileSync } from 'node:fs';\n" });
  symlinkSync(join(outside, 'far.ts'), join(root, 'core/linked.ts'));
  const found = codeOf(root);
  const platform = platformImports(importsOf(found, root));
  const loads = builtinLoads(programOf(found, root), root);
  rmSync(root, { recursive: true });
  rmSync(outside, { recursive: true });
  assert.deepEqual(platform, [
    'setup.ts imports node:fs',
    'bin/oriko.ts imports node:process',
    'core/env.ts imports node:fs/promises',
    'core/env.ts imports path',
    'core/env.ts imports node:os',
    'core/linked.ts imports node:fs',
  ]);
  assert.deepEqual(loads, [
    'core/alias.ts names process.getBuiltinModule',
    'core/alias.ts names process.getBuiltinModule',
    'core/alias.ts names process.getBuiltinModule',
    'core/load.ts names process.getBuiltinModule',
    'core/load.ts names process.getBuiltinModule',
    'core/load.ts names process.getBuiltinModule',
    'node/load.ts names process.getBuiltinModule',
  ]);
});

// The tree's lib holds no DOM, so the list decides; oriko's lib holds the DOM, which declares the
// web's globals itself.
test('names each name only Node has outside node/, but a common global and its members', () => {
  const root = repository({
    ...CONFIG,
    'tsconfig.json': JSON.stringify({
      compilerOptions: {
        module: 'nodenext',
        allowImportingTsExtensions: true,
        noEmit: true,
        lib: ['es2024'],
        types: ['node'],
        typeRoots: [TYPE_ROOTS],
      },
    }),
    'setup.ts': 'export const argv = process.argv;\n',
    'bin/oriko.ts': 'process.exitCode = 1;\n',
    'node/platform.ts':
      'export const cwd = process.cwd();\nexport const bytes = Buffer.from([]);\n',
    'core/env.ts': 'export const home = process.env.HOME;\nexport const max = Math.max(1, 2);\n',
    'core/hidden.ts': "const p = globalThis['process'];\n",
    'core/taken.ts': 'const { process } = globalThis;\n',
    'core/typed.ts': 'export type Bytes = Buffer;\nexport type Wait = NodeJS.Timeout;\n',
    'core/web.ts': [
      "const path = new URL('x').pathname;",
      'const signal: AbortSignal = AbortSignal.timeout(1);',
      "signal.addEventListener('abort', () => {});",
      "const digest = crypto.subtle.digest('SHA-256', new Uint8Array());",
      'console.log(signal.aborted, navigator.userAgent, navigator.platform, globalThis.URL);',
      'const timer = setTimeout(() => {}, 1).unref();',
      'const bytes = Buffer.from(path);',
      "const hex = bytes.toString('hex');",
      'const meta: ImportMeta = import.meta;',
      'const here = [__dirname, import.meta.dirname, import.meta.filename, import.meta.main];',
      "const near = [new URL('x', import.meta.url), import.meta.resolve('./x.ts')];",
      "new URLPattern({ pathname: '/x' }).test('x');",
      'const timing = [performance.now(), performance.nodeTiming, performance.eventLoopUtilization()];',
      'const logger = console.Console;',
      "new MessageChannel().port1.on('message', () => {});",
      'const later = setTimeout.__promisify__;',
    ].join('\n'),
    'tests/a.api.spec.ts': 'process.exit(1);\n',
    'tools/t.ts': "const bytes = Buffer.from('x');\n",
  });
  const names = nodeNamesOf(programOf(codeOf(root), root), root);
  rmSync(root, { recursive: true });
  // a name counts in each form that reaches it: a member, a string in x['name'], a name taken out
  // of an object, and a name in a type. A common global passes, read through globalThis too, and so
  // does a member of its types that TypeScript's web lib declares on it, as pathname of what
  // new URL() makes or now of performance, and of import.meta, as url; a member Node adds, as
  // nodeTiming of performance or dirname of import.meta, one a dotted name of the list leaves out,
  // as navigator.platform, and a member of what a common global answers, as unref of a timer, do
  // not, nor does a member Node declares under the name of a web member, as toString of a Buffer.
  // URLPattern, which the web lib lacks, opens the members Node's types give it, and a name
  // TypeScript's lib declares too, as ImportMeta, is no name only Node has. node/, the tests and
  // tools/ use Node as they need; bin/ and the root do not
  assert.deepEqual(names, [
    'setup.ts uses process',
    'setup.ts uses argv',
    'bin/oriko.ts uses process',
    'bin/oriko.ts uses exitCode',
    'core/env.ts uses process',
    'core/env.ts uses env',
    'core/hidden.ts uses process',
    'core/taken.ts uses process',
    'core/typed.ts uses Buffer',
    'core/typed.ts uses NodeJS',
    'core/typed.ts uses Timeout',
    'core/web.ts uses platform',
    'core/web.ts uses unref',
    'core/web.ts uses Buffer',
    'core/web.ts uses from',
    'core/web.ts uses toString',
    'core/web.ts uses __dirname',
    'core/web.ts uses dirname',
    'core/web.ts uses filename',
    'core/web.ts uses main',
    'core/web.ts uses nodeTiming',
    'core/web.ts uses eventLoopUtilization',
    'core/web.ts uses Console',
    'core/web.ts uses on',
    'core/web.ts uses __promisify__',
  ]);
  // @types/node from a checkout outside the repository, as pnpm link puts it, lies below no
  // node_modules/: its package.json names it, for this check and for the one of getBuiltinModule
  const types = repository({
    'node/package.json': JSON.stringify({ name: '@types/node', types: 'index.d.ts' }),
    'node/index.d.ts':
      'declare var process: { argv: string[]; getBuiltinModule(id: string): unknown };\n',
  });
  const linked = repository({
    'tsconfig.json': JSON.stringify({
      compilerOptions: { module: 'nodenext', noEmit: true, types: ['node'], typeRoots: [types] },
    }),
    'core/argv.ts': "export const argv = process.argv;\nprocess.getBuiltinModule('node:fs');\n",
  });
  const linkedProject = programOf(codeOf(linked), linked);
  const linkedNames = nodeNamesOf(linkedProject, linked);
  const loads = builtinLoads(linkedProject, linked);
  rmSync(linked, { recursive: true });
  rmSync(types, { recursive: true });
  assert.deepEqual(linkedNames, [
    'core/argv.ts uses process',
    'core/argv.ts uses argv',
    'core/argv.ts uses getBuiltinModule',
  ]);
  assert.deepEqual(loads, ['core/argv.ts names process.getBuiltinModule']);
});

test('names each folder of code without index.ts', () => {
  const root = repository({
    'bin/oriko.ts': "import '#cli';\n",
    'cli/index.ts': "export * from './oriko.ts';\n",
    'cli/oriko.ts': 'export {};\n',
    'core/load.ts': 'export {};\n',
    'docs/cli.md': '# cli\n',
    'tests/api/a.api.spec.ts': 'export {};\n',
    'tools/t.ts': 'export {};\n',
  });
  const found = codeOf(root);
  rmSync(root, { recursive: true });
  assert.deepEqual(withoutIndex(found), ['core']);
});

test('names a folder over 15 jobs, and counts all with.<option>.ts files as one job', () => {
  const root = repository({
    ...jobFiles('full', 'abcdefghijklmn'),
    'full/a.schema.ts': 'export {};\n',
    'full/with.x.ts': 'export {};\n',
    'full/with.y.ts': 'export {};\n',
    'full/index.ts': 'export {};\n',
    'full/issues.ts': 'export {};\n',
    'full/limits.ts': 'export {};\n',
    ...jobFiles('over', 'abcdefghijklmnop'),
    ...jobFiles('tests', 'abcdefghijklmnopqrst'),
  });
  const found = codeOf(root);
  rmSync(root, { recursive: true });
  assert.deepEqual(tooManyJobs(found), ['over/ holds 16 jobs']);
});

test('names a file named as a job that only one file beside it imports', () => {
  const root = repository({
    ...CONFIG,
    'cli/oriko.ts': "import { read } from '#read';\n",
    'read/index.ts': "export { read } from './documents.ts';\nexport { web } from './web.ts';\n",
    'read/documents.ts': [
      "import { clean } from './clean.ts';",
      "import type { Kind } from './text.ts';",
      "import { Document } from './documents.schema.ts';",
      "import * as issue from './issues.ts';",
      "import { web } from './web.ts';",
    ].join('\n'),
    'read/clean.ts': 'export const clean = (text: string) => text;\n',
    'read/text.ts': 'export type Kind = string;\n',
    'read/sources.ts': "import type { Kind } from './text.ts';\n",
    'read/documents.schema.ts': 'export const Document = 1;\n',
    'read/issues.ts': 'export {};\n',
    'read/web.ts': 'export const web = 1;\n',
    'tests/internals/clean.internals.spec.ts': "import { clean } from '../../read/clean.ts';\n",
  });
  const found = codeOf(root);
  const parts = partsNamedAsJobs(found, importsOf(found, root));
  rmSync(root, { recursive: true });
  assert.deepEqual(parts, ['read/clean.ts is imported only by read/documents.ts']);
});

test('names each constant outside limits.ts and issues.ts by its value, whatever its keyword', () => {
  const root = repository({
    ...CONFIG,
    'core/index.ts': "export { WIDTH } from './limits.ts';\nexport * from './load.ts';\n",
    'core/limits.ts': 'export const WIDTH = 10;\n',
    'core/issues.ts': "export const CODE = 'X';\n",
    'core/load.ts': "export const load = () => ['a'];\n",
    'classic/render.ts': [
      "import * as core from '#core';",
      "import { WIDTH, load } from '#core';",
      "import * as other from './other.ts';",
      "import { TOLD } from './other.ts';",
      'const NAME = `cv-${WIDTH}`;',
      'export const GAP = -WIDTH / 2;',
      "const KINDS = new Set(['a', 'b']);",
      "const EPOCH = new Date('2000-01-01T00:00:00Z');",
      'const SIZES = { [NAME]: 1, ...{ big: WIDTH }, GAP } as const;',
      "const ROLE = WIDTH > 1 ? 'wide' : 'narrow';",
      'const HALF = core.WIDTH / 2;',
      'const LETTERS = NAME.length;',
      'export var VAR = 10;',
      'export let LET = <number>20;',
      'const KIND = typeof VAR;',
      'let COUNTER = 0;',
      'var TOTAL = 0;',
      'export const TOP = Math.max(10, WIDTH);',
      'const FROZEN = Object.freeze({ a: 1 });',
      'const DAY = new Date(Date.UTC(2020, 0, 1));',
      'const CIRCLE = Math.PI * 2;',
      'const NOTHING = undefined;',
      'const WRITES = [undefined, false];',
      'const ENDLESS = -Infinity;',
      'const UNSET = NaN;',
      "const TABLE = new Map([['a', 1]]);",
      'const PATTERN = String.raw`cv-${NAME}`;',
      'const NONE = void 0;',
      'const BIGGEST = Number.MAX_SAFE_INTEGER;',
      'const ABSENT = globalThis.undefined;',
      'enum Mode { Fast, Slow }',
      'enum Size { S = 1, M = S * 2, L = Size.M * 2 }',
      'const LARGE = Size.L;',
      'const NOW = Date.now();',
      'const TODAY = new Date();',
      'const EMPTY = new Set();',
      'const CALLED = void load();',
      'enum Moment { Now = Date.now() }',
      'const RANDOM = Math.random();',
      'const PICK = Math.random;',
      'const ID = crypto.randomUUID();',
      'const COUNT = load().length;',
      'const ARGS = process.argv.length;',
      'const BYTES = Buffer.from(NAME).byteLength;',
      'const pt = (n: number) => n * 20;',
      'const WIDE = pt(3);',
      'export var V = { n: 1 };',
      "const FILLED = new Set(['a']);",
      'const GONE = { n: 1 };',
      'const SUM = { n: 1 };',
      'const STEPS = { n: 1 };',
      "const KEPT = ['a', 'b'];",
      'export function count() {',
      '  const inner = 1;',
      '  COUNTER += inner;',
      '  TOTAL++;',
      '  V.n = 2;',
      "  FILLED.add('b');",
      '  delete GONE.n;',
      '  SUM.n += 1;',
      "  STEPS['n']++;",
      "  other.SHARED.push('b');",
      '  TOLD.reverse();',
      "  return KEPT.join(',');",
      '}',
      'export default { WIDE: VAR };',
    ].join('\n'),
    'classic/limits.ts': 'export const LIMIT = 1;\n',
    'classic/late.ts': "import { Infinity } from './other.ts';\nconst SOON = Infinity;\n",
    'classic/other.ts': [
      "export const SHARED = ['a'];",
      "export const TOLD = ['b'];",
      'const Infinity = Date.now();',
      'export { Infinity };',
    ].join('\n'),
    'bin/oriko.ts': 'const ROLE = 1;\n',
    'tests/a.spec.ts': 'const CASE = 1;\n',
  });
  const found = codeOf(root);
  const constants = strayConstants(programOf(found, root).program, root);
  rmSync(root, { recursive: true });
  // undefined, NaN and Infinity make constants, a binding that takes the name Infinity does not;
  // an enum is one when each member is, a member standing for its own value within its enum
  assert.deepEqual(constants, [
    'classic/render.ts NAME',
    'classic/render.ts GAP',
    'classic/render.ts KINDS',
    'classic/render.ts EPOCH',
    'classic/render.ts SIZES',
    'classic/render.ts ROLE',
    'classic/render.ts HALF',
    'classic/render.ts LETTERS',
    'classic/render.ts VAR',
    'classic/render.ts LET',
    'classic/render.ts KIND',
    'classic/render.ts TOP',
    'classic/render.ts FROZEN',
    'classic/render.ts DAY',
    'classic/render.ts CIRCLE',
    'classic/render.ts NOTHING',
    'classic/render.ts WRITES',
    'classic/render.ts ENDLESS',
    'classic/render.ts UNSET',
    'classic/render.ts TABLE',
    'classic/render.ts PATTERN',
    'classic/render.ts NONE',
    'classic/render.ts BIGGEST',
    'classic/render.ts ABSENT',
    'classic/render.ts Mode',
    'classic/render.ts Size',
    'classic/render.ts LARGE',
    'classic/render.ts KEPT',
    'classic/render.ts default',
  ]);
});

// The repository takes code() from adx through core/adx.ts, as adx re-exports it, and uses it in
// each way the rule refuses, beside its calls in the issues.ts of a folder, a function of the same
// name, and a type.
test('names each call of code() outside the issues.ts of a folder, and each other use of it', () => {
  const root = repository({
    ...CONFIG,
    ...library('@honeyglass/adx', "export { code } from './code.js';\n"),
    'node_modules/@honeyglass/adx/code.d.ts':
      'export declare function code(name: string): string;\n',
    'core/adx.ts': "export { code } from '@honeyglass/adx';\n",
    'core/index.ts': "export { code } from './adx.ts';\n",
    'core/issues.ts': "import { code } from './adx.ts';\nexport const BUSY = code('BUSY');\n",
    'core/direct.ts':
      "import { code } from '@honeyglass/adx';\nexport const PAST = code('PAST');\n",
    'classic/issues.ts': [
      "import * as core from '#core';",
      "import { code } from '#core';",
      "export const GONE = code('GONE');",
      "export const HELD = core.code('HELD');",
      'export const make = code;',
      'export const wrap = (label: string) => code(label);',
      'export function raised(name: string) {',
      '  return code(name);',
      '}',
      'export class Made {',
      "  kind = code('MADE_TOO');",
      '}',
    ].join('\n'),
    'classic/taken.ts':
      "import * as core from '#core';\nconst { code } = core;\nexport const A = code('A');\n",
    'classic/awaited.ts': "const { code } = await import('#core');\nexport const B = code('B');\n",
    'classic/param.ts': [
      "import type * as core from '#core';",
      'export function make({ code }: typeof core) {',
      "  return code('D');",
      '}',
    ].join('\n'),
    'classic/short.ts': "import { code } from '#core';\nexport const all = { code };\n",
    'classic/render.ts': "import { code } from '#core';\nexport const LATE = code('LATE');\n",
    'classic/renamed.ts':
      "import { code as raise } from '#core';\nexport const OTHER = raise('OTHER');\n",
    'classic/space.ts':
      "import * as core from '#core';\nexport const SPACE = core['code']('SPACE');\n",
    'classic/held.ts':
      "import { code } from '#core';\nconst make = code;\nexport const MADE = make('MADE');\n",
    'classic/passed.ts': "export { code as raise } from '#core';\n",
    'classic/called.ts': "import { raise } from './passed.ts';\nexport const VIA = raise('VIA');\n",
    'classic/own.ts':
      "function code(name: string) {\n  return name;\n}\nexport const MINE = code('MINE');\n",
    'classic/typed.ts': "import type { code } from '#core';\nexport type Make = typeof code;\n",
    'classic/deep/issues.ts': "import { code } from '#core';\nexport const DEEP = code('DEEP');\n",
    'bin/oriko.ts': "import { code } from '#core';\ncode('BIN');\n",
    'bin/issues.ts': "import { code } from '#core';\nexport const BIN = code('BIN_ISSUE');\n",
    'issues.ts': "import { code } from '#core';\nexport const ROOT = code('ROOT');\n",
    'tests/a.api.spec.ts': "import { code } from '@honeyglass/adx';\ncode('TEST');\n",
  });
  const found = strayCodes(programOf(codeOf(root), root), root);
  rmSync(root, { recursive: true });
  // the checker resolves each name to the export of adx, past core/adx.ts, an import under another
  // name and a re-export, and a name taken out of an object stands for its property; a call in a
  // function or a class of issues.ts runs whenever another file calls it; the root and bin/ are no
  // folder of code, so neither has an issues.ts, and classic/deep/issues.ts is no issues.ts of
  // classic/; a function of the same
  // name, a type, an import, an export and the tests pass
  assert.deepEqual(found, [
    "issues.ts code('ROOT')",
    "bin/issues.ts code('BIN_ISSUE')",
    "bin/oriko.ts code('BIN')",
    'classic/awaited.ts code',
    "classic/called.ts raise('VIA')",
    "classic/deep/issues.ts code('DEEP')",
    'classic/held.ts code',
    'classic/issues.ts code',
    'classic/issues.ts code(label)',
    'classic/issues.ts code(name)',
    "classic/issues.ts code('MADE_TOO')",
    'classic/param.ts code',
    "classic/renamed.ts raise('OTHER')",
    "classic/render.ts code('LATE')",
    'classic/short.ts code',
    "classic/space.ts core['code']('SPACE')",
    'classic/taken.ts code',
    "core/direct.ts code('PAST')",
  ]);
});

test('names a library two files of a folder import, zod outside a schema, adx past core/adx.ts', () => {
  const root = repository({
    ...CONFIG,
    'classic/render.ts':
      "import { Document } from 'docx';\nimport { $try } from '@honeyglass/utils/ts';\n",
    'classic/render.docx.ts':
      "import { Packer } from 'docx';\nimport { $try } from '@honeyglass/utils/ts';\n",
    'classic/photo.ts': "import { z } from 'zod';\n",
    'classic/photo.schema.ts': "import { z } from 'zod';\n",
    'classic/size.schema.ts': "import { z } from 'zod';\n",
    'core/adx.ts': "export { tool } from '@honeyglass/adx';\n",
    'core/run.ts': "import type { Step } from '@honeyglass/adx';\n",
    'cli/oriko.ts': "import { run } from '@honeyglass/adx/test';\n",
    'tests/api/a.api.spec.ts':
      "import { run } from '@honeyglass/adx/test';\nimport { z } from 'zod';\n",
    'tools/t.ts': "import ts from 'typescript';\nimport { z } from 'zod';\n",
  });
  const found = importsOf(codeOf(root), root);
  rmSync(root, { recursive: true });
  assert.deepEqual(sharedLibraries(found), [
    'classic/ imports docx in render.docx.ts, render.ts',
    'core/ imports @honeyglass/adx in adx.ts, run.ts',
  ]);
  assert.deepEqual(librariesOutsideParts(found), ['classic/photo.ts imports zod']);
  assert.deepEqual(adxOutsideCore(found), [
    'cli/oriko.ts imports @honeyglass/adx/test',
    'core/run.ts imports @honeyglass/adx',
  ]);
});

test('names each file that passes a library on by an export, past core/adx.ts, but a schema that passes on types of zod', () => {
  const root = repository({
    ...CONFIG,
    ...library('docx', 'export declare class Document {}\nexport interface IRunOptions {}\n'),
    ...library(
      'zod',
      'export declare const z: { string(): unknown };\nexport declare namespace z { type output<T> = T; interface ZodType {} interface ZodObject {} }\nexport interface ZodType {}\n',
    ),
    ...library(
      '@honeyglass/utils',
      'export declare function $try(f?: () => unknown): void;\nexport declare const UNSAFE_RUN: RegExp;\n',
    ),
    ...library(
      '@honeyglass/adx',
      'export declare function tool(): void;\nexport interface Step {}\n',
    ),
    'core/adx.ts': [
      "export { tool } from '@honeyglass/adx';",
      "export type { Step } from '@honeyglass/adx';",
      "export { Document } from 'docx';",
    ].join('\n'),
    'core/index.ts': [
      "export { tool } from './adx.ts';",
      "export { Document } from './adx.ts';",
      "export type { Step } from './adx.ts';",
      "export type { Schema } from './command.schema.ts';",
    ].join('\n'),
    'core/command.schema.ts':
      "import type { z } from 'zod';\nexport type Schema = z.ZodType;\nexport type Obj = z.ZodObject;\n",
    'core/input.ts':
      "import type { Schema } from './command.schema.ts';\nexport type Input = Schema;\n",
    'core/schema.ts': "import type { z } from 'zod';\nexport type Schema = z.ZodType;\n",
    'core/typed.schema.ts': "export type { ZodType } from 'zod';\n",
    'core/zod.schema.ts': "import type { z } from 'zod';\nexport type Zod = typeof z;\n",
    'core/shape.schema.ts':
      "import type { z } from 'zod';\nexport interface Shape extends z.ZodType {}\n",
    'classic/images.ts': "export { $try } from '@honeyglass/utils/ts';\n",
    'classic/steps.ts': "import type { Step } from '#core';\nexport type Steps = Step[];\n",
    'classic/via.ts': "export { Document } from '#core';\n",
    'classic/direct.ts':
      "import type { Step } from '@honeyglass/adx';\nexport type Steps = Step[];\n",
    'classic/wrapped.schema.ts': "import { z } from 'zod';\nexport const wrapped = { z };\n",
    'classic/listed.schema.ts': "import { z } from 'zod';\nexport const listed = [z];\n",
    'classic/either.schema.ts': "import { z } from 'zod';\nexport const either = true ? z : z;\n",
    'classic/lazy.schema.ts': "import { z } from 'zod';\nexport const lazy = () => z;\n",
    'classic/sure.schema.ts': "import { z } from 'zod';\nexport const sure = z!;\n",
    'classic/options.ts':
      "import type * as docx from 'docx';\nexport type Options = docx.IRunOptions;\n",
    'classic/base.ts':
      "import type { IRunOptions } from 'docx';\ntype Base = IRunOptions;\nexport type Own = Base;\n",
    'classic/kind.ts': "import * as docx from 'docx';\nexport type Kind = typeof docx.Document;\n",
    'classic/run.ts':
      "import type { IRunOptions } from 'docx';\nexport interface Run extends IRunOptions {}\n",
    'classic/document.ts':
      "import { Document } from 'docx';\nexport class Page extends Document {}\n",
    'classic/expression.ts':
      "import { Document } from 'docx';\nexport const Page = class extends Document {};\n",
    'classic/wrapped.ts':
      "import { Document } from 'docx';\nexport class Page extends (Document) {}\n",
    'classic/called.ts': [
      "import { Document } from 'docx';",
      'const id = <T>(t: T) => t;',
      'export class Page extends id(Document) {}',
    ].join('\n'),
    'classic/missing.ts': 'export class Missing extends Error {}\n',
    'classic/answer.ts': 'export interface Answer extends Response {}\n',
    'classic/returned.ts': "import { z } from 'zod';\nexport function lazy() {\n  return z;\n}\n",
    'classic/static.ts': "import { z } from 'zod';\nexport class Box {\n  static z = z;\n}\n",
    'classic/space.ts':
      "import { Document } from 'docx';\nexport namespace N {\n  export const D = Document;\n}\n",
    'classic/form.ts': [
      "import { z } from 'zod';",
      'export class Form {',
      '  parse(schema = z) {',
      '    return schema;',
      '  }',
      '}',
    ].join('\n'),
    'classic/checked.ts': [
      "import { z } from 'zod';",
      'export function isSchema(value: unknown, as: z.ZodType) {',
      '  return value instanceof z.ZodType && typeof z.string === "function";',
      '}',
      'export function parsed(text: string) {',
      '  return z.string().parse(text);',
      '}',
    ].join('\n'),
    'classic/sent.ts': [
      "import { UNSAFE_RUN } from '@honeyglass/utils/ts';",
      "import { z } from 'zod';",
      'export class Line {',
      '  sending(label: string) {',
      "    return { label: label.replace(UNSAFE_RUN, ' '), size: Object.keys(z).length, name: String(z) };",
      '  }',
      '}',
    ].join('\n'),
    'classic/grown.ts': [
      "import { z } from 'zod';",
      'type Tree = { children: Tree[] };',
      'declare function grow(x: unknown): Tree;',
      'export const tree = grow(z);',
    ].join('\n'),
    'classic/boxed.ts': [
      "import { z } from 'zod';",
      'declare function box(x: unknown): { open<T>(): T };',
      'export const boxed = box(z);',
    ].join('\n'),
    'classic/frozen.ts': "import { z } from 'zod';\nexport const frozen = Object.freeze(z);\n",
    'classic/promised.ts': "import { z } from 'zod';\nexport const later = Promise.resolve(z);\n",
    'classic/same.ts': [
      "import { z } from 'zod';",
      'function id<T>(x: T) {',
      '  return x;',
      '}',
      'export const same = id(z);',
    ].join('\n'),
    'classic/loose.ts': [
      "import { z } from 'zod';",
      'declare function loose(x: unknown): any;',
      'export const kept = loose(z);',
    ].join('\n'),
    'classic/wrap.ts': [
      "import { Document } from 'docx';",
      'declare function wrap(x: unknown): Document;',
      'export const wrapped = wrap(Document);',
    ].join('\n'),
    'classic/shapes.d.ts':
      "import { Document } from 'docx';\nexport declare class Shape extends Document {}\n",
    'classic/shaped.ts': "import { Shape } from './shapes.js';\nexport const shape = Shape;\n",
    'classic/both.schema.ts':
      "import { z } from 'zod';\nexport const Size = z;\nexport type Size = z.ZodType;\n",
    'classic/derived.schema.ts': [
      "import { z } from 'zod';",
      'export const Size = z.string();',
      'export type Size = z.output<typeof Size>;',
    ].join('\n'),
    'classic/name.schema.ts': "import { z } from 'zod';\nexport const y = z;\n",
    'classic/member.schema.ts': "import { z } from 'zod';\nexport const text = (z.string);\n",
    'classic/namespace.ts':
      "import * as docx from 'docx';\nexport const kind = docx.Document as unknown;\n",
    'classic/copy.schema.ts':
      "import { z } from 'zod';\nconst same = z;\nexport const again = same satisfies unknown;\n",
    'classic/destructured.schema.ts': "import { z } from 'zod';\nexport const { string } = z;\n",
    'classic/made.ts': [
      "import * as docx from 'docx';",
      "import { z } from 'zod';",
      'export const schema = z.string();',
      'export const document = new docx.Document();',
      'export const shape = schema;',
      'export default z.string();',
    ].join('\n'),
    'classic/photo.schema.ts': "export { z } from 'zod';\n",
    'classic/render.docx.ts': "export * from 'docx';\n",
    'classic/render.ts': [
      "import { $try } from '@honeyglass/utils/ts';",
      "import { Document } from './render.docx.ts';",
      'export const render = () => $try(() => new Document());',
    ].join('\n'),
    'classic/render.types.ts': "export type { IRunOptions } from 'docx';\n",
    'classic/size.schema.ts': [
      "import { z } from 'zod';",
      'export { z };',
      'export const Size = z.string();',
    ].join('\n'),
    'classic/many.schema.ts':
      "import type { z } from 'zod';\nexport type Many = Array<typeof z>;\n",
    'classic/many.ts': "import type { z } from 'zod';\nexport type Many = Array<typeof z>;\n",
    'classic/out.schema.ts':
      "import type { z } from 'zod';\nexport type Out = z.output<typeof z>;\n",
    'classic/out.ts': "import type { z } from 'zod';\nexport type Out = z.output<typeof z>;\n",
    'classic/held.schema.ts':
      "import type * as docx from 'docx';\nexport type Held = { d: typeof docx.Document };\n",
    'classic/held.ts':
      "import type * as docx from 'docx';\nexport type Held = { d: typeof docx.Document };\n",
    'classic/field.ts':
      "import type { z } from 'zod';\nexport interface Field {\n  s: typeof z;\n}\n",
    'classic/imported.ts': "export type Kept = import('docx').IRunOptions;\n",
    'classic/module.schema.ts': "export type Whole = typeof import('zod');\n",
    'classic/space.schema.ts':
      "import type { z } from 'zod';\nexport namespace Inner {\n  export type X = typeof z;\n}\n",
    'classic/inner.ts':
      "import type * as docx from 'docx';\nexport namespace Inner {\n  export type O = docx.IRunOptions;\n}\n",
    'classic/value.schema.ts':
      "import type { z } from 'zod';\nexport const value: typeof z | undefined = undefined;\n",
    'classic/value.ts':
      "import type * as docx from 'docx';\nexport const value: typeof docx.Document | undefined = undefined;\n",
    'classic/signed.schema.ts': [
      "import type { z } from 'zod';",
      'export function lib(): typeof z | undefined {',
      '  return undefined;',
      '}',
    ].join('\n'),
    'classic/kept.schema.ts':
      "import type { z } from 'zod';\nexport class Kept {\n  s: typeof z | undefined;\n}\n",
    'classic/taken.schema.ts': [
      "import type { z } from 'zod';",
      'export const { a }: { a: typeof z | undefined } = { a: undefined };',
    ].join('\n'),
    'classic/table.schema.ts': [
      "import type { z } from 'zod';",
      'export type Table = { [name: string]: z.ZodType };',
      'export interface Field {',
      '  schema: z.ZodType;',
      '}',
    ].join('\n'),
    'tools/t.ts': "export * from 'docx';\n",
  });
  // utils moves out of the repository and is linked back, as pnpm link does: its files then lie
  // below no node_modules/
  const outside = mkdtempSync(join(tmpdir(), 'oriko-repository-'));
  renameSync(join(root, 'node_modules/@honeyglass/utils'), join(outside, 'utils'));
  symlinkSync(join(outside, 'utils'), join(root, 'node_modules/@honeyglass/utils'));
  const found = codeOf(root);
  const exported = libraryExports(programOf(found, root), root);
  rmSync(root, { recursive: true });
  rmSync(outside, { recursive: true });
  // A value passes a library on in any declaration: a function's body, a class's member, a
  // namespace, what a class extends; a value beside a type alias of the same name stays a value. A
  // type is read at every depth, its type arguments and members and import('…') included: a schema
  // passes on a type of zod anywhere, as classic/table.schema.ts does, never typeof a library value,
  // nor an own name for one, and typeof a library value is read in any declaration, in the type of
  // a variable, a signature or a class member too. A declaration file of the repository is read as
  // its own, and an adx type that comes through core/adx.ts passes. An operand of instanceof or
  // typeof, a callee, a type and an argument of a call that answers no library pass nothing on, as
  // in classic/sent.ts and classic/grown.ts, whose Tree holds itself; Object.freeze(z),
  // Promise.resolve(z), id(z) and wrap(Document) answer a library, and loose(z) answers any and
  // box(z) a generic method, which nothing can decide. A class of TypeScript's lib, such as Error,
  // is no library's, and a declaration of the platform is not read, as Node's Response, which
  // names undici-types
  assert.deepEqual(exported, [
    'classic/base.ts exports docx',
    'classic/both.schema.ts exports zod',
    'classic/boxed.ts exports zod',
    'classic/called.ts exports docx',
    'classic/copy.schema.ts exports zod',
    'classic/destructured.schema.ts exports zod',
    'classic/direct.ts exports @honeyglass/adx',
    'classic/document.ts exports docx',
    'classic/either.schema.ts exports zod',
    'classic/expression.ts exports docx',
    'classic/field.ts exports zod',
    'classic/form.ts exports zod',
    'classic/frozen.ts exports zod',
    'classic/held.schema.ts exports docx',
    'classic/held.ts exports docx',
    'classic/images.ts exports @honeyglass/utils',
    'classic/imported.ts exports docx',
    'classic/inner.ts exports docx',
    'classic/kept.schema.ts exports zod',
    'classic/kind.ts exports docx',
    'classic/lazy.schema.ts exports zod',
    'classic/listed.schema.ts exports zod',
    'classic/loose.ts exports zod',
    'classic/many.schema.ts exports zod',
    'classic/many.ts exports zod',
    'classic/member.schema.ts exports zod',
    'classic/module.schema.ts exports zod',
    'classic/name.schema.ts exports zod',
    'classic/namespace.ts exports docx',
    'classic/options.ts exports docx',
    'classic/out.schema.ts exports zod',
    'classic/out.ts exports zod',
    'classic/photo.schema.ts exports zod',
    'classic/promised.ts exports zod',
    'classic/render.docx.ts exports docx',
    'classic/render.types.ts exports docx',
    'classic/returned.ts exports zod',
    'classic/run.ts exports docx',
    'classic/same.ts exports zod',
    'classic/shaped.ts exports docx',
    'classic/shapes.d.ts exports docx',
    'classic/signed.schema.ts exports zod',
    'classic/size.schema.ts exports zod',
    'classic/space.schema.ts exports zod',
    'classic/space.ts exports docx',
    'classic/static.ts exports zod',
    'classic/sure.schema.ts exports zod',
    'classic/taken.schema.ts exports zod',
    'classic/value.schema.ts exports zod',
    'classic/value.ts exports docx',
    'classic/via.ts exports docx',
    'classic/wrap.ts exports docx',
    'classic/wrapped.schema.ts exports zod',
    'classic/wrapped.ts exports docx',
    'core/adx.ts exports docx',
    'core/index.ts exports docx',
    'core/schema.ts exports zod',
    'core/shape.schema.ts exports zod',
    'core/typed.schema.ts exports zod',
    'core/zod.schema.ts exports zod',
  ]);
});
