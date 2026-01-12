import Page from "./Page"

export default function PageRenderer({ pages }: { pages: string[] }) {
  return (
    <div className="flex flex-col gap-10 items-center">
      {pages.map((html, index) => (
        <Page key={index} pageNumber={index + 1}>
          <div
            className="page-fragment"
            style={{
              color: "#000",
              opacity: 1,
              filter: "none",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </Page>
      ))}
    </div>
  )
}
