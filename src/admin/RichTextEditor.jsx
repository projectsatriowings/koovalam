import { useEffect, useRef } from 'react'
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Minus,
  Heading2,
  Heading3,
  Pilcrow,
} from 'lucide-react'

export default function RichTextEditor({ value, onChange, onUploadImage }) {
  const editorRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  function exec(cmd, arg = null) {
    editorRef.current?.focus()
    document.execCommand(cmd, false, arg)
    onChange(editorRef.current?.innerHTML || '')
  }

  function handleLink() {
    const url = window.prompt('Enter link URL (https://...):')
    if (url) exec('createLink', url)
  }

  async function handleImageFile(e) {
    const file = e.target.files?.[0]
    if (!file || !onUploadImage) return
    const url = await onUploadImage(file)
    if (url) {
      exec('insertImage', url)
    }
    e.target.value = ''
  }

  return (
    <div className="kvl-rte">
      <div className="kvl-rte-toolbar" role="toolbar" aria-label="Formatting options">
        <button type="button" className="kvl-rte-btn" onClick={() => exec('formatBlock', 'P')} title="Paragraph">
          <Pilcrow size={14} /> P
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('formatBlock', 'H2')} title="Heading 2">
          <Heading2 size={14} /> H2
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('formatBlock', 'H3')} title="Heading 3">
          <Heading3 size={14} /> H3
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('bold')} title="Bold">
          <Bold size={14} />
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('italic')} title="Italic">
          <Italic size={14} />
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('insertUnorderedList')} title="Bullet List">
          <List size={14} />
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('insertOrderedList')} title="Numbered List">
          <ListOrdered size={14} />
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('formatBlock', 'BLOCKQUOTE')} title="Blockquote">
          <Quote size={14} />
        </button>
        <button type="button" className="kvl-rte-btn" onClick={handleLink} title="Insert Link">
          <LinkIcon size={14} />
        </button>
        <button
          type="button"
          className="kvl-rte-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Insert Image"
        >
          <ImageIcon size={14} />
        </button>
        <button type="button" className="kvl-rte-btn" onClick={() => exec('insertHorizontalRule')} title="Horizontal Line">
          <Minus size={14} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={handleImageFile}
        />
      </div>

      <div
        ref={editorRef}
        className="kvl-rte-body"
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        aria-label="Blog content editor"
      />
    </div>
  )
}
