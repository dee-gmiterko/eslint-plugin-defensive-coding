/**
 * ESLint rule to disallow re-exports.
 * Re-exports create confusion about the source of truth and complicate dependency management.
 * All imports should come directly from the source module. Or proper barell (index) files.
 */

export default {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow re-exporting modules or types from other modules",
      recommended: true,
    },
    messages: {
      noReExport:
        "Re-exports are not allowed. Import directly from the source module ({{ source }}) where needed.",
    },
    schema: [],
  },

  create(context) {
    const filename = context.filename;
    const isIndexFile = /\/index\.(js|ts|cjs|mjs|jsx|tsx)$/.test(filename);

    if (isIndexFile) {
      return {};
    }

    return {
      // Catch: export { Something } from './module'
      // Catch: export type { Something } from './module'
      ExportNamedDeclaration(node) {
        if (node.source) {
          context.report({
            node,
            messageId: "noReExport",
            data: {
              source: node.source.value,
            },
          });
        }
      },

      // Catch: export * from './module'
      // Catch: export * as Something from './module'
      ExportAllDeclaration(node) {
        context.report({
          node,
          messageId: "noReExport",
          data: {
            source: node.source.value,
          },
        });
      },
    };
  },
};
