/* eslint-disable @typescript-eslint/no-require-imports -- This synchronous Node CommonJS hook loads TypeScript tests. */
// Run TypeScript node:test files without adding a runtime dependency.
const fs = require("node:fs");
const ts = require("typescript");
require.extensions[".ts"] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  module._compile(result.outputText, filename);
};
require("./enquiries.test.ts");
require("./security.test.ts");
