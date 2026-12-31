/* oxlint-disable no-new -- sverka authoring DSL: constructors register
   themselves into the pipeline graph as a side effect; the values are the
   registrations, there is nothing to assign. */
import { changeRequest, Entry, manual, Pipeline, Project, push, ShellStep } from '@sverka/workflow';

const proj = new Project('nx-devkit-plugins');
const ci = new Pipeline(proj, 'ci', {
  permissions: { contents: 'read' },
});

const build = new ShellStep(ci, 'build', {
  command: 'bun run build',
});
const typecheck = new ShellStep(ci, 'typecheck', {
  command: 'bunx nx run-many -t typecheck',
  dependsOn: [build.node.id],
});
const lint = new ShellStep(ci, 'lint', {
  command: 'bun run lint',
  dependsOn: [build.node.id],
});
const test = new ShellStep(ci, 'test', {
  command: 'bun run test',
  dependsOn: [build.node.id],
});
const specCheck = new ShellStep(ci, 'spec-check', {
  command: 'bun run check:spec',
  dependsOn: [build.node.id],
});
// AGENTS.md requires the demo e2e gate among the verification commands —
// a green sverka run must cover it.
const e2e = new ShellStep(ci, 'e2e', {
  command: 'bash scripts/e2e.sh',
  dependsOn: [build.node.id],
});

const roots = [typecheck.node.id, lint.node.id, test.node.id, specCheck.node.id, e2e.node.id];
new Entry(ci, 'on-push', { trigger: push(), roots });
new Entry(ci, 'on-pr', { trigger: changeRequest(), roots });
new Entry(ci, 'manual', { trigger: manual(), roots });

export default proj;
