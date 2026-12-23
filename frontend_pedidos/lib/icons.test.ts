import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { ICON_NAMES } from './icons';

const ICON_CLASS = 'material-symbols-outlined';

const files = ['app', 'components', 'lib'].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => /(?<!\.test)\.tsx?$/.test(file))
    .map((file) => join(dir, file)),
);

/** Los textos que puede dar una expresión: `abierto ? 'expand_less' : 'expand_more'`. */
function possibleTexts(node: ts.Expression): string[] {
  if (ts.isParenthesizedExpression(node)) return possibleTexts(node.expression);
  if (ts.isConditionalExpression(node)) {
    return [...possibleTexts(node.whenTrue), ...possibleTexts(node.whenFalse)];
  }
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) {
    return [...possibleTexts(node.left), ...possibleTexts(node.right)];
  }
  // `STEP_ICONS[step]`: los nombres se leen donde se define ese objeto.
  if (ts.isElementAccessExpression(node) && node.expression.getText().endsWith('_ICONS')) return [];
  // `{icon}` o `{tab.icon}`: el nombre se busca donde se define esa propiedad.
  if (ts.isIdentifier(node) && node.text === 'icon') return [];
  if (ts.isPropertyAccessExpression(node) && node.name.text === 'icon') return [];
  return [`expresión sin reconocer: ${node.getText()}`];
}

function hasIconClass(node: ts.JsxElement): boolean {
  return node.openingElement.attributes.properties.some(
    (attribute) =>
      ts.isJsxAttribute(attribute) &&
      attribute.name.getText() === 'className' &&
      attribute.getText().includes(ICON_CLASS),
  );
}

/** Busca los íconos en los elementos con la clase, las propiedades `icon` y los objetos `..._ICONS`. */
function findIcons(file: string): { names: string[]; elements: number } {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names: string[] = [];
  let elements = 0;

  function visit(node: ts.Node) {
    if (ts.isJsxElement(node) && hasIconClass(node)) {
      elements += 1;
      for (const child of node.children) {
        if (ts.isJsxText(child)) names.push(child.text.trim());
        else if (ts.isJsxExpression(child) && child.expression) {
          names.push(...possibleTexts(child.expression));
        }
      }
    }
    if (ts.isPropertyAssignment(node) && node.name.getText() === 'icon') {
      names.push(...possibleTexts(node.initializer));
    }
    if (ts.isVariableDeclaration(node) && node.name.getText().endsWith('_ICONS')) {
      const object = node.initializer;
      if (object && ts.isObjectLiteralExpression(object)) {
        for (const property of object.properties) {
          if (ts.isPropertyAssignment(property)) names.push(...possibleTexts(property.initializer));
        }
      }
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === 'icon' && node.initializer) {
      const value = node.initializer;
      if (ts.isStringLiteral(value)) names.push(value.text);
      else if (ts.isJsxExpression(value) && value.expression) names.push(...possibleTexts(value.expression));
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return { names: names.filter(Boolean), elements };
}

describe('ICON_NAMES', () => {
  const found = files.map((file) => ({ file, ...findIcons(file) }));

  it('coincide con los íconos que usan las pantallas', () => {
    const used = new Set(found.flatMap(({ names }) => names));
    // Ordenados: Google rechaza la lista si no está en orden alfabético.
    expect([...ICON_NAMES]).toEqual([...used].sort());
  });

  it('revisa todos los elementos que tienen la clase de los íconos', () => {
    for (const { file, elements } of found) {
      if (file === join('lib', 'icons.ts')) continue;
      const written = readFileSync(file, 'utf8').split(ICON_CLASS).length - 1;
      expect(elements, file).toBe(written);
    }
  });
});
