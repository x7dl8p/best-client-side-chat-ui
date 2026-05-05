import { Message, MessageAttachment, MessageContent } from "@/types/chat";
import { getFile } from "@/utils/indexedDb";

/**
 * Extracts text content from a message that can be either string or multimodal content
 */
export const getTextFromContent = (
  content: string | MessageContent[]
): string => {
  if (typeof content === "string") return content;

  try {
    const textContent = content.find(
      (item) => item.type === "text" && !item.hidden
    );
    return textContent?.text || "";
  } catch {
    return "";
  }
};

/**
 * Converts a File object to a base64 data URL
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert file to base64"));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
};

/**
 * Converts a Message object to the format expected by the Vercel AI SDK
 */
export const convertMessageForAPI = async (
  message: Message
): Promise<{ role: string; content: string | MessageContent[] }> => {
  if (typeof message.content === "string") {
    return {
      role: message.role,
      content: message.content,
    };
  }

  const cleanedContent = await Promise.all(
    message.content.map(async (item) => {
      if (item.type === "text") {
        const { thinking, citations, ...cleanItem } = item;
        return cleanItem;
      }

      if (item.type === "image_url" && item.image_url) {
        const { url, storageId } = item.image_url;
        if ((!url || url === "") && storageId) {
          try {
            const file = await getFile(storageId);
            if (file) {
              const base64Url = await fileToBase64(file);
              return {
                ...item,
                image_url: { ...item.image_url, url: base64Url },
              };
            }
          } catch (error) {
            console.error("Failed to fetch image from IndexedDB:", error);
          }
        }
      }
      return item;
    })
  );

  return {
    role: message.role,
    content: cleanedContent,
  };
};

/**
 * Creates a simple text message
 */
export const createTextMessage = (
  role: string,
  text: string
): Message => {
  return {
    role,
    content: text,
  };
};

/**
 * Creates a multimodal message with text and attachments
 */
export const createMultimodalMessage = (
  role: string,
  text: string,
  attachments: MessageAttachment[]
): Message => {
  const content: MessageContent[] = [];

  if (text.trim().length > 0) {
    content.push({ type: "text", text });
  }

  attachments.forEach((attachment) => {
    if (attachment.type === "image") {
      content.push({
        type: "image_url",
        image_url: {
          url: attachment.dataUrl,
          storageId: attachment.storageId,
        },
      });
    } else {
      content.push({
        type: "file",
        file: {
          url: attachment.dataUrl,
          name: attachment.name,
          mimeType: attachment.mimeType,
          size: attachment.size,
          storageId: attachment.storageId,
        },
      });

      if (attachment.textContent && attachment.textContent.trim().length > 0) {
        content.push({
          type: "text",
          text: `File attachment (${attachment.name}):\n\n${attachment.textContent}`,
          hidden: true,
        });
      }
    }
  });

  if (content.length === 0) return { role, content: "" };

  return { role, content };
};

/**
 * Strips image and file data from a single message for storage optimization.
 */
export const stripImageDataFromSingleMessage = (msg: Message): Message => {
  if (Array.isArray(msg.content)) {
    return {
      ...msg,
      content: msg.content.map((item) => {
        if (item.type === "image_url" && item.image_url?.storageId) {
          return {
            ...item,
            image_url: { ...item.image_url, url: "" },
          };
        }
        if (item.type === "file" && item.file?.storageId) {
          return {
            ...item,
            file: { ...item.file, url: "" },
          };
        }
        return item;
      }),
    };
  }
  return msg;
};

export const stripImageDataFromMessages = (messages: Message[]): Message[] => {
  return messages.map(stripImageDataFromSingleMessage);
};

/**
 * Extracts thinking tags from streaming AI response chunks.
 */
export const extractThinkingFromStream = (
  chunk: string,
  accumulatedThinking: string = ""
): {
  thinking: string;
  content: string;
  isInThinking: boolean;
} => {
  const thinkingStart = /<(?:antml:)?thinking>/;
  const thinkingEnd = /<\/(?:antml:)?thinking>/;

  let thinking = accumulatedThinking;
  let content = "";
  let isInThinking =
    accumulatedThinking.length > 0 &&
    !accumulatedThinking.includes("</thinking>");

  if (isInThinking) {
    const endMatch = chunk.match(thinkingEnd);
    if (endMatch) {
      const endIndex = chunk.indexOf(endMatch[0]);
      thinking += chunk.slice(0, endIndex);
      content = chunk.slice(endIndex + endMatch[0].length);
      isInThinking = false;
    } else {
      thinking += chunk;
    }
  } else {
    const startMatch = chunk.match(thinkingStart);
    if (startMatch) {
      const startIndex = chunk.indexOf(startMatch[0]);
      content = chunk.slice(0, startIndex);

      const remainingChunk = chunk.slice(startIndex + startMatch[0].length);
      const endMatch = remainingChunk.match(thinkingEnd);

      if (endMatch) {
        const endIndex = remainingChunk.indexOf(endMatch[0]);
        thinking = remainingChunk.slice(0, endIndex);
        content += remainingChunk.slice(endIndex + endMatch[0].length);
        isInThinking = false;
      } else {
        thinking = remainingChunk;
        isInThinking = true;
      }
    } else {
      content = chunk;
    }
  }

  return { thinking, content, isInThinking };
};
