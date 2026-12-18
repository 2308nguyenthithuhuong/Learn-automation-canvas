// Prints one machine-readable line per step/test so the orchestrator can stream progress live.
const now = () => Date.now();
export default class StreamReporter {
  onTestBegin(test) { console.log(`@@TEST_BEGIN ${now()} ${JSON.stringify(test.title)}`); }
  onStepBegin(test, result, step) { if (step.category === 'test.step' || step.category === 'pw:api' || step.category === 'expect') console.log(`@@STEP_BEGIN ${now()} ${step.category} ${JSON.stringify(step.title)}`); }
  onStepEnd(test, result, step) { if (step.category === 'test.step' || step.category === 'pw:api' || step.category === 'expect') console.log(`@@STEP_END ${now()} ${step.error ? 'failed' : 'passed'} ${step.duration}ms ${JSON.stringify(step.title)}`); }
  onTestEnd(test, result) { console.log(`@@TEST_END ${now()} ${result.status} ${result.duration}ms ${JSON.stringify(test.title)}${result.error ? ' ' + JSON.stringify(String(result.error.message).split('\n')[0].slice(0, 300)) : ''}`); }
}
