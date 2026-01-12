"use client"

import React, { useState } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Toolbar from "./Toolbar"

export default function EditorCore({
  initialContent,
  children,
}: {
  initialContent?: string
  children?: (editor: any) => React.ReactNode
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent || `
      <h1>Sample Legal Document</h1>
      <p>Start typing here...</p>
      <p>Add lots of paragraphs to see pages appear.</p>
    `,
    immediatelyRender: false,
  })

  const [showEditor, setShowEditor] = useState(false)

  if (!editor) return null

  return (
    <>
      <div className="editor-ui no-print w-[8.5in]">
        <div style={{ padding: "1in", boxSizing: "border-box", background: "white" }}>
          <Toolbar editor={editor} showEditor={showEditor} setShowEditor={setShowEditor} />

          {showEditor ? (
            <div className="editor-viewport mt-4">
              <div style={{ padding: "1rem" }} className="editor-content">
                <EditorContent editor={editor} />
              </div>
            </div>
          ) : (
            <div className="visually-hidden editor-content">
              <EditorContent editor={editor} />
            </div>
          )}
        </div>
      </div>

      {/* Expose the editor to children but render pages outside the editor UI */}
      {children?.(editor)}
    </>
  )
}

