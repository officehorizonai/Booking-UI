import { Col, Row, Button, Input, List, Avatar, Card, Spin } from "antd"
import { inject, observer } from "mobx-react"
import Stores from "../../stores/storeIdentifier"
import CommentStore from "../../stores/common/commentStore"
import { PaperClipOutlined, SendOutlined } from "@ant-design/icons/lib"
import { moduleIds } from "@lib/appconst"
import "./comments.less"
import { isNullOrEmpty } from "@lib/helper"
import UploadButton from "@components/FileUpload/UploadButton"
import { renderDocuments } from "@components/FileUpload/FileDocuments"
import React, { useState, useEffect } from "react"
import withRouter from "@components/Layout/Router/withRouter"

const { TextArea } = Input

const Editor = ({
  onChange,
  onSubmit,
  onSelectFile,
  onRemoveFile,
  loading,
  comment,
  files,
  allowPdf,
}) => (
  <div className="flex column gap-1">
    <div className="flex center-items gap-2">
      <div className="flex-1">
        <TextArea autoSize onChange={onChange} value={comment} size="large" />
      </div>
      <div className="w-fit">
        <UploadButton
          moduleId={moduleIds.comment}
          acceptedFileTypes={
            allowPdf
              ? [".jpg", ".jpeg", ".png", ".pdf"]
              : [".jpg", ".jpeg", ".png"]
          }
          onSelectFile={onSelectFile}
          multiple={false}
          wrapClass="btn-attachment"
          icon={<PaperClipOutlined />}
          maxNumberFile={3}
          maxSize={5}
        />
      </div>

      <div className="w-fit">
        <Button
          htmlType="submit"
          loading={loading}
          onClick={onSubmit}
          type="primary"
          icon={<SendOutlined />}
        ></Button>
      </div>
    </div>
    <div>
      {files &&
        files.length > 0 &&
        renderDocuments(files, null, null, onRemoveFile)}
    </div>
  </div>
)

export interface ICommentProps {
  moduleId: number
  parentId: string | number
  commentStore: CommentStore
  aceptFile?: string
}

const CommentList: React.FC<ICommentProps> = inject(Stores.CommentStore)(
  observer(({ moduleId, parentId, commentStore }) => {
    const [loading, setLoading] = useState(false)
    const [comment, setComment] = useState("")
    const [files, setFiles] = useState<any>([])

    useEffect(() => {
      handleSearch()
      return () => {
        commentStore.comments = { items: [], totalCount: 0 }
      }
    }, [parentId])

    const handleSearch = async () => {
      if (!parentId) return
      setLoading(true)
      const params = {
        isIncludeFile: true,
        moduleId,
        conversationUniqueId: parentId,
        isPrivate: true,
      }
      await commentStore.getAll(params)
      setLoading(false)
    }

    const handleSubmit = async () => {
      if (isNullOrEmpty(comment)) return
      setLoading(true)
      const body = {
        content: comment,
        moduleId,
        conversationUniqueId: parentId,
        isPrivate: true,
      }
      await commentStore.create(body, files)
      await handleSearch()
      setLoading(false)
      setComment("")
      setFiles([])
    }

    const handleChange = (e) => {
      setComment(e.target.value)
    }

    const onSelectFile = (selectedFiles) => {
      setFiles([...files, ...selectedFiles])
    }

    const onRemoveFile = (file, index) => {
      const updatedFiles = files.filter((_, i) => index !== i)
      setFiles(updatedFiles)
    }

    return (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 24, offset: 0 }}>
          <Card
            className="mt-2 comment-list"
            style={{ height: 600, overflow: "auto" }}
          >
            {loading ? (
              <div className="text-center">
                <Spin />
              </div>
            ) : (
              <List
                dataSource={commentStore.comments.items}
                itemLayout="horizontal"
                renderItem={(item: any) => (
                  <>
                    <List.Item>
                      <List.Item.Meta
                        avatar={<Avatar src={item.avatar} />}
                        title={item.title}
                        description={item.description}
                      />
                    </List.Item>

                    {/* {props.files && props.files.length > 0 && (
                        <FileImageAndPdf files={props.files} wrapClass="" />
                      )} */}
                  </>
                )}
              />
            )}
          </Card>
        </Col>
        <Col sm={{ span: 24, offset: 0 }}>
          <Editor
            onChange={handleChange}
            onSubmit={handleSubmit}
            onSelectFile={onSelectFile}
            onRemoveFile={onRemoveFile}
            loading={loading}
            comment={comment}
            files={files}
            allowPdf
          />
        </Col>
      </Row>
    )
  })
)

export default withRouter(CommentList)
