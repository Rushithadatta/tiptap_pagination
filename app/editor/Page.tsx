import { ReactNode } from "react"

export default function Page({
  children,
  pageNumber,
}: {
  children: ReactNode
  pageNumber: number
}) {
  return (
    <div
      className="bg-white shadow-xl relative"
      style={{
        width: "8.5in",
        height: "11in",
        color: "#000",
        opacity: 1,
        filter: "none",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      <div
        className="page-content"
        style={{
          padding: "1in",
          height: "100%",
          boxSizing: "border-box",
          overflow: "hidden",
          color: "#000",
          opacity: 1,
        }}
      >
        {children}
      </div>

      {/* Page number */}
      <div className="absolute bottom-4 w-full text-center text-black-500 text-sm">
        {pageNumber}
      </div>
    </div>
  )
}
