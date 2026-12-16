import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const root = path.resolve(import.meta.dirname, "../src");
function files(dir: string): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : [path.join(dir, e.name)],
    );
}
test("all native screen children keep explicit text inside Text components", () => {
  const violations: string[] = [];
  for (const file of files(root).filter((p) => p.endsWith(".tsx"))) {
    const tree = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function visit(node: ts.Node) {
      if (
        ts.isJsxElement(node) &&
        !["Text", "NativeText"].includes(
          node.openingElement.tagName.getText(tree),
        )
      ) {
        for (const child of node.children) {
          const raw = ts.isJsxText(child)
            ? child.getText(tree).trim()
            : ts.isJsxExpression(child) &&
                child.expression &&
                ts.isStringLiteralLike(child.expression)
              ? child.expression.text
              : null;
          if (raw !== null && raw.length) {
            const line =
              tree.getLineAndCharacterOfPosition(child.getStart(tree)).line + 1;
            violations.push(
              path.relative(root, file) +
                ":" +
                line +
                " " +
                JSON.stringify(raw),
            );
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
  assert.deepEqual(violations, []);
});
