interface ThinkingContent {
  thinking: string;
  content: string;
}

interface ParsedThinking {
  hasThinking: boolean;
  thinking?: string;
  content: string;
}

export const parseThinkingContent = (
  rawContent: string,
  modelId?: string
): ParsedThinking => {
  const provider = modelId ? getProviderFromModel(modelId) : "unknown";
  const patterns = getThinkingPatternsForProvider(provider);

  for (const pattern of patterns) {
    const match = rawContent.match(pattern);
    if (match) {
      const thinking = match[1].trim();
      const content = rawContent.replace(pattern, "").trim();

      if (thinking && thinking.length > 0) {
        return {
          hasThinking: true,
          thinking,
          content: content || rawContent,
        };
      }
    }
  }

  return {
    hasThinking: false,
    content: rawContent,
  };
};

export const extractThinkingFromStream = (
  fullContent: string
): {
  thinking: string;
  content: string;
  isInThinking: boolean;
} => {
  const thinkingStartRegex = /<(?:antml:)?think(?:ing)?>/;
  const thinkingEndRegex = /<\/(?:antml:)?think(?:ing)?>/;

  let thinking = "";
  let content = "";
  let isInThinking = false;

  const startMatch = fullContent.match(thinkingStartRegex);
  if (startMatch) {
    const startIndex = startMatch.index!;
    content = fullContent.slice(0, startIndex);
    
    const afterStart = fullContent.slice(startIndex + startMatch[0].length);
    const endMatch = afterStart.match(thinkingEndRegex);
    
    if (endMatch) {
      thinking = afterStart.slice(0, endMatch.index!);
      content += afterStart.slice(endMatch.index! + endMatch[0].length);
      isInThinking = false;
    } else {
      thinking = afterStart;
      isInThinking = true;
    }
  } else {
    content = fullContent;
  }

  return { thinking, content, isInThinking };
};

const THINKING_CAPABLE_PATTERNS = [
  /claude-3(\.[5-9])?-sonnet/i,
  /claude-3-opus/i,
  /claude-3-haiku/i,
  /sonnet-4/i,
  /opus-4/i,
  /o1(-preview|-mini)?/i,
  /gpt-4o.*thinking/i,
];

const PROVIDER_THINKING_FORMATS = {
  anthropic: [
    /<(?:antml:)?thinking>([\s\S]*?)<\/(?:antml:)?thinking>/,
    /\[THINKING\]([\s\S]*?)\[\/THINKING\]/,
  ],
  openai: [
    /<thinking>([\s\S]*?)<\/thinking>/,
    /^([\s\S]*?)\n\n---\n\n([\s\S]*)$/m,
  ],
};

export const isThinkingCapableModel = (modelId: string): boolean => {
  return THINKING_CAPABLE_PATTERNS.some((pattern) => pattern.test(modelId));
};

export const getProviderFromModel = (modelId: string): string => {
  if (/claude|sonnet|opus|haiku/i.test(modelId)) return "anthropic";
  if (/o1|gpt/i.test(modelId)) return "openai";
  return "unknown";
};

export const getThinkingPatternsForProvider = (provider: string): RegExp[] => {
  return (
    PROVIDER_THINKING_FORMATS[
      provider as keyof typeof PROVIDER_THINKING_FORMATS
    ] || PROVIDER_THINKING_FORMATS.anthropic
  );
};
