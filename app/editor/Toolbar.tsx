"use client"

import React, { useEffect, useState } from "react"

export default function Toolbar({
  editor,
  showEditor,
  setShowEditor,
}: {
  editor: any
  showEditor: boolean
  setShowEditor: (s: boolean | ((v: boolean) => boolean)) => void
}) {
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!editor) return
    const handler = () => setTick((t) => t + 1)
    editor.on("update", handler)
    return () => editor.off("update", handler)
  }, [editor])

  if (!editor) return null

  const btn = (opts: { onMouseDown: (e: any) => void; label: React.ReactNode; pressed?: boolean }) => (
    <button
      onMouseDown={(e) => {
        e.preventDefault()
        opts.onMouseDown(e)
      }}
      aria-pressed={opts.pressed}
    >
      {opts.label}
    </button>
  )

  return (
    <div className="editor-toolbar no-print">
      {btn({
        onMouseDown: () => editor.chain().focus().toggleBold().run(),
        label: "B",
        pressed: editor.isActive("bold"),
      })}

      {btn({
        onMouseDown: () => editor.chain().focus().toggleItalic().run(),
        label: "I",
        pressed: editor.isActive("italic"),
      })}

      {btn({
        onMouseDown: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        label: "H1",
        pressed: editor.isActive("heading", { level: 1 }),
      })}

      {btn({
        onMouseDown: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        label: "H2",
        pressed: editor.isActive("heading", { level: 2 }),
      })}

      {btn({
        onMouseDown: () => editor.chain().focus().toggleBulletList().run(),
        label: "• List",
        pressed: editor.isActive("bulletList"),
      })}

      {btn({
        onMouseDown: () => editor.chain().focus().toggleOrderedList().run(),
        label: "1. List",
        pressed: editor.isActive("orderedList"),
      })}

      {btn({ onMouseDown: () => editor.chain().focus().undo().run(), label: "↺" })}
      {btn({ onMouseDown: () => editor.chain().focus().redo().run(), label: "↻" })}

      <button
        onMouseDown={(e) => {
          e.preventDefault()
          setShowEditor((s) => !s)
        }}
        aria-pressed={showEditor}
      >
        {showEditor ? "Hide editor" : "Show editor"}
      </button>
    </div>
  )
}
