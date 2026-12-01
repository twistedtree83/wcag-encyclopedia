/**
 * Record prose stays in the HTML (ADR 0009, docs/CONVENTIONS.md "The client bundle budget").
 *
 * The prerender step writes every criterion page's prose into its static HTML, and the browser
 * hydrates the page around it (`Prose`, `src/components/Prose.tsx`). So the client build needs
 * none of that prose in its scripts. The `clientProseStubs` Vite plugin rewrites each guideline
 * module (`src/criteria/g1-1.tsx` …) for the client build only, replacing the prose the client
 * does not need with stubs of the same shape. Which fields, and how, comes from `RECORD_PROSE`
 * (`./recordProse.ts`):
 *
 *   gist, impact, history          '-' (still truthy, so a page renders the same sections)
 *   procedure, questions           []  (the page keeps the server's list as it is)
 *   quickCheck.question, .answer   '-' (the verdict stays: the page writes "Passes 1.4.3")
 *   seeAlso[].reason               '-' (the number stays: the card is built from it)
 *
 * Everything else in a record stays: number, name, level, guideline, since, the restatement (the
 * index filter searches it), the examples and their captions (index cards and the filter show
 * them), the diff, demos and labs. The SSR build, the unit tests and the dev server read the
 * modules as written.
 */

import ts from 'typescript';
import type { Plugin } from 'vite';
import { RECORD_PROSE, pathParts } from './recordProse';

/**
 * What the client gets in place of each prose field, from `RECORD_PROSE`: a record property
 * replaced whole (`STUB`), and the properties stubbed inside a record's nested objects (`NESTED`).
 */
const STUB: Record<string, string> = {};
const NESTED: Record<string, string[]> = {};
for (const { path, client } of RECORD_PROSE) {
  const { key, part } = pathParts(path);
  if (client === 'list') STUB[key] = '[]';
  else if (client === 'text' && part) (NESTED[key] ??= []).push(part);
  else if (client === 'text') STUB[key] = "'-'";
}

const GUIDELINE_MODULE = /[\\/]src[\\/]criteria[\\/]g\d-\d\.tsx$/;

const nameOf = (p: ts.ObjectLiteralElementLike) =>
  ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : undefined;

/** Every string literal's text under a node: the prose a stub replaces. */
function strings(node: ts.Node): string[] {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text];
  if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map((s) => s.literal.text)];
  const found: string[] = [];
  node.forEachChild((child) => {
    found.push(...strings(child));
  });
  return found;
}

/** A criterion record: an object literal with `num`, `plain` and `procedure`. */
function isRecord(node: ts.Node): node is ts.ObjectLiteralExpression {
  if (!ts.isObjectLiteralExpression(node)) return false;
  const names = new Set(node.properties.map(nameOf));
  return names.has('num') && names.has('plain') && names.has('procedure');
}

/**
 * A guideline module's source with the client's stubs in place (`code`), the prose they replace
 * (`removed`, one string literal each), and each record's restatement pieces (`restatements`),
 * which stay. A module with no records comes back unchanged.
 */
export function clientModule(source: string): { code: string; removed: string[]; restatements: string[] } {
  const file = ts.createSourceFile('record.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits: { start: number; end: number; text: string }[] = [];
  const removed: string[] = [];
  const restatements: string[] = [];
  const stub = (node: ts.Expression, text: string) => {
    removed.push(...strings(node));
    edits.push({ start: node.getStart(file), end: node.getEnd(), text });
  };

  const visit = (node: ts.Node): void => {
    if (!isRecord(node)) return node.forEachChild(visit);
    for (const p of node.properties) {
      const name = nameOf(p);
      if (!name || !ts.isPropertyAssignment(p)) continue;
      if (name === 'plain') restatements.push(...strings(p.initializer));
      const whole = STUB[name];
      if (whole) stub(p.initializer, whole);
      const inner = NESTED[name];
      if (inner) {
        const objects = ts.isArrayLiteralExpression(p.initializer) ? p.initializer.elements : [p.initializer];
        for (const o of objects) {
          if (!ts.isObjectLiteralExpression(o)) throw new Error(`clientModule: ${name} is not written as an object literal`);
          for (const q of o.properties) {
            if (ts.isPropertyAssignment(q) && inner.includes(nameOf(q) ?? '')) stub(q.initializer, "'-'");
          }
        }
      }
    }
  };
  visit(file);

  let code = source;
  for (const e of edits.sort((a, b) => b.start - a.start)) code = code.slice(0, e.start) + e.text + code.slice(e.end);
  return { code, removed, restatements };
}

/** The Vite plugin: the client build reads each guideline module through `clientModule`. */
export function clientProseStubs(): Plugin {
  return {
    name: 'client-prose-stubs',
    apply: 'build',
    enforce: 'pre',
    transform(code, id, options) {
      if (options?.ssr || !GUIDELINE_MODULE.test(id.split('?')[0] ?? '')) return null;
      return { code: clientModule(code).code, map: null };
    },
  };
}
