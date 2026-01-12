"use client"

import EditorCore from "./EditorCore"
import PageRenderer from "./PageRenderer"
import { usePagination } from "./usePagination"

function TiptapInner({ editor }: { editor: any }) {
  const pages = usePagination(editor)
  return <PageRenderer pages={pages} />
}

export default function TiptapEditor() {
  return (
    <EditorCore>
      {(editor) => <TiptapInner editor={editor} />}
    </EditorCore>
  )
}


