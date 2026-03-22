import { isComponentFile, emojiRegex } from "../utils.js";

export default {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow emoji characters in React components",
      recommended: true,
    },
    fixable: "code",
    hasSuggestions: false,
    messages: {
      noEmojiComponent: "Emoji '{{emoji}}' should not be used in source code. Use a proper icon component or svg instead.",
    },
    schema: [],
  },

  create(context) {
    const sourceCode = context.sourceCode || context.getSourceCode();
    const filename = context.filename || context.getFilename();
    const isComponent = isComponentFile(filename);

    if(!isComponent) {
      // auto pass for non-components
      return {};
    }

    return {
      Program() {
        const text = sourceCode.getText();
        let match;

        // Reset regex state
        emojiRegex.lastIndex = 0;

        while ((match = emojiRegex.exec(text)) !== null) {
          const emoji = match[0];
          const startIndex = match.index;
          const endIndex = startIndex + emoji.length;

          // Convert index to location
          const loc = {
            start: sourceCode.getLocFromIndex(startIndex),
            end: sourceCode.getLocFromIndex(endIndex),
          };

          context.report({
            loc,
            messageId: "noEmojiScript",
            data: {
              emoji,
            },
          });
        }
      },
    };
  },
};
