/**
 * ESLint rule to disallow dynamic import() expressions and inline TypeScript type imports.
 * Always use static imports at the top of the file.
 */

export default {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow dynamic import() expressions and inline TypeScript type imports",
      recommended: true,
    },
    messages: {
      noDynamicImport:
        "Dynamic imports are not allowed. Use static imports at the top of the file instead.",
      noInlineTypeImport:
        "Inline type imports (import('...').Type) are not allowed. Use 'import type { Type } from \"...\"' at the top of the file instead.",
    },
    schema: [],
  },

  create(context) {
    return {
      ImportExpression(node) {
        context.report({
          node,
          messageId: "noDynamicImport",
        });
      },
      TSImportType(node) {
        context.report({
          node,
          messageId: "noInlineTypeImport",
        });
      },
    };
  },
};
