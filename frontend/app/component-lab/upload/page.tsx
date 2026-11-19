"use client"
import { FileUpload } from "@/components/forms/file-upload"
import { Preview, Section } from "../_components/preview"

export default function UploadPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">File Upload</h1>
        <p className="text-gray-500">Drag & drop or click to browse. Validates size and type.</p>
      </div>

      <Section title="Basic Upload">
        <Preview>
          <div className="max-w-md">
            <FileUpload
              label="Upload Document"
              hint="PDF, JPG, PNG up to 5MB"
              accept=".pdf,.jpg,.png"
              maxSize={5 * 1024 * 1024}
            />
          </div>
        </Preview>
      </Section>

      <Section title="GST Certificate Upload">
        <Preview>
          <div className="max-w-md space-y-4">
            <FileUpload
              label="GST Registration Certificate"
              hint="Upload your GST certificate (PDF only, max 2MB)"
              accept=".pdf"
              maxSize={2 * 1024 * 1024}
            />
            <FileUpload
              label="PAN Card"
              hint="Upload PAN card scan (PDF, JPG, PNG, max 2MB)"
              accept=".pdf,.jpg,.jpeg,.png"
              maxSize={2 * 1024 * 1024}
            />
            <FileUpload
              label="Supporting Documents"
              hint="Multiple files allowed, max 10MB each"
              multiple
              maxSize={10 * 1024 * 1024}
            />
          </div>
        </Preview>
      </Section>
    </div>
  )
}
