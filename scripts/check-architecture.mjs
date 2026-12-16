import { relative, resolve, sep } from "node:path";
import ts from "typescript";

const configPath = ts.findConfigFile(".", ts.sys.fileExists);
if (!configPath) throw new Error("tsconfig.json absent");
const config = ts.readConfigFile(configPath, ts.sys.readFile);
const { options, fileNames } = ts.parseJsonConfigFileContent(
  config.config,
  ts.sys,
  ".",
);
const root = resolve("src");
const sourcePath = (file) => relative(root, resolve(file)).split(sep).join("/");
const isInternal = (path) => path !== ".." && !path.startsWith("../");
const layer = (path) => {
  if (path.startsWith("app/")) return 0;
  if (path.includes("/presentation/")) return 1;
  if (path.includes("/domain/")) return 2;
  if (path.startsWith("components/ui/")) return 3;
  return 4;
};
const allowed = [[0, 1, 3], [1, 2, 3], [2], [3], [4]];
const graph = new Map();
const errors = [];

for (const file of fileNames) {
  const path = sourcePath(file);
  if (!isInternal(path)) continue;
  const fileLayer = layer(path);
  const contents = ts.sys.readFile(file);
  const source = ts.createSourceFile(
    file,
    contents,
    ts.ScriptTarget.Latest,
    true,
  );
  const edges = [];
  graph.set(path, edges);

  function visit(node) {
    let specifier;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      specifier = node.moduleSpecifier;
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument))
      specifier = node.argument.literal;
    if (ts.isExternalModuleReference(node)) specifier = node.expression;
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        node.expression.getText(source) === "require")
    )
      specifier = node.arguments[0];
    if (specifier && ts.isStringLiteralLike(specifier)) {
      const name = specifier.text;
      const target = ts.resolveModuleName(
        name,
        file,
        options,
        ts.sys,
      ).resolvedModule;
      const destination = target ? sourcePath(target.resolvedFileName) : "";
      const local = destination && isInternal(destination);
      const domainExternal =
        fileLayer === 2 &&
        !local &&
        name !== "zod" &&
        !(name === "vitest" && path.endsWith(".test.ts"));
      if (
        domainExternal ||
        (local && !allowed[fileLayer].includes(layer(destination)))
      ) {
        const { line } = source.getLineAndCharacterOfPosition(
          specifier.getStart(source),
        );
        errors.push(
          `src/${path}:${line + 1} [layer-boundary] import ${name} interdit`,
        );
      }
      if (local) edges.push(destination);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const checked = new Set();
const active = new Set();
function checkCycle(path) {
  if (active.has(path)) {
    errors.push(`src/${path} [import-cycle] ${[...active, path].join(" → ")}`);
    return;
  }
  if (checked.has(path)) return;
  active.add(path);
  for (const edge of graph.get(path) ?? []) checkCycle(edge);
  active.delete(path);
  checked.add(path);
}
for (const path of graph.keys()) checkCycle(path);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Frontières et cycles vérifiés sur ${graph.size} fichiers.`);
}
