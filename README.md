# Tiptap Pagination

This repository demonstrates a DOM-based pagination approach for a Tiptap editor where a single real editor instance remains the source of truth and paginated output is rendered as static HTML slices per page.

**Goals**
- Provide accurate page breaks that match the editor's rendered output.
- Keep the editor editable while rendering printable page slices.
- Avoid re-rendering multiple EditorContent instances for performance and correctness.

**Files of interest**
- `app/editor/usePagination.ts` - pagination hook that measures blocks and returns an array of HTML strings (one per page).
- `app/editor/EditorCore.tsx` - single editor instance & compact toolbar; exposes the editor to children.
- `app/editor/PageRenderer.tsx` - renders precomputed HTML pages into `Page` containers.
- `app/editor/TiptapEditor.tsx` - composition that wires the editor to the pagination renderer.
- `app/editor/Page.tsx` - page container (8.5in × 11in with 1in padding) used for print layout.
- `app/globals.css` - print rules, `.no-print` and `.visually-hidden` helpers.

**Overview of the DOM-based pagination strategy**

- Source of truth: The Tiptap editor stores the canonical document state. Pagination is derived from `editor.getJSON()`.
- Measurement: For each top-level block node we need its rendered height. The hook temporarily renders a single-block document into the real editor and captures the resulting HTML into an offscreen measurement div to read `offsetHeight`. This ensures the measured HTML matches the editor's actual HTML/CSS.
- Paginate by accumulation: Blocks are appended to the current page until adding the next block would exceed the configured page height; then the block starts a new page.

**Long paragraph splitting**

- If a single paragraph block would exceed one page, the hook performs a binary search over word boundaries to find the largest prefix that fits.
- The paragraph is split into two blocks (first part fits the current page; remainder becomes a new block starting the next page).
- This keeps page breaks at word boundaries and avoids cutting words or producing malformed HTML.

**What `usePagination` returns**

- The hook returns `string[]` where each string is a fully rendered HTML fragment representing only that page's content. The consumer (`PageRenderer`) mounts these using `dangerouslySetInnerHTML` inside the `Page` container.

**Print layout and UI**

- The toolbar and editor controls carry a `no-print` class and are hidden under `@media print` so printed output contains only the page containers.
- The editor UI itself is kept mounted but visually hidden by default (using `.visually-hidden`) and can be revealed with a compact `Show editor` toggle for on-screen editing.
- The `Page` component uses fixed physical dimensions (8.5in × 11in) and an inner `1in` padding to align with conventional paper margins.

**Performance optimizations & debouncing**

- Debounce: Pagination recalculation is debounced (150ms) to avoid doing heavy measurement on every keystroke.
- Change detection: Before running an expensive re-measure, the hook computes a snapshot of `editor.getJSON().content` (via `JSON.stringify`) and skips recalculation when the snapshot hasn't changed.

**Tradeoffs and limitations**

- Accuracy vs performance: Measuring actual rendered HTML is accurate (accounts for CSS, fonts, and editor extensions) but requires DOM rendering and is relatively expensive.
- Editor mutation during measurement: The current implementation temporarily sets the editor content to single-block documents for accurate HTML rendering. The hook restores the original document after measurement. This is safe but not ideal — a dedicated offscreen/editor-for-measurement would avoid any mutation to the visible editor.
- Complex nodes: Images, embeds, async content, or nodes that load external resources can make measurement tricky. You may need to wait for images to load or provide fixed intrinsic sizes.
- Fonts and environment: Measurements depend on the runtime CSS and fonts. Results may differ between devices, print printers, or server-side environments.
- Printing fidelity: Browser print engines can differ. The approach aims to match on-screen rendering, but you should test with your target printers and browsers.

**Alternatives & improvements**

- Use a separate, hidden/offscreen editor instance to render blocks for measurement — this keeps the visible editor untouched during measurements.
- Use a virtualized approach that only measures once per block type or caches heights for repeated blocks.
- For large documents, consider progressive pagination (compute only visible pages first) and compute others on demand.
- Use Range/getBoundingClientRect if you can render the full document once and measure node ranges instead of toggling editor content.

**Where to tune page sizing**

- `PAGE_HEIGHT` and the measurement `width` are defined in `app/editor/usePagination.ts` (the hook currently measures using a width intended to match the `Page` content area).
- `Page` physical dimensions are in `app/editor/Page.tsx` (width/height and inner padding).

**How to run locally**

From the project root:
```bash
npm install
npm run dev
```

Open the editor page, edit content and use the `Show editor` toggle to reveal the editing viewport. Use the Print button to verify printed output contains only pages.

If you want, I can add an optional offscreen measurement editor (safer but slightly larger code footprint), tune the page sizing for a particular paper format, or add caching for repeated block types.
