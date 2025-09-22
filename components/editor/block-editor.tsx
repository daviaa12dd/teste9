"use client";

import { useState, useRef } from "react";
import DOMPurify from "dompurify";

interface BlockEditorProps {
  fileId: string;
  initialContent?: string;
  onContentChange?: (content: string) => void;
}

export function BlockEditor({
  fileId,
  initialContent,
  onContentChange,
}: BlockEditorProps) {
  const [content, setContent] = useState(initialContent || "");
  const editorRef = useRef<HTMLDivElement>(null);

  const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
    const rawContent = e.currentTarget.innerHTML;
    const sanitizedContent = DOMPurify.sanitize(rawContent, {
      FORBID_ATTR: ["onerror", "onload", "onclick"],
      FORBID_TAGS: ["script", "object", "embed"],
    });
    setContent(sanitizedContent);
    onContentChange?.(sanitizedContent);
  };

  const formatText = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-2 mb-4">
        <div className="flex gap-1 flex-wrap">
          <button
            onClick={() => formatText("bold")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            <strong>B</strong>
          </button>
          <button
            onClick={() => formatText("italic")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            <em>I</em>
          </button>
          <button
            onClick={() => formatText("underline")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            <u>U</u>
          </button>
          <button
            onClick={() => formatText("formatBlock", "h1")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            H1
          </button>
          <button
            onClick={() => formatText("formatBlock", "h2")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            H2
          </button>
          <button
            onClick={() => formatText("formatBlock", "h3")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            H3
          </button>
          <button
            onClick={() => formatText("insertUnorderedList")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            Lista
          </button>
          <button
            onClick={() => formatText("insertOrderedList")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            Lista Numerada
          </button>
          <button
            onClick={() => formatText("insertHorizontalRule")}
            className="px-3 py-1 rounded text-sm hover:bg-blue-100 border border-gray-300"
          >
            Linha
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="min-h-screen bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleContentChange}
          onPaste={(e) => {
            e.preventDefault();
            const paste =
              e.clipboardData?.getData("text/html") ||
              e.clipboardData?.getData("text/plain") ||
              "";
            const sanitized = DOMPurify.sanitize(paste, {
              FORBID_ATTR: ["onerror", "onload", "onclick"],
              FORBID_TAGS: ["script", "object", "embed"],
            });
            document.execCommand("insertHTML", false, sanitized);
          }}
          className="min-h-[calc(100vh-200px)] focus:outline-none prose prose-lg max-w-none"
          style={{
            lineHeight: "1.6",
            fontSize: "16px",
          }}
          data-placeholder="Comece a escrever seu documento aqui..."
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(content, {
              FORBID_ATTR: ["onerror", "onload", "onclick"],
              FORBID_TAGS: ["script", "object", "embed"],
            }),
          }}
        />
      </div>

      {/* Status bar */}
      <div className="text-xs text-gray-500 p-2 text-center bg-gray-50 rounded-b-lg">
        {content.replace(/<[^>]*>/g, "").length} caracteres • Arquivo: {fileId}
      </div>
    </div>
  );
}
