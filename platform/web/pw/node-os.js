// `import os from 'node:os'` inside the in-browser runner.
import { os } from './node.js';
export default os;
export const { tmpdir, homedir, EOL, platform, type, hostname, cpus, arch } = os;
