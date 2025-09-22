"use client";

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useState, useCallback } from 'react'
import { 
  Bold, 
  Italic, 
  Code, 
  Heading1, 
  Heading2, 
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Type,
  ChevronRight,
  Plus
} from 'lucide-react'
import { Button } from '../ui'
import { cn } from '@/lib/utils'

interface NotionEditorProps {
  fileId: string;
  initialContent?: string;
  onContentChange?: (content: string) => void;
}

// Block Menu Component
function BlockMenu({ editor, isOpen, onClose }: { 
  editor: any; 
  isOpen: boolean; 
  onClose: () => void;
}) {
  const insertBlock = (type: string) => {
    switch (type) {
      case 'heading1':
        editor.chain().focus().toggleHeading({ level: 1 }).run()
        break
      case 'heading2':
        editor.chain().focus().toggleHeading({ level: 2 }).run()
        break
      case 'heading3':
        editor.chain().focus().toggleHeading({ level: 3 }).run()
        break
      case 'bulletList':
        editor.chain().focus().toggleBulletList().run()
        break
      case 'orderedList':
        editor.chain().focus().toggleOrderedList().run()
        break
      case 'blockquote':
        editor.chain().focus().toggleBlockquote().run()
        break
      case 'codeBlock':
        editor.chain().focus().toggleCodeBlock().run()
        break
      case 'horizontalRule':
        editor.chain().focus().setHorizontalRule().run()
        break
      default:
        editor.chain().focus().setParagraph().run()
    }
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="absolute z-50 mt-2 w-72 rounded-lg border bg-background p-2 shadow-lg">
      <div className="text-xs font-medium text-muted-foreground mb-2 px-2">
        BASIC BLOCKS
      </div>
      <div className="space-y-1">
        {[
          { key: 'text', label: 'Text', desc: 'Just start writing with plain text.', icon: Type },
          { key: 'heading1', label: 'Heading 1', desc: 'Big section heading.', icon: Heading1 },
          { key: 'heading2', label: 'Heading 2', desc: 'Medium section heading.', icon: Heading2 },
          { key: 'heading3', label: 'Heading 3', desc: 'Small section heading.', icon: Heading3 },
          { key: 'bulletList', label: 'Bulleted list', desc: 'Create a simple bulleted list.', icon: List },
          { key: 'orderedList', label: 'Numbered list', desc: 'Create a list with numbering.', icon: ListOrdered },
          { key: 'blockquote', label: 'Quote', desc: 'Capture a quote.', icon: Quote },
          { key: 'codeBlock', label: 'Code', desc: 'Capture a code snippet.', icon: Code },
          { key: 'horizontalRule', label: 'Divider', desc: 'Visually divide blocks.', icon: Minus }
        ].map(({ key, label, desc, icon: Icon }) => (
          <Button
            key={key}
            variant="ghost"
            className="w-full justify-start h-auto p-2 text-left"
            onClick={() => insertBlock(key)}
          >
            <Icon size={18} className="mr-3 flex-shrink-0" />
            <div>
              <div className="font-medium">{label}</div>
              <div className="text-xs text-muted-foreground">{desc}</div>
            </div>
          </Button>
        ))}
      </div>
    </div>
  )
}

// Floating Toolbar Component  
function FloatingToolbar({ editor }: { editor: any }) {
  if (!editor) return null

  const { from, to, empty } = editor.state.selection
  
  if (empty) return null

  return (
    <div className="flex items-center gap-1 rounded-lg border bg-background p-1 shadow-lg">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={cn(
          "h-8 w-8 p-0",
          editor.isActive('bold') && "bg-muted"
        )}
      >
        <Bold size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn(
          "h-8 w-8 p-0",
          editor.isActive('italic') && "bg-muted"
        )}
      >
        <Italic size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={cn(
          "h-8 w-8 p-0",
          editor.isActive('code') && "bg-muted"
        )}
      >
        <Code size={14} />
      </Button>
    </div>
  )
}

export function NotionEditor({ fileId, initialContent, onContentChange }: NotionEditorProps) {
  const [isBlockMenuOpen, setIsBlockMenuOpen] = useState(false)
  const [blockMenuPosition, setBlockMenuPosition] = useState({ x: 0, y: 0 })

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading') {
            return `Heading ${node.attrs.level}`
          }
          return 'Type / for commands'
        },
      }),
    ],
    content: initialContent || '<p></p>',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      onContentChange?.(html)
    },
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-[calc(100vh-200px)] px-8 py-4',
      },
      handleKeyDown: (view, event) => {
        // Handle slash command
        if (event.key === '/' && !event.ctrlKey && !event.metaKey) {
          const { state } = view
          const { from } = state.selection
          const coords = view.coordsAtPos(from)
          
          setBlockMenuPosition({
            x: coords.left,
            y: coords.bottom + window.scrollY
          })
          setIsBlockMenuOpen(true)
          
          // Prevent the slash from being inserted
          event.preventDefault()
          return true
        }
        
        // Close block menu on escape
        if (event.key === 'Escape' && isBlockMenuOpen) {
          setIsBlockMenuOpen(false)
          return true
        }
        
        return false
      }
    }
  })

  const handleBlockMenuClose = useCallback(() => {
    setIsBlockMenuOpen(false)
  }, [])

  if (!editor) {
    return <div>Loading editor...</div>
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Document Title */}
      <div className="px-8 pt-8 pb-4">
        <input
          type="text"
          placeholder="Untitled"
          className="text-4xl font-bold bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted-foreground"
          defaultValue=""
        />
      </div>
      
      {/* Editor Content */}
      <div className="relative">
        <EditorContent editor={editor} />
        
        {/* Block Menu */}
        {isBlockMenuOpen && (
          <div 
            style={{ 
              position: 'absolute', 
              left: blockMenuPosition.x, 
              top: blockMenuPosition.y - window.scrollY 
            }}
          >
            <BlockMenu 
              editor={editor} 
              isOpen={isBlockMenuOpen} 
              onClose={handleBlockMenuClose} 
            />
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="text-xs text-muted-foreground p-4 text-center border-t">
        {editor.storage.characterCount?.characters() || 0} characters • File: {fileId}
      </div>
    </div>
  )
}