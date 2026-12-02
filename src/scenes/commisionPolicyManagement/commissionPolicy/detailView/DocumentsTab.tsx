import UploadMultipleDocument from "@components/UploadMultipleDocument"
import { Card } from "antd"
import React from "react"

type Props = {
  uniqueId: string | undefined
}

const DocumentsTab: React.FC<Props> = ({ uniqueId }) => {
  return (
    <Card>
      <UploadMultipleDocument
        maxFile={5}
        maxSize={5}
        totalSize={50}
        moduleName={"FILES"} // Name module được cung cấp từ BE
        parentId={uniqueId}
      />
    </Card>
  )
}

export default DocumentsTab
