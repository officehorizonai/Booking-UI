import React, { useEffect, useState } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Form, Modal, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import FormNumber from "@components/FormItem/FormNumber"
import projectService from "@services/projects/projectService"
import towerService from "@services/master-data/towerService"
import AppDataStore from "@stores/appDataStore"
import SelectedUnitTable from "./selectedUnitTable"
import unitService from "@services/projects/unitService"

const { formHorizontalLayout, formVerticalLayout } = AppConsts
interface Props {
  visible: boolean
  appDataStore: AppDataStore
  onClose: () => void
  onOk: (units) => void
}

const AddUnitModal: React.FC<Props> = inject(Stores.AppDataStore)(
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
    const getUnit = async () => {
      formRef.validateFields().then(async (values) => {
        const res = await unitService.getListForPriceBook(values)
        const units = res.map((i) => {
          return {
            id: i.id,
            unitName: i.unitName,
            unitCode: i.unitName,
            productType: i.productType,
            constructionSize: i.constructionSize,
            usableSize: i.usableSize,
            price: values?.totalAmount,
          }
        })
        setListUnit(units)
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
                />
              </Col>
              <Col span={12}>
                <FormNumber
                  name={"totalAmount"}
                  label={L("ADD_UNIT_MODAL_TOTAL_AMOUNT")}
                />
              </Col>
              <Col span={12} />
              <Col span={4} />
              <Col span={20}>
                <Button onClick={getUnit} type="primary">
                  {L("BTN_FILTER_PRODUCT")}
                </Button>
              </Col>
              <Col span={24} className="mt-2">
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
