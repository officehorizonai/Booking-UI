import React, { useEffect, useState } from "react"

interface IProps {
  src: string
}
const TxtFileViewer = ({ src }: IProps) => {
  const [content, setContent] = useState("")

  useEffect(() => {
    handleFileChange(src)
  }, [src])
  const handleFileChange = async (fileUrl: string) => {
    if (!fileUrl) return
    try {
      const response = await fetch(fileUrl)
      const text = await response.text()
      setContent(text)
    } catch (error) {
      setContent("Failed to load TXT file.")
    }
  }

  return (
    <div className="p-4">
      <div className="mt-4 border p-2 bg-gray-100 whitespace-pre-wrap">
        {content || "No content loaded yet."}
      </div>
    </div>
  )
}

export default TxtFileViewer
