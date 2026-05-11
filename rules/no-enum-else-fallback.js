/**
 * ESLint rule to require `else throw` on if/else-if chains that compare
 * an enum-like variable (union of string literals) against literal values.
 *
 * Bad (no else):
 *   if (type === "a") {...}
 *   else if (type === "b") {...}    // adding new enum value goes unhandled
 *
 * Bad (fallback else):
 *   if (type === "a") {...}
 *   else if (type === "b") {...}
 *   else { doSomething(); }         // silently handles unknown enum values
 *
 * Good:
 *   if (type === "a") {...}
 *   else if (type === "b") {...}
 *   else { throw new Error("unknown: " + type); }
 */

import { ESLintUtils } from "@typescript-eslint/utils";
import ts from "typescript";

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require `else throw` on if/else-if chains comparing enum-like variable to string literals",
      recommended: true,
    },
    messages: {
      missingElseThrow:
        "If/else-if chain on enum-like variable '{{ varName }}' is missing a final `else { throw ... }`. Adding a new enum value would go silently unhandled.",
      nonThrowElse:
        "Final `else` block in chain on enum-like variable '{{ varName }}' must be a single `throw` statement. Current `else` silently handles unknown enum values.",
    },
    schema: [],
  },

  create(context) {
    const services = ESLintUtils.getParserServices(context);
    const checker = services.program.getTypeChecker();

    function isStringLiteralNode(node) {
      return node.type === "Literal" && typeof node.value === "string";
    }

    function extractIdentifierLiteralCheck(expr) {
      if (expr?.type !== "BinaryExpression") return null;
      if (expr.operator !== "===" && expr.operator !== "==") return null;

      if (expr.left.type === "Identifier" && isStringLiteralNode(expr.right)) {
        return { identifierNode: expr.left };
      }
      if (expr.right.type === "Identifier" && isStringLiteralNode(expr.left)) {
        return { identifierNode: expr.right };
      }
      return null;
    }

    function walkChain(node) {
      const conditions = [];
      let current = node;
      let varName = null;
      let firstIdentifierNode = null;

      while (current && current.type === "IfStatement") {
        const check = extractIdentifierLiteralCheck(current.test);
        if (!check) return null;

        if (varName === null) {
          varName = check.identifierNode.name;
          firstIdentifierNode = check.identifierNode;
        } else if (check.identifierNode.name !== varName) {
          return null;
        }

        conditions.push(check);

        if (current.alternate?.type === "IfStatement") {
          current = current.alternate;
        } else {
          return { varName, conditions, finalElse: current.alternate, firstIdentifierNode, lastIf: current };
        }
      }

      return null;
    }

    function isThrowOnlyBlock(block) {
      if (!block) return false;
      if (block.type === "ThrowStatement") return true;
      if (block.type !== "BlockStatement") return false;
      const statements = block.body.filter((s) => s.type !== "EmptyStatement");
      return statements.length === 1 && statements[0].type === "ThrowStatement";
    }

    function isUnionOfStringLiterals(type) {
      if (!type.isUnion()) return false;
      return type.types.every((t) => (t.flags & ts.TypeFlags.StringLiteral) !== 0);
    }

    return {
      IfStatement(node) {
        // Skip nested if statements that are part of a parent chain
        if (node.parent?.type === "IfStatement" && node.parent.alternate === node) {
          return;
        }

        const chain = walkChain(node);
        if (!chain) return;
        if (chain.conditions.length < 2) return;

        // Check if the variable is enum-like (union of string literals)
        const tsNode = services.esTreeNodeToTSNodeMap.get(chain.firstIdentifierNode);
        const type = checker.getTypeAtLocation(tsNode);
        if (!isUnionOfStringLiterals(type)) return;

        // Enum-like chain: require else throw
        if (!chain.finalElse) {
          context.report({
            node: chain.lastIf,
            messageId: "missingElseThrow",
            data: { varName: chain.varName },
          });
          return;
        }

        if (!isThrowOnlyBlock(chain.finalElse)) {
          context.report({
            node: chain.finalElse,
            messageId: "nonThrowElse",
            data: { varName: chain.varName },
          });
        }
      },
    };
  },
};
