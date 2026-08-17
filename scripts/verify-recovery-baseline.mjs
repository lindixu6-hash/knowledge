#!/usr/bin/env node

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const packageJson = JSON.parse(read("package.json"));
const workflow = read(".github/workflows/build.yml");

assert.equal(packageJson.packageManager, "yarn@3.2.4");
assert.equal(read(".nvmrc").trim(), "18.20.8");
assert.match(workflow, /^permissions:\n  contents: read$/m);
assert.match(workflow, /yarn install --immutable/);
assert.match(workflow, /yarn build/);
assert.match(workflow, /CSC_IDENTITY_AUTO_DISCOVERY: "false"/);
assert.match(workflow, /libcairo2-dev/);
assert.match(workflow, /brew install cairo/);
assert.doesNotMatch(workflow, /\byarn (?:publish|publish-all|dist|dist-all)\b/);

const actionUses = [...workflow.matchAll(/^\s*uses:\s*(\S+)/gm)].map(
  (match) => match[1]
);
assert.ok(actionUses.length > 0, "The build workflow must use pinned actions");
for (const action of actionUses) {
  assert.match(
    action,
    /^[^@\s]+@[0-9a-f]{40}$/,
    `Action is not pinned to a full commit SHA: ${action}`
  );
}

console.log("Recovery build contract verified");
