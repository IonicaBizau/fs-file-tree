## Documentation

You can see below the API reference of this module.

### HAS_MORE <sup><small><kbd>value</kbd></small></sup>

A symbol set to `true` on the directory objects which contain more entries than the ones returned (when the `limit` option is used).

### `fsFileTree(inputPath, opts)` <sup><small><kbd>function</kbd></small></sup>

Get a directory file tree as an object.

#### Params
- **string** `inputPath`: The input path.
- **object** `opts`: An object containing the following fields:

 - `camelCase` (Boolean): Convert the file names in camelcase format (to be easily accessible using dot notation).
 - `all` (Boolean): If `true`, it will include the hidden files/directories.
 - `maxDepth` (Number): The maximum depth of the traversal (default: `Infinity`). With `maxDepth: 1` only the direct children are returned. The directories which are not traversed anymore are returned as `{ path, stat }` objects (like the files), so they can be lazy loaded later.
 - `type` (String): If `"file"`, only files (and the directories containing them) are included. If `"directory"`, only the directories are included.
 - `filter` (RegExp|Function): A regular expression tested against the file names, or a function called with the `{ path, stat }` object which should return `true` to include the file. Directories are always traversed.
 - `limit` (Number): The maximum number of entries returned for each directory. When there are more entries, the `HAS_MORE` symbol is set to `true` on that directory object.
 - `offset` (Number): The number of entries to skip in each directory (default: `0`). Use it with `limit` to paginate.

#### Return
- **Promise** A promise that resolves to the file tree object.

