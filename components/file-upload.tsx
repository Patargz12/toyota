"use client"

import type React from "react"

import { useCallback, useState } from "react"
import { Upload } from "lucide-react"
import * as XLSX from "xlsx"

interface FileUploadProps {
  onUpload: (data: Record<string, any>[]) => void
  onError: (error: string) => void
}

export default function FileUpload({ onUpload, onError }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const parseExcel = useCallback(
    (file: File) => {
      try {
        setIsLoading(true)
        const reader = new FileReader()

        reader.onload = (e) => {
          try {
            const data = e.target?.result
            if (!data) {
              onError("Failed to read file")
              setIsLoading(false)
              return
            }

            // Parse Excel file
            const workbook = XLSX.read(data, { type: "array" })
            const firstSheet = workbook.SheetNames[0]

            if (!firstSheet) {
              onError("No sheets found in the Excel file")
              setIsLoading(false)
              return
            }

            // Get data with proper type conversion
            const worksheet = workbook.Sheets[firstSheet]
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
              defval: null, // Use null for empty cells
              blankrows: false,
            }) as Record<string, any>[]

            if (jsonData.length === 0) {
              onError("No data found in the Excel file")
              setIsLoading(false)
              return
            }

            // Preserve data types - convert string numbers back to numbers
            const processedData = jsonData.map((row) => {
              const newRow: Record<string, any> = {}
              for (const [key, value] of Object.entries(row)) {
                if (value === null) {
                  newRow[key] = null
                } else if (typeof value === "string" && !isNaN(Number(value)) && value.trim() !== "") {
                  // Check if it's a pure number string
                  newRow[key] = Number(value)
                } else if (typeof value === "number") {
                  newRow[key] = value
                } else if (typeof value === "boolean") {
                  newRow[key] = value
                } else {
                  newRow[key] = String(value).trim()
                }
              }
              return newRow
            })

            onUpload(processedData)
            setIsLoading(false)
          } catch (error) {
            onError(`Error parsing Excel: ${error instanceof Error ? error.message : "Unknown error"}`)
            setIsLoading(false)
          }
        }

        reader.onerror = () => {
          onError("Failed to read file")
          setIsLoading(false)
        }

        reader.readAsArrayBuffer(file)
      } catch (error) {
        onError(`Error processing file: ${error instanceof Error ? error.message : "Unknown error"}`)
        setIsLoading(false)
      }
    },
    [onUpload, onError],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        const file = files[0]
        if (
          file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
          file.type === "application/vnd.ms-excel" ||
          file.name.endsWith(".xlsx") ||
          file.name.endsWith(".xls")
        ) {
          parseExcel(file)
        } else {
          onError("Please upload a valid Excel file (.xlsx or .xls)")
        }
      }
    },
    [parseExcel, onError],
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.currentTarget.files
      if (files && files.length > 0) {
        parseExcel(files[0])
      }
    },
    [parseExcel],
  )

  return (
    <div className="w-full">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        className={`relative border-2 border-dashed rounded-lg p-8 transition-colors ${
          isDragging ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"
        }`}
      >
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          disabled={isLoading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Upload Excel file"
        />

        <div className="flex flex-col items-center justify-center gap-3">
          {isLoading ? (
            <>
              <div className="animate-spin">
                <Upload className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">Processing file...</p>
            </>
          ) : (
            <>
              <Upload className="w-8 h-8 text-muted-foreground" />
              <div className="text-center">
                <p className="text-foreground font-medium">Drag and drop your Excel file here</p>
                <p className="text-muted-foreground text-sm">or click to browse (.xlsx, .xls)</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
