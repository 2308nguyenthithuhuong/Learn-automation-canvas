// `import fs from 'node:fs'` inside the in-browser runner (an in-memory file system, see node.js).
import { fs } from './node.js';
export default fs;
export const { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, mkdtempSync, rmSync, unlinkSync, rmdirSync, renameSync, copyFileSync, readdirSync, statSync, accessSync, promises, constants } = fs;
