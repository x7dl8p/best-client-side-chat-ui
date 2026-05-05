"use client";

import { useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { FileText } from "lucide-react";
import type { MessageContent as ChatMessageContent } from "@/types/chat";
import SourcesDropdown from "./SourcesDropdown";

interface MessageContentProps {
  content: string | ChatMessageContent[];
  citations?: string[];
  annotations?: import("@/types/chat").AnnotationData[];
}

function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    let hostname = urlObj.hostname;
    if (hostname.startsWith("www.")) {
      hostname = hostname.slice(4);
    }
    return hostname;
  } catch {
    return url;
  }
}

function processCitations(text: string, citations?: string[]): string {
  if (!citations || citations.length === 0) {
    return text;
  }

  return text.replace(/\[(\d+)\]/g, (match, num) => {
    const index = parseInt(num, 10) - 1;
    if (index >= 0 && index < citations.length) {
      const url = citations[index];
      const domain = extractDomain(url);
      return `[${domain}](${url})`;
    }
    return match;
  });
}

function processAnnotations(
  text: string,
  annotations?: import("@/types/chat").AnnotationData[]
): string {
  if (!annotations || annotations.length === 0) {
    return text;
  }

  const sortedAnnotations = [...annotations].sort(
    (a, b) => b.start_index - a.start_index
  );

  let result = text;
  for (const annotation of sortedAnnotations) {
    const { start_index, end_index, url, title } = annotation;
    const annotatedText = result.substring(start_index, end_index);
    const markdownLink = `[${annotatedText}](${url} "${title}")`;
    result =
      result.substring(0, start_index) +
      markdownLink +
      result.substring(end_index);
  }

  return result;
}

export default function MessageContentRenderer({
  content,
  citations,
  annotations,
}: MessageContentProps) {
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  if (typeof content === "string") {
    let processedContent = processAnnotations(content, annotations);
    processedContent = processCitations(processedContent, citations);
    return (
      <div className="space-y-2">
        <MarkdownRenderer content={processedContent} />
        <SourcesDropdown citations={citations} annotations={annotations} />
      </div>
    );
  }

  // Separate text, image, and file content
  const textItems = content.filter((item) => item.type === "text" && !item.hidden);
  const imageItems = content.filter((item) => item.type === "image_url");
  const fileItems = content.filter((item) => item.type === "file");

  // Collect citations and annotations
  let allCitations = citations ? [...citations] : [];
  let allAnnotations = annotations ? [...annotations] : [];

  for (const item of textItems) {
    if (item.citations) allCitations.push(...item.citations);
    if (item.annotations) allAnnotations.push(...item.annotations);
  }

  allCitations = Array.from(new Set(allCitations));

  return (
    <div className="space-y-4">
      {/* Render text content */}
      {textItems.map((item, index) => {
        let processedText = processAnnotations(item.text || "", item.annotations || annotations);
        processedText = processCitations(processedText, item.citations || citations);
        return <MarkdownRenderer key={`text-${index}`} content={processedText} />;
      })}

      {/* Render images */}
      {imageItems.length > 0 && (
        <div className="flex flex-wrap gap-4 mt-2">
          {imageItems.map((item, index) => {
            const url = item.image_url?.url || item.image_url?.storageId; // storageId used as fallback for now
            if (!url) return null;
            
            return (
              <div
                key={`img-${index}`}
                className="relative overflow-hidden rounded-xl border border-border bg-muted/30"
                style={{ width: "min(400px, 100%)", minHeight: "100px" }}
              >
                {!loadedImages[index] && (
                  <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50">
                    <div className="h-6 w-6 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                  </div>
                )}
                <img
                  src={url}
                  alt="Message Attachment"
                  className={`w-full h-auto block transition-opacity duration-300 ${loadedImages[index] ? "opacity-100" : "opacity-0"}`}
                  onLoad={() => setLoadedImages(prev => ({ ...prev, [index]: true }))}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Render files */}
      {fileItems.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {fileItems.map((item, index) => (
            <div
              key={`file-${index}`}
              className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/30 w-[240px] max-w-full"
            >
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{item.file?.name || "File"}</p>
                <p className="text-[10px] uppercase text-muted-foreground">
                  {item.file?.mimeType?.split("/")[1] || "Document"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <SourcesDropdown citations={allCitations} annotations={allAnnotations} />
    </div>
  );
}
