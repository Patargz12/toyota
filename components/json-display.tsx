"use client"

import { useState } from "react"
import { Copy, Check, Upload } from "lucide-react"

interface JsonDisplayProps {
  data: Record<string, any>[]
}

export default function JsonDisplay({ data }: JsonDisplayProps) {
  const [copied, setCopied] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const jsonString = JSON.stringify(data, null, 2)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const handleUploadToDatabase = async () => {
    setUploading(true)
    setUploadMessage(null)

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      })

      const result = await response.json()

      if (response.ok) {
        setUploadMessage({
          type: "success",
          text: `✓ ${result.message}`,
        })
        setTimeout(() => setUploadMessage(null), 3000)
      } else {
        setUploadMessage({
          type: "error",
          text: `✗ ${result.error}`,
        })
      }
    } catch (error) {
      setUploadMessage({
        type: "error",
        text: `✗ Failed to upload: ${error instanceof Error ? error.message : "Unknown error"}`,
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">JSON Output</h2>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            aria-label="Copy JSON to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy JSON
              </>
            )}
          </button>
          <button
            onClick={handleUploadToDatabase}
            disabled={uploading}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Upload to MongoDB"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload to Database
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative rounded-lg overflow-hidden border border-border bg-slate-950 dark:bg-slate-900">
        <pre className="p-4 overflow-auto max-h-96 text-sm text-slate-100 font-mono leading-relaxed">
          <code>{jsonString}</code>
        </pre>
      </div>

      {uploadMessage && (
        <div
          className={`p-3 rounded-lg text-sm font-medium ${
            uploadMessage.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {uploadMessage.text}
        </div>
      )}

      <div className="text-xs text-muted-foreground">
        <p>
          <strong>Format:</strong> MongoDB-compatible JSON array with {data.length} object{data.length !== 1 ? "s" : ""}
        </p>
        <p>
          <strong>Data types:</strong> Numbers, strings, booleans, and null values are preserved
        </p>
      </div>
    </div>
  )
}
