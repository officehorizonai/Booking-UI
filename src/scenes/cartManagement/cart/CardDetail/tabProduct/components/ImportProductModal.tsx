import React, { useState } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { Col, Form, Modal, Row, Upload } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import * as XLSX from "xlsx"
import { InboxOutlined } from "@ant-design/icons"
import CartStore from "@stores/cart/cartStore"
import SelectedUnitTable from "./selectedUnitTable"
import { notifyError } from "@lib/helper"
const { Dragger } = Upload

const { formHorizontalLayout, formVerticalLayout } = AppConsts
interface Props {
  visible: boolean
  cartId: number
  cartStore: CartStore
  onCancel: () => void
  onOk: (units) => void
}

const ImportProductModal: React.FC<Props> = inject(Stores.CartStore)(
  observer(({ visible, onCancel, onOk, ...props }) => {
    const [formRef] = Form.useForm()
    const [listUnit, setListUnit] = useState<any>([])

    const handleOk = async () => {
      const units = formRef.getFieldValue("units") || []

      if (units.length > 0) {
        const body = {
          unitIds: units.map((i: any): number => Number(i.id)),
          cartId: props.cartId,
        }
        await props.cartStore.assignProducts(body)
        handleCancel()
      } else {
        notifyError(
          LNotification("WARNING"),
          LNotification("PLEASE_SELECT_UNIT")
        )
      }
    }

    const handleCancel = () => {
      formRef.resetFields()
      setListUnit([])
      onCancel()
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
            // productType: i.ProductType,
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

export default withRouter(ImportProductModal)
