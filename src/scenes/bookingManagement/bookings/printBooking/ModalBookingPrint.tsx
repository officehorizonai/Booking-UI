import React, { useEffect } from "react"
import { Button, Card, Col, Form, Modal, Radio, Row } from "antd"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import BookingStore from "@stores/booking/bookingStore"
import {
  CloseOutlined,
  LeftCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import { getNotificationTemplateGroupedOptions } from "@lib/optionEnum"
import { ModuleTemplatePrintEnum, PrintDocumentTypeEnum } from "@lib/enum"
import systemConfigurationService from "@services/system/systemConfigurationService"

type Props = {
  bookingStore: BookingStore
  visible: boolean
  projectId: any
  bookingId?: any
  onCancel: () => void
  onOk: () => void
}

const BookingPrint = inject(Stores.BookingStore)(
  observer(
    ({ visible, onCancel, onOk, projectId, bookingId, ...props }: Props) => {
      const [formRef] = Form.useForm()
      const [listTemplatePrint, setListTemplatePrint] = React.useState<any>([])
      const [showTypePrint, setShowTypePrint] = React.useState<any>(true)
      useEffect(() => {
        if (visible) {
          setShowTypePrint(false)
          formRef.resetFields()
          formRef.setFieldValue("hasWaterMark", true)
          setListTemplatePrint([])
        }
      }, [visible])

      const onGetTemplatePrint = async (val: any) => {
        if (val) {
          const res =
            await systemConfigurationService.getListPrintingTemplateByModule({
              projectId: projectId,
              module: ModuleTemplatePrintEnum.BOOKING_PRINTING_TEMPLATE,
              notificationCode: val,
              bookingId: bookingId,
            })

          setListTemplatePrint(res)
          setShowTypePrint(true)
        } else {
          setListTemplatePrint([])
          setShowTypePrint(false)
        }
      }

      const handleCancel = () => {
        onCancel()
      }

      const handleOk = async () => {
        await formRef.validateFields().then(async (values) => {
          delete values.notificationCode
          const body = {
            ...values,
            bookingId: bookingId,
          }

          await props.bookingStore.printAndUpload(body)
          handleCancel()
          if (props.bookingStore.fileBookingPrintAfterUpload) {
            window.open(
              props.bookingStore.fileBookingPrintAfterUpload.fileUrl,
              "_blank"
            )
          }
        })
      }

      return (
        <Modal
          style={{ top: 10 }}
          title={
            <div className="modal-title flex justify-content-between">
              {L("DETAIL_PRINT_BOOKING")}

              <CloseOutlined onClick={handleCancel} />
            </div>
          }
          width={"60%"}
          open={visible}
          onCancel={handleCancel}
          onOk={handleOk}
          className="modal-custom"
          closeIcon={false}
          footer={null}
        >
          <Row>
            <Col span={24} style={{ textAlign: "right", marginBottom: 20 }}>
              <Button
                type="default"
                onClick={handleCancel}
                icon={<LeftCircleOutlined />}
                className="mr-1 "
              >
                {L("CLOSE")}
              </Button>
              <Button
                loading={props.bookingStore.isLoading}
                type="primary"
                onClick={handleOk}
                icon={<SaveOutlined />}
              >
                {L("BOOKING_DETAI_CREATE_PRINT_DOCUMENT")}
              </Button>
            </Col>
          </Row>
          <Card>
            <Form form={formRef} layout="vertical">
              <Row>
                <Col sm={{ span: 24 }}>
                  <FormSelect
                    rule={[...rules.required]}
                    options={getNotificationTemplateGroupedOptions(
                      ModuleTemplatePrintEnum.BOOKING_PRINTING_TEMPLATE
                    )}
                    onChange={(val) => onGetTemplatePrint(val)}
                    label={L("TEMPLATE_DETAIL_FUNCTION")}
                    name={"notificationCode"}
                  />
                </Col>
                {showTypePrint && (
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      className="mb-0"
                      name="hasWaterMark"
                      rules={rules.required}
                    >
                      <Radio.Group buttonStyle="solid">
                        <Row gutter={[8, 8]} className="w-100">
                          <Col span={12}>
                            <Radio value={true}>
                              {L("PRINT_TEMPLATE_DRAFT")}
                            </Radio>
                          </Col>
                          <Col span={12}>
                            <Radio value={false}>
                              {L("PRINT_TEMPLATE_REAL")}
                            </Radio>
                          </Col>
                        </Row>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                )}

                {showTypePrint && (
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      className="mb-0"
                      name="docType"
                      rules={rules.required}
                    >
                      <Radio.Group buttonStyle="solid">
                        <Row gutter={[8, 8]} className="w-100">
                          <Col span={12}>
                            <Radio value={PrintDocumentTypeEnum.Docx}>
                              {L("PRINT_TEMPLATE_WORD_TYPE")}
                            </Radio>
                          </Col>
                          <Col span={12}>
                            <Radio value={PrintDocumentTypeEnum.Pdf}>
                              {L("PRINT_TEMPLATE_PDF_TYPE")}
                            </Radio>
                          </Col>
                        </Row>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                )}

                <Col sm={{ span: 24 }}>
                  <div
                    style={{
                      width: "100%",
                      color: "#961212",
                      borderBottom: "1px solid #E8E8E8",
                      fontWeight: "bold",
                      paddingBottom: 5,
                    }}
                  >
                    {L("BOOKING_PRINTING_LIST_TEMPLATE_PRINT")}
                  </div>
                </Col>
                <Col sm={{ span: 24 }}>
                  <Form.Item
                    className="mb-0"
                    name="templateId"
                    rules={[
                      {
                        required: true,
                        message: L("PLEASE_SELECT_FIELD_TEMPLATE"),
                      },
                    ]}
                  >
                    <Radio.Group buttonStyle="solid">
                      <Row gutter={[8, 8]} className="w-100">
                        {listTemplatePrint?.map((item) => (
                          <Col span={24}>
                            <Radio value={item?.id}>{item?.templateName}</Radio>
                          </Col>
                        ))}
                      </Row>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>
        </Modal>
      )
    }
  )
)

export default withRouter(BookingPrint)
