"use client"
import Page from "./Page"
import TiptapEditor from "./TiptapEditor"

export default function EditorPage() {
  return (
    <div className="flex flex-col items-center gap-6">
      <button
        onClick={() => window.print()}
        className="px-4 py-2 bg-black text-white rounded no-print"
      >
        Print Document
      </button>

      <TiptapEditor />
    </div>
  )
}
