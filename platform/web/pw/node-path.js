// `import path from 'node:path'` inside the in-browser runner (posix paths).
import { path } from './node.js';
export default path;
export const { sep, delimiter, join, resolve, normalize, dirname, basename, extname, relative, isAbsolute, parse, format, posix } = path;
