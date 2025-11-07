"use client"

import { useState, useMemo } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface ExcelPreviewProps {
  data: Record<string, any>[]
}

const ROWS_PER_PAGE = 5

export default function ExcelPreview({ data }: ExcelPreviewProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const columns = useMemo(() => {
    if (data.length === 0) return []
    return Object.keys(data[0])
  }, [data])

  const totalPages = Math.ceil(data.length / ROWS_PER_PAGE)
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE
  const paginatedData = data.slice(startIndex, startIndex + ROWS_PER_PAGE)

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1))
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Excel Preview</h2>
        <span className="text-sm text-muted-foreground">
          {data.length} {data.length === 1 ? "row" : "rows"}
        </span>
      </div>

      <div className="overflow-x-auto border border-border rounded-lg bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 text-left font-semibold text-foreground whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, rowIndex) => (
              <tr
                key={startIndex + rowIndex}
                className={`border-b border-border ${
                  rowIndex % 2 === 0 ? "bg-background" : "bg-muted/20"
                } hover:bg-muted/50 transition-colors`}
              >
                {columns.map((col) => (
                  <td key={`${rowIndex}-${col}`} className="px-4 py-3 text-foreground">
                    {row[col] === null ? (
                      <span className="text-muted-foreground italic">null</span>
                    ) : typeof row[col] === "boolean" ? (
                      <span className="text-primary font-medium">{String(row[col])}</span>
                    ) : (
                      String(row[col])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Next page"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
