import { useEffect, useState } from "react"
import { JSONContent } from "@tiptap/react"

const PAGE_HEIGHT = 900
const DEBOUNCE_MS = 150
let timeout: any

// Returns array of HTML strings, one per page. Uses a single real editor
// instance for measurements but restores original content afterwards.
export function usePagination(editor: any) {
  const [pages, setPages] = useState<string[]>([])

  useEffect(() => {
    if (!editor) return

    let mounted = true
    let measuring = false
    // Keep a snapshot of last content to avoid unnecessary re-measure
    let lastContentSnapshot = JSON.stringify(editor.getJSON()?.content || [])

    const paginate = () => {
      if (!mounted) return
      measuring = true

      const original = editor.getJSON()
      const json = original
      if (!json.content) {
        measuring = false
        return
      }

      const blocks = json.content

      const measureDiv = document.createElement("div")
      measureDiv.style.position = "absolute"
      measureDiv.style.visibility = "hidden"
      measureDiv.style.width = "700px"
      measureDiv.style.fontSize = "16px"
      document.body.appendChild(measureDiv)

      const measureBlock = (block: JSONContent) => {
        measureDiv.innerHTML = ""
        const temp = document.createElement("div")
        measureDiv.appendChild(temp)

        // Temporarily set editor content for accurate HTML rendering
        editor.commands.setContent({ type: "doc", content: [block] })
        temp.innerHTML = editor.getHTML()

        return temp.offsetHeight || 24
      }

      let pages: JSONContent[][] = []
      let currentPage: JSONContent[] = []
      let height = 0

      for (let block of blocks) {
        let blockHeight = measureBlock(block)

        if (height + blockHeight <= PAGE_HEIGHT) {
          currentPage.push(block)
          height += blockHeight
          continue
        }

        if (block.type === "paragraph" && block.content?.[0]?.text) {
          const words = block.content[0].text.split(" ")
          let left = 0
          let right = words.length
          let fit = 0

          while (left <= right) {
            const mid = Math.floor((left + right) / 2)
            const testText = words.slice(0, mid).join(" ")

            const testBlock: JSONContent = {
              ...block,
              content: [{ type: "text", text: testText }],
            }

            const h = measureBlock(testBlock)

            if (height + h <= PAGE_HEIGHT) {
              fit = mid
              left = mid + 1
            } else {
              right = mid - 1
            }
          }

          const firstPart: JSONContent = {
            ...block,
            content: [{ type: "text", text: words.slice(0, fit).join(" ") }],
          }

          const secondPart: JSONContent = {
            ...block,
            content: [{ type: "text", text: words.slice(fit).join(" ") }],
          }

          currentPage.push(firstPart)
          pages.push(currentPage)

          currentPage = [secondPart]
          height = measureBlock(secondPart)
          continue
        }

        pages.push(currentPage)
        currentPage = [block]
        height = blockHeight
      }

      if (currentPage.length) pages.push(currentPage)

      // Convert each page (array of blocks) to HTML string using editor
      const pageHtmls: string[] = pages.map((pageBlocks) => {
        editor.commands.setContent({ type: "doc", content: pageBlocks })
        return editor.getHTML()
      })

      // Restore original content
      editor.commands.setContent(original)

      document.body.removeChild(measureDiv)

      if (mounted) {
        setPages(pageHtmls)
        // update snapshot so we don't re-measure identical content
        lastContentSnapshot = JSON.stringify(original.content || [])
      }
      measuring = false
    }

    const updateHandler = () => {
      if (measuring) return
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        try {
          const currentSnapshot = JSON.stringify(editor.getJSON()?.content || [])
          if (currentSnapshot === lastContentSnapshot) return
        } catch (e) {
          // If serialization fails, fall back to paginate
        }
        paginate()
      }, DEBOUNCE_MS)
    }

    editor.on("update", updateHandler)
    // initial call
    paginate()

    return () => {
      mounted = false
      editor.off("update", updateHandler)
    }
  }, [editor])

  return pages
}
