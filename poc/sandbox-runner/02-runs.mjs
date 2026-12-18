// Sequential learner runs to measure real time-to-result, CPU, memory and transfer.
import { runSpec, log } from './lib.mjs';

const plan = [
  ['canvas.spec.ts', 'canvas-1-cold'], ...Array.from({ length: 7 }, (_, i) => ['canvas.spec.ts', `canvas-${i + 2}`]),
  ['ws.spec.ts', 'ws-1'], ['ws.spec.ts', 'ws-2'], ['ws.spec.ts', 'ws-3'],
  ['fail.spec.ts', 'fail-1'], ['fail.spec.ts', 'fail-2'],
];
for (const [spec, label] of plan) {
  const { rec } = await runSpec(spec, { label, onLine: ({ ms, line }) => line.startsWith('@@STEP_END') || line.startsWith('@@TEST_END') ? console.log(`   ${label} +${ms}ms ${line.slice(0, 140)}`) : null });
  log(label, rec.error ? { error: rec.error } : { tests: rec.tests, timings: rec.timings, cpu: rec.inSandboxCpu, metering: rec.metering, artifactBytes: rec.artifactBytes });
}
// Video variant: what a recorded run costs in time, CPU and bytes.
for (const label of ['canvas-video-1', 'canvas-video-2']) {
  const { rec } = await runSpec('canvas.spec.ts', { label, video: 'on' });
  log(label, rec.error ? { error: rec.error } : { tests: rec.tests, timings: rec.timings, cpu: rec.inSandboxCpu, metering: rec.metering, artifactBytes: rec.artifactBytes, artifacts: rec.artifacts });
}
