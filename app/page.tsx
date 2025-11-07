"use client"

import { useState } from "react"
import FileUpload from "@/components/file-upload"
import ExcelPreview from "@/components/excel-preview"
import JsonDisplay from "@/components/json-display"

export default function Home() {
  const [excelData, setExcelData] = useState<Record<string, any>[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileUpload = (data: Record<string, any>[]) => {
    setExcelData(data)
    setError(null)
  }

  const handleError = (errorMessage: string) => {
    setError(errorMessage)
    setExcelData([])
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Excel to JSON Converter</h1>
          <p className="text-muted-foreground text-lg">
            Upload an Excel file and instantly convert it to MongoDB-ready JSON
          </p>
        </div>

        {/* Upload Section */}
        <div className="mb-8">
          <FileUpload onUpload={handleFileUpload} onError={handleError} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
            <p className="text-destructive font-medium">{error}</p>
          </div>
        )}

        {/* Content Section */}
        {excelData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Excel Preview */}
            <div>
              <ExcelPreview data={excelData} />
            </div>

            {/* JSON Output */}
            <div>
              <JsonDisplay data={excelData} />
            </div>
          </div>
        )}

        {/* Empty State */}
        {excelData.length === 0 && !error && (
          <div className="text-center py-16">
            <div className="inline-block p-8 bg-card rounded-lg border border-border">
              <p className="text-muted-foreground text-lg">Upload an Excel file to get started</p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
