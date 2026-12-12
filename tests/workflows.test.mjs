import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (locale) => readFile(new URL(`../apps/web/data/workflows.${locale}.json`, import.meta.url), "utf8").then(JSON.parse);

test("each static workflow has matching English and Traditional Chinese steps", async () => {
  const [english, chinese] = await Promise.all([read("en"), read("zh-TW")]);
  assert.deepEqual(english.map(workflow => workflow.id), chinese.map(workflow => workflow.id));
  for (const [index, workflow] of english.entries()) {
    const translated = chinese[index];
    assert.ok(translated.title.trim());
    assert.ok(translated.summary.trim());
    assert.deepEqual(workflow.steps.map(step => step.step_number), translated.steps.map(step => step.step_number));
    for (const step of translated.steps) {
      assert.ok(step.title.trim() && step.objective.trim() && step.what_to_do.trim());
    }
  }
});
