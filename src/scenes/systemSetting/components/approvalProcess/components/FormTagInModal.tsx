import React, { useState } from "react"
import {
  Button,
  Card,
  Checkbox,
  CheckboxProps,
  Col,
  Form,
  Input,
  Row,
  Select,
} from "antd"
import { L, LError } from "@lib/abpUtility"
import ModalCustom from "@components/ModalCustom/ModalCustom"
import "./style.less"
import { PlusOutlined, SearchOutlined } from "@ant-design/icons"

interface FormSelectProps {
  index: number
  projects: any[]
  formRef: any
}

const FormTagInModal: React.FC<FormSelectProps> = ({
  projects = [],
  formRef,
  index,
}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [checkedList, setCheckedList] = useState<number[]>([])
  const [keyword, setKeyword] = useState("")
  const [listProjectCustom, setListProjectCustom] = useState<any[]>([])

  const checkAll = projects.length === checkedList.length
  const indeterminate =
    checkedList.length > 0 && checkedList.length < projects.length

  const onChange = (list: number[]) => {
    setCheckedList(list)
  }

  const onCheckAllChange: CheckboxProps["onChange"] = (e) => {
    setCheckedList(e.target.checked ? projects.map((item) => item.id) : [])
  }

  const onOpenAddProjectModal = () => {
    setIsOpen(true)
    setKeyword("")
    const data = formRef.getFieldValue("approvalProcessflow")
    const listNewProject = filterUnusedProjects(data || [], projects)
    setListProjectCustom(listNewProject)
    setCheckedList([])
  }

  const filterUnusedProjects = (data, allProjects) => {
    // B1: Lấy tất cả projectIds từ data
    const usedProjectIds = new Set(
      data.flatMap((item) => item?.projectIds || [])
    )

    // B2: Lọc allProjects để loại bỏ những project có id nằm trong usedProjectIds
    const unusedProjects = allProjects.filter(
      (project) => !usedProjectIds.has(project.id)
    )
    return unusedProjects
  }

  const onSaveForm = () => {
    const values =
      formRef.getFieldValue(["approvalProcessflow", index, "projectIds"]) ?? []
    formRef?.setFieldValue(
      ["approvalProcessflow", index, "projectIds"],
      [...values, ...checkedList]
    )

    setIsOpen(false)
  }

  const onCancelAdd = () => {
    setIsOpen(false)
  }

  return (
    <>
      <Row gutter={[12, 4]}>
        <div className="d-flex align-items-start">
          <Form.Item>
            <span className="ml-1">{L("PROJECT")}:</span>
          </Form.Item>
          <Form.Item
            className="custom-form-select_project-tag"
            name={[index, "projectIds"]}
            rules={[
              {
                required: true,
                message: LError("REQUIRED_FIELD_{0}", L("PROJECT")),
              },
            ]}
          >
            <Select
              className="custom-select-dropdown-project"
              open={false}
              showArrow={false}
              options={(projects ?? []).map((item: any) => ({
                label: item?.projectName,
                value: item?.id,
              }))}
              mode="multiple"
            />
          </Form.Item>
          <Form.Item>
            <Button
              size="middle"
              icon={<PlusOutlined />}
              style={{
                backgroundColor: "#F1F5F9",
                border: "none",
                height: 24,
                fontSize: 12,
              }}
              onClick={onOpenAddProjectModal}
              className="ml-1"
            >
              {L("ADD_PROJECT")}
            </Button>
          </Form.Item>
        </div>
      </Row>

      <ModalCustom
        showFooter
        onOk={onSaveForm}
        onClose={onCancelAdd}
        isOpen={isOpen}
        title={L("LIST_APPROVAL_PROCESS_PROJECT")}
      >
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          prefix={<SearchOutlined />}
          placeholder={L("PROJECT_NAME")}
          className="mb-2"
        />

        <Card>
          <Checkbox
            indeterminate={indeterminate}
            onChange={onCheckAllChange}
            checked={checkAll}
          >
            {L("PROJECT")}
          </Checkbox>

          <div
            style={{
              maxHeight: 250,
              overflowY: "auto",
              marginTop: 5,
            }}
          >
            <Checkbox.Group value={checkedList} onChange={onChange}>
              <Row>
                {listProjectCustom
                  .filter((project) =>
                    project?.projectName
                      ?.toLowerCase()
                      .includes(keyword.toLowerCase())
                  )
                  .map((project) => (
                    <>
                      <Col span={2}></Col>
                      <Col span={22} className="mb-1" key={project?.id}>
                        <Checkbox value={project?.id} className="text-truncate">
                          {project?.projectName}
                        </Checkbox>
                      </Col>
                    </>
                  ))}
              </Row>
            </Checkbox.Group>
          </div>
        </Card>
      </ModalCustom>
    </>
  )
}

export default FormTagInModal
