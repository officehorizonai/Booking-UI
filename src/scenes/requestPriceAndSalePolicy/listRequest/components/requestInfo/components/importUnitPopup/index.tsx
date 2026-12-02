import React, { useEffect, useState } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Form, Modal, Row, Upload } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import * as XLSX from "xlsx"

import projectService from "@services/projects/projectService"
import towerService from "@services/master-data/towerService"
import AppDataStore from "@stores/appDataStore"
import unitService from "@services/projects/unitService"
import SelectedUnitTable from "../addUnitPopup/selectedUnitTable"
import ImportStore from "@stores/common/importStore"
import { InboxOutlined } from "@ant-design/icons"
const { Dragger } = Upload

const { formHorizontalLayout, formVerticalLayout } = AppConsts
interface Props {
  visible: boolean
  appDataStore: AppDataStore
  importStore: ImportStore
  onClose: () => void
  onOk: (units) => void
}

const AddUnitModal: React.FC<Props> = inject(
  Stores.AppDataStore,
  Stores.ImportStore
)(
  observer(({ visible, onClose, onOk, ...props }) => {
    const [formRef] = Form.useForm()
    const [listProject, setListProject] = useState<any>([])
    const [listTower, setListTower] = useState<any>([])
    const [listFloor, setListFloor] = useState<any>([])
    const [listUnit, setListUnit] = useState<any>([])

    useEffect(() => {
      if (visible) {
      }
    }, [visible])
    useEffect(() => {
      getProjects()
      getListTower()
    }, [])

    const handleOk = async () => {
      const units = formRef.getFieldValue("units")
      onOk && (await onOk(units))
      handleCancel()
    }
    const handleCancel = () => {
      formRef.resetFields()
      setListUnit([])
      onClose()
    }
    const handleFileUpload = (file: File) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        const binaryStr = e.target?.result
        if (!binaryStr) return

        const workbook = XLSX.read(binaryStr, { type: "binary" })
        const sheetName = workbook.SheetNames[0] // Read first sheet
        const sheet = workbook.Sheets[sheetName]
        const res = XLSX.utils.sheet_to_json(sheet, {
          raw: false, // lấy giá trị hiển thị thay vì giá trị gốc
        }) // Convert to JSON
        const data = res?.map((i: any) => {
          return {
            id: i.Id,
            unitName: i.UnitName,
            unitCode: i.FullUnitCode,
            productType: { name: i.ProductType },
            constructionSize: i.ConstructionSize,
            usableSize: i.UsableSize,
            price: i?.Price,
          }
        })
        setListUnit(data)
      }

      reader.readAsBinaryString(file)
      return false // Prevent Ant Design's default upload behavior
    }
    const handleExport = async () => {
      formRef.validateFields().then(async (values) => {
        props.importStore.exportUnitPricingApproval(values)
      })
    }
    const getProjects = async () => {
      const list = await projectService.getSimpleProject()
      const listProject = list.map((i) => {
        return { id: i.id, name: i.projectName }
      })

      setListProject(listProject)
    }
    const getListTower = async () => {
      const list = await towerService.getList()
      setListTower(list)
    }
    const getListFloor = async (towerId) => {
      const list = await unitService.getListFloorByTower(towerId)
      setListFloor(
        list.map((i) => {
          return { id: i, name: i }
        })
      )
    }
    const {
      appDataStore: { propertyTypes },
    } = props
    return (
      <>
        <Modal
          open={visible}
          destroyOnClose
          title={L("ADD_UNIT_MODAL_TITLE")}
          cancelText={L("BTN_CANCEL")}
          onCancel={handleCancel}
          width={"70%"}
          style={{ top: 20 }}
          onOk={handleOk}
        >
          <Form
            layout="horizontal"
            form={formRef}
            validateMessages={validateMessages}
            {...formHorizontalLayout}
          >
            <Row gutter={[8, 0]}>
              <Col span={12}>
                <FormSelect
                  name={"projectId"}
                  rule={rules.required}
                  label={L("ADD_UNIT_MODAL_PROJECT")}
                  onChange={() => {
                    formRef.setFieldValue("towerId", null)
                  }}
                  options={listProject}
                />
              </Col>
              <Col span={12}>
                <Form.Item shouldUpdate {...formVerticalLayout}>
                  {() => (
                    <FormSelect
                      name={"towerId"}
                      label={L("ADD_UNIT_MODAL_TOWER")}
                      {...formHorizontalLayout}
                      options={listTower.filter(
                        (item) =>
                          item.projectId === formRef.getFieldValue("projectId")
                      )}
                      onChange={(towerId) => {
                        formRef.setFieldValue("floorId", null)
                        getListFloor(towerId)
                      }}
                    />
                  )}
                </Form.Item>
              </Col>

              <Col span={12}>
                <FormSelect
                  name={"floorNames"}
                  label={L("ADD_UNIT_MODAL_FLOOR")}
                  selectProps={{ mode: "multiple" }}
                  options={listFloor}
                />
              </Col>
              <Col span={12}>
                <FormSelect
                  name={"productTypeId"}
                  label={L("ADD_UNIT_MODAL_UNIT_TYPE")}
                  options={propertyTypes}
                  rule={rules.required}
                />
              </Col>

              <Col span={4} />
              <Col span={20}>
                <Button onClick={handleExport} type="primary">
                  {L("BTN_UPLOAD_TEMPLATE")}
                </Button>
              </Col>
              <Col sm={{ span: 24 }} className="mt-2 mb-2">
                <Dragger
                  multiple={false}
                  fileList={[]}
                  beforeUpload={handleFileUpload}
                >
                  <div className="flex center-items center-content">
                    <InboxOutlined
                      style={{
                        fontSize: "40px",
                        color: "#6ebac4",
                        marginRight: 10,
                      }}
                    />
                    <span style={{ fontWeight: 600 }}>
                      {L("FILE_INSTRUCTION")}
                    </span>
                  </div>
                </Dragger>
              </Col>
              <Col span={24}>
                <Form.Item name={"units"} {...formVerticalLayout}>
                  <SelectedUnitTable initData={listUnit} />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      </>
    )
  })
)

export default withRouter(AddUnitModal)
