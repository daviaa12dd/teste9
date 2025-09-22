"use client";

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import CharacterCount from '@tiptap/extension-character-count'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { createLowlight } from 'lowlight'
import { useState, useCallback, useRef, useEffect } from 'react'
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
  Plus,
  CheckSquare,
  Table as TableIcon,
  Image as ImageIcon,
  Link as LinkIcon,
  Palette,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  MoreHorizontal,
  Sparkles,
  MessageSquare,
  ArrowRight,
  Columns,
  Calendar,
  User,
  Hash,
  Calculator,
  FileText
} from 'lucide-react'
import { Button } from '../ui'
import { cn } from '@/lib/utils'

interface NotionEditorProps {
  fileId: string;
  initialContent?: string;
  onContentChange?: (content: string) => void;
}

// Advanced Block Menu Component
function AdvancedBlockMenu({ editor, isOpen, onClose, position }: { 
  editor: any; 
  isOpen: boolean; 
  onClose: () => void;
  position: { x: number; y: number };
}) {
  const [activeCategory, setActiveCategory] = useState('basic')

  const blockCategories = {
    basic: {
      name: 'Basic blocks',
      blocks: [
        { key: 'text', label: 'Text', desc: 'Just start writing with plain text.', icon: Type },
        { key: 'heading1', label: 'Heading 1', desc: 'Big section heading.', icon: Heading1 },
        { key: 'heading2', label: 'Heading 2', desc: 'Medium section heading.', icon: Heading2 },
        { key: 'heading3', label: 'Heading 3', desc: 'Small section heading.', icon: Heading3 },
        { key: 'bulletList', label: 'Bulleted list', desc: 'Create a simple bulleted list.', icon: List },
        { key: 'orderedList', label: 'Numbered list', desc: 'Create a list with numbering.', icon: ListOrdered },
        { key: 'taskList', label: 'To-do list', desc: 'Track tasks with a to-do list.', icon: CheckSquare },
        { key: 'blockquote', label: 'Quote', desc: 'Capture a quote.', icon: Quote },
        { key: 'codeBlock', label: 'Code', desc: 'Capture a code snippet.', icon: Code },
        { key: 'horizontalRule', label: 'Divider', desc: 'Visually divide blocks.', icon: Minus }
      ]
    },
    database: {
      name: 'Database',
      blocks: [
        { key: 'table', label: 'Table', desc: 'Store and filter data in a table.', icon: TableIcon },
        { key: 'board', label: 'Board', desc: 'Visualize and group data by property.', icon: Columns },
        { key: 'timeline', label: 'Timeline', desc: 'Visualize data in a timeline.', icon: Calendar },
        { key: 'calendar', label: 'Calendar', desc: 'Visualize data in a calendar.', icon: Calendar },
        { key: 'gallery', label: 'Gallery', desc: 'Visualize data as a gallery of cards.', icon: FileText },
        { key: 'list', label: 'List', desc: 'Simple list view for data.', icon: List }
      ]
    },
    media: {
      name: 'Media',
      blocks: [
        { key: 'image', label: 'Image', desc: 'Upload or embed with a link.', icon: ImageIcon },
        { key: 'video', label: 'Video', desc: 'Embed from YouTube, Vimeo, etc.', icon: FileText },
        { key: 'audio', label: 'Audio', desc: 'Embed an audio file.', icon: FileText },
        { key: 'file', label: 'File', desc: 'Upload any file.', icon: FileText }
      ]
    },
    advanced: {
      name: 'Advanced blocks',
      blocks: [
        { key: 'equation', label: 'Equation', desc: 'Display mathematical expressions.', icon: Calculator },
        { key: 'callout', label: 'Callout', desc: 'Make writing stand out.', icon: MessageSquare },
        { key: 'toggle', label: 'Toggle', desc: 'Hide and show content inside.', icon: ArrowRight },
        { key: 'columns', label: 'Column list', desc: 'Create columns of content.', icon: Columns },
        { key: 'embed', label: 'Embed', desc: 'Embed external content.', icon: FileText }
      ]
    }
  }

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
      case 'taskList':
        editor.chain().focus().toggleTaskList().run()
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
      case 'table':
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        break
      case 'image':
        const imageUrl = prompt('Enter image URL:')
        if (imageUrl) {
          editor.chain().focus().setImage({ src: imageUrl }).run()
        }
        break
      case 'callout':
        editor.chain().focus().insertContent('<div class="callout">💡 This is a callout block</div>').run()
        break
      default:
        editor.chain().focus().setParagraph().run()
    }
    onClose()
  }

  if (!isOpen) return null

  return (
    <div 
      className="absolute z-50 w-80 rounded-lg border bg-background p-3 shadow-xl"
      style={{ left: position.x, top: position.y }}
    >
      {/* Category Tabs */}
      <div className="flex mb-3 border-b">
        {Object.entries(blockCategories).map(([key, category]) => (
          <button
            key={key}
            onClick={() => setActiveCategory(key)}
            className={cn(
              "px-3 py-2 text-xs font-medium rounded-t-md",
              activeCategory === key 
                ? "bg-muted text-foreground border-b-2 border-primary" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Blocks Grid */}
      <div className="space-y-1 max-h-60 overflow-y-auto">
        {blockCategories[activeCategory as keyof typeof blockCategories].blocks.map(({ key, label, desc, icon: Icon }) => (
          <Button
            key={key}
            variant="ghost"
            className="w-full justify-start h-auto p-2 text-left"
            onClick={() => insertBlock(key)}
          >
            <Icon size={18} className="mr-3 flex-shrink-0" />
            <div>
              <div className="font-medium text-sm">{label}</div>
              <div className="text-xs text-muted-foreground">{desc}</div>
            </div>
          </Button>
        ))}
      </div>
    </div>
  )
}

// Enhanced Floating Toolbar
function EnhancedFloatingToolbar({ editor }: { editor: any }) {
  if (!editor) return null

  const { from, to, empty } = editor.state.selection
  
  if (empty) return null

  return (
    <div className="flex items-center gap-1 rounded-lg border bg-background p-1 shadow-lg">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={cn("h-8 w-8 p-0", editor.isActive('bold') && "bg-muted")}
      >
        <Bold size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn("h-8 w-8 p-0", editor.isActive('italic') && "bg-muted")}
      >
        <Italic size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={cn("h-8 w-8 p-0", editor.isActive('code') && "bg-muted")}
      >
        <Code size={14} />
      </Button>
      <div className="w-px h-4 bg-border mx-1" />
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHighlight().run()}
        className={cn("h-8 w-8 p-0", editor.isActive('highlight') && "bg-muted")}
      >
        <Palette size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          const url = prompt('Enter link URL:')
          if (url) {
            editor.chain().focus().setLink({ href: url }).run()
          }
        }}
        className={cn("h-8 w-8 p-0", editor.isActive('link') && "bg-muted")}
      >
        <LinkIcon size={14} />
      </Button>
      <div className="w-px h-4 bg-border mx-1" />
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        className={cn("h-8 w-8 p-0", editor.isActive({ textAlign: 'left' }) && "bg-muted")}
      >
        <AlignLeft size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        className={cn("h-8 w-8 p-0", editor.isActive({ textAlign: 'center' }) && "bg-muted")}
      >
        <AlignCenter size={14} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        className={cn("h-8 w-8 p-0", editor.isActive({ textAlign: 'right' }) && "bg-muted")}
      >
        <AlignRight size={14} />
      </Button>
    </div>
  )
}

export function AdvancedNotionEditor({ fileId, initialContent, onContentChange }: NotionEditorProps) {
  const [isBlockMenuOpen, setIsBlockMenuOpen] = useState(false)
  const [blockMenuPosition, setBlockMenuPosition] = useState({ x: 0, y: 0 })
  const [documentTitle, setDocumentTitle] = useState('Untitled')
  const editorRef = useRef<HTMLDivElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: { keepMarks: true, keepAttributes: false },
        orderedList: { keepMarks: true, keepAttributes: false },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading') {
            return `Heading ${node.attrs.level}`
          }
          return 'Type \'/\' for commands'
        },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Image.configure({ inline: false }),
      Link.configure({ openOnClick: false }),
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CharacterCount,
      CodeBlockLowlight.configure({
        lowlight: createLowlight(),
        defaultLanguage: 'javascript'
      })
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
          
          event.preventDefault()
          return true
        }
        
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
    return <div className="p-8 text-center">Loading advanced editor...</div>
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Document Header */}
      <div className="px-8 pt-8 pb-4 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10">
        <input
          type="text"
          placeholder="Untitled"
          value={documentTitle}
          onChange={(e) => setDocumentTitle(e.target.value)}
          className="text-4xl font-bold bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between mt-2">
          <div className="text-sm text-muted-foreground">
            {editor.storage.characterCount?.characters() || 0} characters • {editor.storage.characterCount?.words() || 0} words
          </div>
          <div className="text-xs text-muted-foreground">
            Last edited just now • {fileId}
          </div>
        </div>
      </div>
      
      {/* Editor Content */}
      <div className="relative" ref={editorRef}>
        <EditorContent 
          editor={editor}
          className="notion-editor"
        />
        
        {/* Block Menu */}
        {isBlockMenuOpen && (
          <AdvancedBlockMenu 
            editor={editor} 
            isOpen={isBlockMenuOpen} 
            onClose={handleBlockMenuClose}
            position={blockMenuPosition}
          />
        )}
        
        {/* Floating Toolbar */}
        <div className="floating-toolbar">
          <EnhancedFloatingToolbar editor={editor} />
        </div>
      </div>

      {/* AI Assistant Button (Mock) */}
      <div className="fixed bottom-6 right-6">
        <Button 
          size="lg" 
          className="rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Sparkles size={20} className="mr-2" />
          Ask AI
        </Button>
      </div>
    </div>
  )
}