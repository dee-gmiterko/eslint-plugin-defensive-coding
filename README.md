# eslint-plugin-defensive-coding

ESLint rules collection of things I do not want to see in code review again. Plugin detects defensive coding anti-patterns and helps enforce better coding practices.

## Installation

```bash
npm install eslint-plugin-defensive-coding --save-dev
```

## Usage

Add to your ESLint configuration (Flat Config):

```js
import defensiveCoding from "eslint-plugin-defensive-coding";

export default [
  {
    plugins: {
      "defensive-coding": defensiveCoding,
    },
    rules: {
      "defensive-coding/no-empty-fallback": "error",
      "defensive-coding/no-re-exports": "error",
      "defensive-coding/no-dynamic-import": "error",
      "defensive-coding/no-emojis-in-script": "error",
      "defensive-coding/no-emojis-in-component": "error",
    },
  },
];
```

Or use the recommended config:

```js
import defensiveCoding from "eslint-plugin-defensive-coding";

export default [
  defensiveCoding.configs.flat.recommended
];
```

## Rules

### `no-empty-fallback`

Disallows fallback to empty string patterns like `value || ""` or `value ?? ""`. Such patterns can hide missing values instead of handling them explicitly.

```js
// ❌ Incorrect
const text = response.text || "";

// ✅ Correct
if (response.text) {
  const text = response.text; // Handle missing values properly
}
```

### `no-re-exports`

Disallows re-exporting modules or types from other modules (except in `index` files). Re-exports create confusion about the source of truth and complicate dependency management.

```js
// ❌ Incorrect
export { Something } from './module';
export * from './another-module';

// ✅ Correct
// Import directly from the source module at the place of use, dont hide sources
import { Something } from './module';
```

### `no-dynamic-import`

Disallows dynamic `import()` expressions and inline TypeScript type imports (e.g., `import('...').Type`). You should always use static imports at the top of the file.

```ts
// ❌ Incorrect
const module = await import('./module');
type MyType = import('./types').MyType;

// ✅ Correct
import { module } from './module';
import type { MyType } from './types';
```

### `no-emojis-in-script` & `no-emojis-in-component`

Disallows emoji characters in source code. The rules adapt based on file type:

- **`no-emojis-in-component`**: For component files (`.jsx`, `.tsx`, `.astro`), suggests using a proper icon component.
- **`no-emojis-in-script`**: For script files (`.js`, `.ts`), simply reports that the emoji should not be used.

#### Examples

**Component files:**
```jsx
// ❌ Incorrect
<span>🎥 Watch live</span>

// ✅ Correct
<span><VideoIcon /> Watch live</span>
```

**Script files:**
```js
// ❌ Incorrect
console.log("🚀 Starting server...");

// ✅ Correct
console.log("Starting server...");
```
