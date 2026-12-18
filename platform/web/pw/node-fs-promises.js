// `import fs from 'node:fs/promises'` inside the in-browser runner.
import { fsPromises } from './node.js';
export default fsPromises;
export const { readFile, writeFile, appendFile, mkdir, mkdtemp, rm, unlink, rmdir, rename, copyFile, readdir, stat, access } = fsPromises;
