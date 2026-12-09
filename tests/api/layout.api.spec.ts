import assert from 'node:assert/strict';
import { readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { basename, join, relative, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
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

/** The most jobs a folder holds; a folder over it is cut by feature. */
const JOBS = 15;

/** The files the rule names in every folder: they count as no job, and none is a part. */
const FIXED = new Set(['index', 'issues', 'limits']);

/**
 * The other files Node runs as modules besides .ts, as Node's docs on modules and on type
 * stripping name them. oriko writes .ts only, and no check reads these.
 */
const OTHER_MODULES = ['.js', '.mjs', '.cjs', '.mts', '.cts'];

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
 * The built-ins of the language that make a constant of constants: each gives the same value for
 * the same arguments and changes nothing. Any other built-in makes none, such as Date.now or
 * Math.random. Only the person adds to this list.
 */
const PURE = new Set([
  'new Date',
  'new Set',
  'Date.UTC',
  'Object.freeze',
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
 */
type Import = {
  file: string;
  from: string;
  spec: string;
  target: string | null;
  resolved: boolean;
};

// Each import from one top-level folder that leaves the allowed folders.
function crossings(code: Code, folder: string, allowed: Set<string>) {
  return code.edges
    .filter(edge => edge.from === folder && allowed.has(edge.to) === false)
    .map(edge => `${folder}/${edge.file} imports ${edge.spec}`);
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

// Every file of the root and of the top-level folders, as a path from the root; the reader of the
// folders leaves the root out.
function filesOf(code: Code, root: string) {
  const top = readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.name)
    .sort();
  const below = code.folders.flatMap(folder =>
    (code.files.get(folder) ?? []).map(file => `${folder}/${file}`),
  );
  return [...top, ...below];
}

// Every file the checks read: each .ts file, at the root and in the folders, where it really
// lies; a file the reader lists behind a link is read once, as its own folder's.
function sourcesOf(code: Code, root: string) {
  const real = realpathSync(root);
  return filesOf(code, root)
    .filter(file => file.endsWith('.ts'))
    .filter(file => linked(join(real, file)) === false);
}

// Each module file of another kind than .ts: no check reads it, so it is refused.
// A declaration file, such as .d.mts, holds types only, and Node runs none.
function unreadModules(code: Code, root: string) {
  return filesOf(code, root).filter(file =>
    OTHER_MODULES.some(kind => file.endsWith(kind) && file.endsWith(`.d${kind}`) === false),
  );
}

// Every import of every file the checks read, as its syntax tree holds it, resolved with the
// options of tsconfig.json; an import() whose path is no literal stands in code.issues.
function importsOf(code: Code, root: string): Import[] {
  const options = optionsOf(root);
  const real = realpathSync(root);
  return sourcesOf(code, root).flatMap(file =>
    specsOf(join(real, file))
      .filter(spec => spec !== null)
      .map(spec => importOf(real, options, file, spec)),
  );
}

const linked = (path: string) => realpathSync(path) !== path;

function importOf(root: string, options: ts.CompilerOptions, file: string, spec: string): Import {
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
// resolves to that folder's index.ts. Everything else is refused, an unresolved path among it.
function allowed(i: Import, sources: string[]) {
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
    .filter(i => MAINTAINER.has(i.from) === false && i.from !== ADAPTER && isBuiltin(i.spec))
    .map(i => `${i.file} imports ${i.spec}`);
}

// Each name of Node's process.getBuiltinModule outside the folders that keep the repository: it
// loads a module of Node with no import. The checker resolves every name that reaches it, so a
// call, an alias, .call, an argument, process['getBuiltinModule'] and a name taken out of process
// all count; a way through `any` or a computed name stays unseen.
function builtinLoads(program: ts.Program, root: string) {
  const checker = program.getTypeChecker();
  return program.getRootFileNames().flatMap(path =>
    nodesOf(program.getSourceFile(path))
      .filter(node => nodeLoader(referenced(checker, node)))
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

// Whether a symbol is the getBuiltinModule that Node declares.
function nodeLoader(symbol: ts.Symbol | undefined) {
  return (symbol?.declarations ?? []).some(declaration => {
    const name = ts.getNameOfDeclaration(declaration);
    const file = declaration.getSourceFile().fileName;
    const named = name !== undefined && ts.isIdentifier(name) && name.text === 'getBuiltinModule';
    return named && file.includes('/node_modules/@types/node/');
  });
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
function programOf(code: Code, root: string) {
  const paths = sourcesOf(code, root)
    .filter(file => MAINTAINER.has(folderOf(file)) === false)
    .map(file => join(root, file));
  const program = ts.createProgram(paths, optionsOf(root));
  // the checker binds every file, which gives each node the parent read below
  program.getTypeChecker();
  return program;
}

function optionsOf(root: string) {
  const path = join(root, 'tsconfig.json');
  const { config } = ts.readConfigFile(path, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(config, ts.sys, root, undefined, path).options;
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

// The module-level bindings of one statement: each declaration of a const, let or var, and the
// value of export default.
function bindingsOf(statement: ts.Statement): (ts.VariableDeclaration | ts.ExportAssignment)[] {
  if (ts.isVariableStatement(statement)) return [...statement.declarationList.declarations];
  if (ts.isExportAssignment(statement) && statement.isExportEquals !== true) return [statement];
  return [];
}

// A binding at the top of a file of the repository whose value is a constant, whatever its
// keyword: made only of literals, other constants and the pure built-ins, and never changed after
// it. A value a function of oriko, a library or Node makes is none. `seen` holds the bindings on
// the way here, so a cycle ends as no constant.
function moduleConstant(context: Context, node: ts.Node, seen: Set<ts.Node>): boolean {
  if (seen.has(node) || own(context.program, node) === false) return false;
  if (declarationsIn(node).some(declaration => context.changed.has(declaration))) return false;
  const next = new Set(seen).add(node);
  if (ts.isExportAssignment(node)) return madeOfConstants(context, node.expression, next);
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
  if (LITERALS.has(node.kind)) return true;
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return made(node.expression);
  if (ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) return made(node.expression);
  if (ts.isTypeAssertionExpression(node) || ts.isTypeOfExpression(node)) {
    return made(node.expression);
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

// x.y is a constant when x is one, when x names a module and its export y is one, or when x.y
// is a pure built-in itself; never by what the member y is declared as.
function memberConstant(context: Context, node: ts.PropertyAccessExpression, seen: Set<ts.Node>) {
  const { program } = context;
  if (madeOfConstants(context, node.expression, seen)) return true;
  if (PURE.has(builtInOf(program, node) ?? '')) return true;
  const member = program.getTypeChecker().getSymbolAtLocation(node.name);
  return moduleOf(program, node.expression) && declaredConstant(context, member, seen);
}

// The dotted name of a global of the language, such as Date or Math.max; undefined for any other
// expression, and for a name a binding of the repository or a library takes.
function builtInOf(program: ts.Program, node: ts.Expression): string | undefined {
  if (ts.isIdentifier(node)) return global(program, node) ? node.text : undefined;
  if (ts.isPropertyAccessExpression(node) === false) return undefined;
  const object = builtInOf(program, node.expression);
  return object === undefined ? undefined : `${object}.${node.name.text}`;
}

// A name TypeScript's own lib declares, and nothing but declaration files beside it.
function global(program: ts.Program, node: ts.Identifier) {
  const declarations = program.getTypeChecker().getSymbolAtLocation(node)?.declarations ?? [];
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
  const outside = imports.filter(i => i.target === null && bare(i.spec));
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

function exception(i: Import) {
  const schema = libraryOf(i.spec) === 'zod' && i.file.endsWith('.schema.ts');
  return schema || i.spec === '@honeyglass/utils/ts';
}

// Each import of zod from a file that is no schema.
function zodOutsideSchemas(imports: Import[]) {
  return libraryImports(imports)
    .filter(i => libraryOf(i.spec) === 'zod' && i.file.endsWith('.schema.ts') === false)
    .map(i => `${i.file} imports ${i.spec}`);
}

// Each import of adx past core/adx.ts, the one file that re-exports what the code uses of it.
function adxOutsideCore(imports: Import[]) {
  return libraryImports(imports)
    .filter(i => libraryOf(i.spec) === '@honeyglass/adx' && i.file !== 'core/adx.ts')
    .map(i => `${i.file} imports ${i.spec}`);
}

// Each library a file passes on by an export, types included, so its API would enter the files
// that import that one; only core/adx.ts may, and the exports that lead through it.
function libraryExports(program: ts.Program, root: string) {
  const checker = program.getTypeChecker();
  return program
    .getRootFileNames()
    .filter(path => fileOf(root, path) !== 'core/adx.ts')
    .flatMap(path => {
      const source = program.getSourceFile(path);
      const module = source === undefined ? undefined : checker.getSymbolAtLocation(source);
      const exports = module === undefined ? [] : checker.getExportsOfModule(module);
      const libraries = exports.flatMap(symbol => exportedLibrary(program, root, symbol) ?? []);
      return [...new Set(libraries)].map(library => `${fileOf(root, path)} exports ${library}`);
    });
}

// The library an export passes on: the library it comes from, followed alias by alias, or the
// library an own declaration holds in its value or its type; none when the way leads through
// core/adx.ts.
function exportedLibrary(program: ts.Program, root: string, symbol: ts.Symbol): string | undefined {
  const target = followed(program, root, symbol);
  const declarations = target?.declarations ?? [];
  const library = libraryIn(declarations);
  if (library !== undefined) return library;
  return declarations
    .map(declaration => ownLibrary(program, root, declaration))
    .find(found => found !== undefined);
}

// A symbol followed alias by alias to its declaration; undefined when the way leads through
// core/adx.ts, the one file that passes adx on.
function followed(program: ts.Program, root: string, symbol: ts.Symbol): ts.Symbol | undefined {
  const files = (symbol.declarations ?? []).map(d => fileOf(root, d.getSourceFile().fileName));
  if (files.includes('core/adx.ts')) return undefined;
  if ((symbol.flags & ts.SymbolFlags.Alias) === 0) return symbol;
  const next = program.getTypeChecker().getImmediateAliasedSymbol(symbol);
  return next === undefined ? undefined : followed(program, root, next);
}

// The library declarations lie in: under node_modules/, past Node's own types, whose globals are
// the platform's and an open question of their own.
function libraryIn(declarations: ts.Node[]) {
  const files = declarations.map(d => d.getSourceFile().fileName);
  const library = files.find(file => file.includes('/node_modules/'));
  const node = library?.includes('/node_modules/@types/node/') === true;
  return library === undefined || node ? undefined : libraryOfFile(library);
}

// The library an own declaration passes on: in the value of a binding, as the type an alias is,
// or as a type an interface or a class extends.
function ownLibrary(program: ts.Program, root: string, declaration: ts.Node) {
  const seen = new Set([declaration]);
  if (ts.isTypeAliasDeclaration(declaration)) {
    return libraryType(program, root, declaration.type, seen);
  }
  if (ts.isInterfaceDeclaration(declaration) || ts.isClassLike(declaration)) {
    return libraryExtended(program, root, declaration, seen);
  }
  const value = valueOf(declaration);
  return value === undefined ? undefined : libraryInValue(program, root, value, seen);
}

// The value an own binding holds: the initializer of a const, let or var, the whole value a
// destructured name comes from, or the expression of export default.
function valueOf(declaration: ts.Node): ts.Expression | undefined {
  if (ts.isVariableDeclaration(declaration)) return declaration.initializer;
  if (ts.isExportAssignment(declaration)) return declaration.expression;
  if (ts.isBindingElement(declaration)) return valueOf(declaration.parent.parent);
  return undefined;
}

// The library a symbol names anywhere in an own value but as the callee of a call or new, such
// as z in { z }, [z], c ? z : z, z! or () => z; z.object({}) makes an own value.
function libraryInValue(program: ts.Program, root: string, node: ts.Node, seen: Set<ts.Node>) {
  const checker = program.getTypeChecker();
  return nodesOf(node)
    .filter(found => ts.isIdentifier(found) && valueName(found, node) && callee(found) === false)
    .map(found => libraryOfName(program, root, valueSymbolOf(checker, found), seen))
    .find(found => found !== undefined);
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

// Whether a node stands in a type, such as the X of `as X`, below the value it belongs to.
function typed(node: ts.Node, value: ts.Node): boolean {
  if (node === value) return false;
  return ts.isTypeNode(node) || typed(node.parent, value);
}

// Whether a name begins the callee of a call or new, as z in z.object({}).
function callee(node: ts.Node) {
  const top = memberTop(node);
  const parent = top.parent;
  return (ts.isCallExpression(parent) || ts.isNewExpression(parent)) && parent.expression === top;
}

// The library a name comes from: through its aliases, unless they lead through core/adx.ts; or,
// for an own binding or type alias, the library its value or its type holds.
function libraryOfName(
  program: ts.Program,
  root: string,
  symbol: ts.Symbol | undefined,
  seen: Set<ts.Node>,
): string | undefined {
  const target = symbol === undefined ? undefined : followed(program, root, symbol);
  const declarations = target?.declarations ?? [];
  const library = libraryIn(declarations);
  if (library !== undefined) return library;
  const [own] = declarations;
  if (own === undefined || declarations.length !== 1 || seen.has(own)) return undefined;
  const next = new Set(seen).add(own);
  if (ts.isTypeAliasDeclaration(own)) return libraryType(program, root, own.type, next);
  const value = valueOf(own);
  return value === undefined ? undefined : libraryInValue(program, root, value, next);
}

// The library a type alias is exactly: a library type named without type arguments, or typeof a
// library value. A library generic applied to an own type, such as z.output<typeof X>, is own.
function libraryType(program: ts.Program, root: string, node: ts.TypeNode, seen: Set<ts.Node>) {
  const checker = program.getTypeChecker();
  if (ts.isParenthesizedTypeNode(node)) return libraryType(program, root, node.type, seen);
  const named = ts.isTypeReferenceNode(node) && node.typeArguments === undefined;
  if (named)
    return libraryOfName(program, root, checker.getSymbolAtLocation(lastOf(node.typeName)), seen);
  if (ts.isTypeQueryNode(node)) {
    return libraryOfName(program, root, checker.getSymbolAtLocation(lastOf(node.exprName)), seen);
  }
  return undefined;
}

// The library whose type an interface or a class extends.
function libraryExtended(
  program: ts.Program,
  root: string,
  node: ts.InterfaceDeclaration | ts.ClassLikeDeclaration,
  seen: Set<ts.Node>,
) {
  const checker = program.getTypeChecker();
  return (node.heritageClauses ?? [])
    .filter(clause => clause.token === ts.SyntaxKind.ExtendsKeyword)
    .flatMap(clause => clause.types)
    .map(type =>
      libraryOfName(program, root, checker.getSymbolAtLocation(lastOf(type.expression)), seen),
    )
    .find(found => found !== undefined);
}

// The last name of a dotted name, such as IRunOptions in docx.IRunOptions.
function lastOf(node: ts.Node): ts.Node {
  if (ts.isQualifiedName(node)) return node.right;
  if (ts.isPropertyAccessExpression(node)) return node.name;
  return node;
}

// The library a file under node_modules/ belongs to, such as zod or @types/pngjs.
const libraryOfFile = (file: string) => libraryOf(file.split('/node_modules/').at(-1) ?? '');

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
const program = programOf(code, ROOT);

test('reads every import of the repository', () => {
  assert.deepEqual(code.issues, []);
});

test('every module file is a .ts file, which the checks read', () => {
  assert.deepEqual(unreadModules(code, ROOT), []);
});

test('a feature imports only core and itself', () => {
  const found = features(code).flatMap(name => crossings(code, name, new Set(['core', name])));
  assert.deepEqual(found, []);
});

test('core imports only core', () => {
  assert.deepEqual(crossings(code, 'core', new Set(['core'])), []);
});

test('only tests import from tools', () => {
  assert.deepEqual(toolImports(code), []);
});

test('a file imports its own folder by relative path, and any other only as #<folder>', () => {
  assert.deepEqual(disallowedImports(imports, sourcesOf(code, ROOT)), []);
});

test('only node/, tests and tools import a module of Node, and only tests and tools load one', () => {
  assert.deepEqual(platformImports(imports), []);
  assert.deepEqual(builtinLoads(program, ROOT), []);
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
  assert.deepEqual(strayConstants(program, ROOT), []);
});

test('a library enters a folder through one file, zod a schema, and adx core/adx.ts', () => {
  assert.deepEqual(sharedLibraries(imports), []);
  assert.deepEqual(zodOutsideSchemas(imports), []);
  assert.deepEqual(adxOutsideCore(imports), []);
  assert.deepEqual(libraryExports(program, ROOT), []);
});

test('names a feature that imports another feature, and counts a new folder as a feature', () => {
  const root = repository({
    'core/errors.ts': 'export const x = 1;\n',
    'classic/render.ts': "import { x } from '../core/errors.ts';\nimport { w } from '#core';\n",
    'brand-new/a.ts': "import { y } from '../classic/render.ts';\n",
    'brand-new/b.ts': "import { z } from '#classic';\n",
  });
  const found = codeOf(root);
  assert.deepEqual(features(found), ['brand-new', 'classic']);
  assert.deepEqual(crossings(found, 'brand-new', new Set(['core', 'brand-new'])), [
    'brand-new/a.ts imports ../classic/render.ts',
    'brand-new/b.ts imports #classic',
  ]);
  assert.deepEqual(crossings(found, 'classic', new Set(['core', 'classic'])), []);
  rmSync(root, { recursive: true });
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
  const found = codeOf(root);
  const unread = unreadModules(found, root);
  rmSync(root, { recursive: true });
  assert.deepEqual(unread, [
    'eslint.config.js',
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
    'cli/paged.ts': 'export {};\n',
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
    'tests/internals/paged.internals.spec.ts':
      "import '../../list/paged.ts';\nimport '../../core/answer.ts';\n",
    'tests/internals/list.paged.internals.spec.ts':
      "import '../../list/paged.ts';\nimport '../../cli/paged.ts';\n",
    'tests/internals/answer.internals.spec.ts': "import '../../core/answer.ts';\n",
    'tools/t.ts': "import '../core/answer.ts';\n",
  });
  // a linked folder leads into core/, and an absolute path names the temporary root, so both are
  // made once repository() made the root
  symlinkSync('../core', join(root, 'list/link'));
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
  const found = codeOf(root);
  const platform = platformImports(importsOf(found, root));
  const loads = builtinLoads(programOf(found, root), root);
  rmSync(root, { recursive: true });
  assert.deepEqual(platform, [
    'setup.ts imports node:fs',
    'bin/oriko.ts imports node:process',
    'core/env.ts imports node:fs/promises',
    'core/env.ts imports path',
    'core/env.ts imports node:os',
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
      'const NOW = Date.now();',
      'const TODAY = new Date();',
      'const EMPTY = new Set();',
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
    'classic/other.ts': "export const SHARED = ['a'];\nexport const TOLD = ['b'];\n",
    'bin/oriko.ts': 'const ROLE = 1;\n',
    'tests/a.spec.ts': 'const CASE = 1;\n',
  });
  const found = codeOf(root);
  const constants = strayConstants(programOf(found, root), root);
  rmSync(root, { recursive: true });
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
    'classic/render.ts KEPT',
    'classic/render.ts default',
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
  assert.deepEqual(zodOutsideSchemas(found), ['classic/photo.ts imports zod']);
  assert.deepEqual(adxOutsideCore(found), [
    'cli/oriko.ts imports @honeyglass/adx/test',
    'core/run.ts imports @honeyglass/adx',
  ]);
});

test('names each file that passes a library on by an export, past core/adx.ts', () => {
  const root = repository({
    ...CONFIG,
    ...library('docx', 'export declare class Document {}\nexport interface IRunOptions {}\n'),
    ...library(
      'zod',
      'export declare const z: { string(): unknown };\nexport declare namespace z { type output<T> = T; }\n',
    ),
    ...library('@honeyglass/utils', 'export declare function $try(f?: () => unknown): void;\n'),
    ...library('@honeyglass/adx', 'export declare function tool(): void;\n'),
    'core/adx.ts': "export { tool } from '@honeyglass/adx';\n",
    'core/index.ts': "export { tool } from './adx.ts';\n",
    'classic/images.ts': "export { $try } from '@honeyglass/utils/ts';\n",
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
    'tools/t.ts': "export * from 'docx';\n",
  });
  const found = codeOf(root);
  const exported = libraryExports(programOf(found, root), root);
  rmSync(root, { recursive: true });
  assert.deepEqual(exported, [
    'classic/base.ts exports docx',
    'classic/copy.schema.ts exports zod',
    'classic/destructured.schema.ts exports zod',
    'classic/document.ts exports docx',
    'classic/either.schema.ts exports zod',
    'classic/images.ts exports @honeyglass/utils',
    'classic/kind.ts exports docx',
    'classic/lazy.schema.ts exports zod',
    'classic/listed.schema.ts exports zod',
    'classic/member.schema.ts exports zod',
    'classic/name.schema.ts exports zod',
    'classic/namespace.ts exports docx',
    'classic/options.ts exports docx',
    'classic/photo.schema.ts exports zod',
    'classic/render.docx.ts exports docx',
    'classic/render.types.ts exports docx',
    'classic/run.ts exports docx',
    'classic/size.schema.ts exports zod',
    'classic/sure.schema.ts exports zod',
    'classic/wrapped.schema.ts exports zod',
  ]);
});
