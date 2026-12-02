import {
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { renderDateTime } from "@lib/helper"
import { Button, Popover, Table } from "antd"
import React from "react"
import "./style.less"
const { align } = AppConsts
interface ImageProps {
  files?: any[]
  parentId?: any
  notDelete?: any

  handleRemoveFile?: (value: any) => void
  handleDownload?: (value: any) => void
  handlePreview?: (value: any) => void
}

const TableFileDocument: React.FC<ImageProps> = ({
  files,
  handleRemoveFile,
  handleDownload,
  handlePreview,
  parentId,
  notDelete,
}) => {
  const columns = [
    {
      title: L("DOCUMENT_NAME"),
      dataIndex: "name",
      key: "name",
      width: 180,
      ellipsis: true,
      render: (name, record) => (
        <div className="small text-truncate-1">
          <Popover trigger="click" content={name}>
            {name ?? record?.originalFileName}
          </Popover>
        </div>
      ),
    },
    {
      title: L("DOCUMENT_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      width: 150,
      ellipsis: true,
      render: (description, item) => (
        <div className="small">
          <Popover
            trigger="click"
            content={description || item?.descriptions?.description}
          >
            {description || item?.descriptions?.description}
          </Popover>
        </div>
      ),
    },
    {
      title: L("DOCUMENT_CREATED_BY"),
      dataIndex: "uploadedBy",
      key: "uploadedBy",
      hidden: !parentId,
      width: 80,
      ellipsis: false,
      render: (uploadedBy, record) => (
        <div className=" flex-column">
          <div className="small">{uploadedBy}</div>
        </div>
      ),
    },
    {
      title: L("DOCUMENT_CREATED_DATE"),
      dataIndex: "uploadDate",
      key: "uploadDate",
      width: 80,
      hidden: !parentId,
      ellipsis: false,
      render: (uploadedBy, record) => (
        <div className=" flex-column">
          <div className="small">
            {record?.uploadDate ? renderDateTime(record?.uploadDate) : null}
          </div>
        </div>
      ),
    },
    {
      title: L("DOCUMENT_ACTION"),
      key: "action",
      align: align.center,
      width: 80,
      render: (_, record) => (
        <div className="flex gap-2 center-content">
          {handlePreview && (parentId || record.indestructible) && (
            <Button
              size="small"
              shape="circle"
              type="text"
              onClick={() => handlePreview(record)}
              style={{ color: "#6F849F" }}
              disabled={false}
            >
              <EyeOutlined />
            </Button>
          )}
          {handleDownload && (parentId || record.indestructible) && (
            <Button
              size="small"
              shape="circle"
              type="text"
              onClick={() => handleDownload(record)}
              style={{ color: "#6F849F" }}
              disabled={false}
            >
              <DownloadOutlined />
            </Button>
          )}
          {!notDelete && handleRemoveFile && (
            <Button
              size="small"
              shape="circle"
              type="text"
              onClick={() => handleRemoveFile(record)}
              style={{ color: "#6F849F" }}
            >
              <DeleteOutlined />
            </Button>
          )}
        </div>
      ),
    },
  ].filter((col) => !col.hidden)

  return (
    <DataTable>
      <Table
        pagination={false}
        size="middle"
        rowKey="id"
        style={{ overflowX: "auto" }}
        columns={columns}
        className="table-file-document"
        dataSource={files}
        locale={{
          emptyText: L("NO_DATA_DOC_FOUND"),
        }}
      />
    </DataTable>
  )
}

export default TableFileDocument
