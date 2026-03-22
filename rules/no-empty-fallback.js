/**
 * ESLint rule to disallow fallback to empty string patterns.
 * Patterns like `value || ""` or `value ?? ""` hide missing values
 * instead of handling them explicitly.
 */

export default {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow fallback to empty string patterns",
      recommended: true,
    },
    messages: {
      noEmptyFallback:
        "Avoid fallback to empty string. Handle missing values explicitly or use a meaningful default.",
    },
    schema: [],
  },

  create(context) {
    /**
     * Check if a node is an empty string literal
     */
    function isEmptyStringLiteral(node) {
      return (
        node.type === "Literal" &&
        typeof node.value === "string" &&
        node.value === ""
      );
    }

    /**
     * Check if a node is a template literal with no expressions and empty content
     */
    function isEmptyTemplateLiteral(node) {
      return (
        node.type === "TemplateLiteral" &&
        node.expressions.length === 0 &&
        node.quasis.length === 1 &&
        node.quasis[0].value.raw === ""
      );
    }

    /**
     * Check if right side is an empty string
     */
    function isEmptyString(node) {
      return isEmptyStringLiteral(node) || isEmptyTemplateLiteral(node);
    }

    return {
      // Handle || "" patterns
      LogicalExpression(node) {
        if (
          (node.operator === "||" || node.operator === "??") &&
          isEmptyString(node.right)
        ) {
          context.report({
            node,
            messageId: "noEmptyFallback",
          });
        }
      },
    };
  },
};
