"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, File, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void
  acceptedTypes: string[]
  maxFiles: number
  uploadedFiles: File[]
}

export default function FileUpload({ onFilesSelected, acceptedTypes, maxFiles, uploadedFiles }: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onFilesSelected(acceptedFiles)
      setIsDragActive(false)
    },
    [onFilesSelected],
  )

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxFiles,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  })

  const removeFile = (index: number) => {
    const newFiles = uploadedFiles.filter((_, i) => i !== index)
    onFilesSelected(newFiles)
  }

  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className={cn(
          "border border-dashed rounded-none p-12 text-center cursor-pointer transition-all duration-300",
          isDragActive
            ? "border-white/40 bg-white/[0.02] scale-[1.02]"
            : "border-white/20 hover:border-white/30 hover:bg-white/[0.01]",
        )}
      >
        <input {...getInputProps()} />
        <div className="space-y-6">
          <div
            className={cn(
              "mx-auto w-20 h-20 border border-white/20 flex items-center justify-center transition-colors",
              isDragActive ? "border-white/40" : "border-white/20",
            )}
          >
            <Upload className={cn("w-8 h-8 transition-colors", isDragActive ? "text-white/60" : "text-white/40")} />
          </div>
          <div>
            <p className="text-xl font-light text-white mb-3 tracking-wide">
              {isDragActive ? "Release to upload" : "Drop audio files here"}
            </p>
            <p className="text-sm text-white/40 mb-6 font-light tracking-wide">
              or click to browse • {acceptedTypes.join(", ")} • Maximum {maxFiles} files
            </p>
            <Button
              variant="outline"
              size="sm"
              className="border-white/30 text-white/80 hover:bg-white/5 bg-transparent font-light tracking-wide"
            >
              Browse Files
            </Button>
          </div>
        </div>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-lg font-light text-white/80 tracking-wide">Selected Files</h4>
          {uploadedFiles.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/10">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 border border-white/20 flex items-center justify-center">
                  <File className="w-4 h-4 text-white/60" />
                </div>
                <div>
                  <p className="text-sm font-light text-white truncate max-w-64">{file.name}</p>
                  <p className="text-xs text-white/40 font-light">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                  className="text-white/40 hover:text-red-400 hover:bg-transparent"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
