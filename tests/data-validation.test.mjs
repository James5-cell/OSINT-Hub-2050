import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile}from'node:fs/promises';
import{validateLocalData}from'../scripts/lib/validate-local-data.mjs';
const base={};for(const[key,file]of Object.entries({tools:'tools.json',intents:'search/intents.json',goals:'search/goals.json',guides:'search/guides.json',capabilities:'search/capabilities.json',tasks:'search/tasks.json'}))base[key]=JSON.parse(await readFile(new URL('../apps/web/data/'+file,import.meta.url),'utf8'));
test('rejects an invalid task source before generated files are written',()=>{const d=structuredClone(base);d.tasks[0].fallback='missing-resource';assert.throws(()=>validateLocalData(d),/Ineligible task source/)});
test('rejects unsupported input spellings and missing capability metadata',()=>{const d=structuredClone(base);d.capabilities[0].accepted_inputs=['preson'];assert.throws(()=>validateLocalData(d),/Unknown input/);const e=structuredClone(base);e.capabilities=e.capabilities.filter(c=>c.tool_id!=='linkedin');assert.throws(()=>validateLocalData(e),/Missing capability/)});
test('rejects invalid exercise answers and missing translations',()=>{const d=structuredClone(base);d.tasks[0].exercise.correct=99;assert.throws(()=>validateLocalData(d),/Invalid exercise answer/);const e=structuredClone(base);e.tasks[0].no_result['zh-TW']='';assert.throws(()=>validateLocalData(e),/Missing/)});
test('rejects impossible documentation dates',()=>{const d=structuredClone(base);d.guides[0].source_checked_at='2026-02-31';assert.throws(()=>validateLocalData(d),/Invalid source date/)});

test('requires intent targets and validates guide and capability metadata before generation', () => {
  for (const [edit, message] of [
    [data => { delete data.intents[0].targets; }, /intent targets/],
    [data => { data.guides[0].source_status = 'unverified-value'; }, /source status/],
    [data => { data.guides[0].regions = ['invalid-region']; }, /guide region/],
    [data => { data.capabilities[0].stage = 'invalid-stage'; }, /capability kind, stage/],
  ]) {
    const edited = structuredClone(base);
    edit(edited);
    assert.throws(() => validateLocalData(edited), message);
  }
});

test('the public reference retains usage cautions and provenance statuses', async () => {
  const feed = await readFile(new URL('../apps/web/public/llms-full.txt', import.meta.url), 'utf8');
  const sections = new Map(feed.split('\n### ').slice(1).map(section => [section.split('\n')[0], section]));
  const { eligible, guideMap } = validateLocalData(base);
  for (const tool of base.tools.filter(tool => eligible.has(tool.id))) {
    const section = sections.get(tool.name);
    assert.ok(section, `${tool.id} is missing from the feed`);
    assert.ok(section.includes(tool.review?.status === 'manually_reviewed'
      ? 'Review: Manually reviewed' : 'Review: Pending human review'));
    if (tool.ethical_flag) assert.ok(section.includes(`Usage caution: ${tool.ethics_note.replace(/\r?\n/g, ' ')}`));
    const guide = guideMap.get(tool.id);
    if (guide?.source_status === 'documented') assert.ok(section.includes(`Source documentation checked ${guide.source_checked_at}: ${guide.source_url}`));
  }
});
