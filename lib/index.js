"use strict";

import path from "path";
import readDir from "read-dir-and-stat";
import camelo from "camelo";

/**
 * HAS_MORE
 * A symbol set to `true` on the directory objects which contain more entries
 * than the ones returned (when the `limit` option is used).
 * @name HAS_MORE
 */
export const HAS_MORE = Symbol("fs-file-tree.hasMore");

/**
 * fsFileTree
 * Get a directory file tree as an object.
 * @name fsFileTree
 * @function
 * @param {string} inputPath The input path.
 * @param {object} opts An object containing the following fields:
 *
 *  - `camelCase` (Boolean): Convert the file names in camelcase format (to be easily accessible using dot notation).
 *  - `all` (Boolean): If `true`, it will include the hidden files/directories.
 *  - `maxDepth` (Number): The maximum depth of the traversal (default: `Infinity`). With `maxDepth: 1`
 *    only the direct children are returned. The directories which are not traversed
 *    anymore are returned as `{ path, stat }` objects (like the files), so they can be lazy loaded later.
 *  - `type` (String): If `"file"`, only files (and the directories containing them) are included.
 *    If `"directory"`, only the directories are included.
 *  - `filter` (RegExp|Function): A regular expression tested against the file names, or
 *    a function called with the `{ path, stat }` object which should return `true`
 *    to include the file. Directories are always traversed.
 *  - `limit` (Number): The maximum number of entries returned for each directory.
 *    When there are more entries, the `HAS_MORE` symbol is set to `true` on that directory object.
 *  - `offset` (Number): The number of entries to skip in each directory (default: `0`). Use it with `limit` to paginate.
 *
 * @returns {Promise} A promise that resolves to the file tree object.
 */
export default function fsFileTree (inputPath, opts = {}) {
    return walk(inputPath || process.cwd(), opts, 1);
}

async function walk (inputPath, opts, depth) {
    let result = {};

    const maxDepth = opts.maxDepth === undefined ? Infinity : opts.maxDepth;
    const filter = opts.filter instanceof RegExp
                 ? c => opts.filter.test(path.basename(c.path))
                 : opts.filter;

    let items = (await readDir(inputPath)).filter(c => {
        const isDir = c.stat.isDirectory();

        if (path.basename(c.path).charAt(0) === "." && !opts.all) {
            return false;
        }

        if (opts.type === "directory" && !isDir) {
            return false;
        }

        if (!isDir && filter && !filter(c)) {
            return false;
        }

        return true;
    });

    if (opts.limit !== undefined || opts.offset) {
        const offset = opts.offset || 0;
        const end = opts.limit === undefined ? items.length : offset + opts.limit;
        items.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
        if (items.length > end) {
            result[HAS_MORE] = true;
        }
        items = items.slice(offset, end);
    }

    await Promise.all(items.map(c => {
        let basename = path.basename(c.path);

        if (opts.camelCase) {
            basename = camelo(basename);
        }

        if (c.stat.isDirectory() && depth < maxDepth) {
            return walk(c.path, opts, depth + 1).then(res => {
                result[basename] = res;
            });
        }

        result[basename] = c;
    }));

    return result;
}
