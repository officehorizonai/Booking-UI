import { DeleteOutlined, PlusCircleFilled } from "@ant-design/icons"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import ModalCustom from "@components/ModalCustom/ModalCustom"
import { L, LError } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Row } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect } from "react"
import FormTagInModal from "./FormTagInModal"

type Props = {
  id: any
  visible: boolean
  onCancel: () => void
  onOk: () => void
  appDataStore: AppDataStore
}

const ModalApprovalProcessDetail = inject(Stores.AppDataStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const handleClose = () => {
      formRef?.resetFields()
      props.onCancel()
    }

    const getDetail = async (id?: number) => {
      if (!id) {
        formRef?.resetFields()
        formRef?.setFieldsValue({
          approvalProcessflow: [
            {
              approvalProcessStep: [{}],
            },
          ],
        })
      } else {
        // await props.floorStaffStore.get(id)
        formRef?.setFieldsValue({
          // ...props.floorStaffStore.detailData,
        })
      }
    }

    const handleSave = async () => {
      const formValues = await formRef?.validateFields()

      console.log(formValues)
      handleClose()
    }

    return (
      <ModalCustom
        showFooter={false}
        onClose={handleClose}
        width={900}
        title={L(
          props.id ? "DETAIL_APPROVAL_PROCESS" : "CREATE_APPROVAL_PROCESS"
        )}
        isOpen={props.visible}
      >
        <Form
          form={formRef}
          layout="vertical"
          validateMessages={validateMessages}
        >
          <div className="w-100 d-flex justify-content-end align-items-center mb-1">
            <div>
              <Button
                key="cancel"
                className="bg-close text-white mr-2"
                onClick={handleClose}
              >
                {L("BTN_CLOSE")}
              </Button>

              <Button key="submit" type="primary" onClick={handleSave}>
                {L("BTN_SAVE")}
              </Button>
            </div>
          </div>
          <Card>
            <Row gutter={[12, 4]}>
              <Col span={12}>
                <FormInput
                  label={L("APPROVAL_PROCESS_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="name"
                />
              </Col>
              <Col span={12}>
                <FormInput
                  label={L("APPROVAL_PROCESS_DESCRIPTION")}
                  rules={[...rules.normalText]}
                  name="description"
                />
              </Col>
              <Col span={12}>
                <FormSelect
                  options={[]}
                  label={L("APPROVAL_PROCESS_MODULE")}
                  name={"module"}
                  rule={[...rules.required]}
                />
              </Col>
              <Col span={12}>
                <FormSelect
                  options={[]}
                  label={L("APPROVAL_PROCESS_FEATURE")}
                  name={"feature"}
                  rule={[...rules.required]}
                />
              </Col>
            </Row>
          </Card>

          <Form.List name="approvalProcessflow">
            {(fields, { add, remove }) => (
              <Row gutter={[12, 8]}>
                <Col
                  span={24}
                  className="d-flex justify-content-end align-items-center mt-1"
                >
                  <Form.Item>
                    <Button
                      icon={<PlusCircleFilled />}
                      type="primary"
                      size="middle"
                      onClick={() => add()}
                    >
                      {L("ADD_APPROVAL_PROCESS_PROJECT")}
                    </Button>
                  </Form.Item>
                </Col>

                <Col span={24}>
                  {fields.map(({ key, name, ...restField }, fieldIndex) => (
                    <Card key={key} className="mb-2">
                      <FormTagInModal
                        index={name}
                        formRef={formRef}
                        projects={props.appDataStore?.projects}
                      />

                      {/* Nested Form.List đúng cách */}
                      <Form.List name={[name, "approvalProcessStep"]}>
                        {(subfields, { add: addSub, remove: removeSub }) => (
                          <>
                            <Row>
                              <div className="w-100 d-flex  justify-content-between ">
                                <span
                                  style={{
                                    color: "#AC9D64",
                                    fontWeight: 600,
                                  }}
                                >
                                  {L("APPROVAL_PROCESS_STEP_APPROVAL")}:
                                </span>
                                <Form.Item>
                                  <Button
                                    icon={<PlusCircleFilled />}
                                    type="primary"
                                    onClick={() => addSub()}
                                  >
                                    {L("ADD_STEP_APPROVAL")}
                                  </Button>
                                </Form.Item>
                              </div>
                            </Row>
                            {subfields.map(
                              (
                                { key: subKey, name: subName, ...restSubField },
                                subIndex
                              ) => (
                                <Row
                                  style={{
                                    border: "1px solid #d9d9d9",
                                    padding: "8px",
                                    borderRadius: "4px",
                                    marginBottom: "8px",
                                  }}
                                  key={subKey}
                                >
                                  <Col span={2}>
                                    <div className="w-100 h-100 d-flex align-items-center flex-column">
                                      <div
                                        style={{
                                          marginTop: 25,
                                          textAlign: "center",
                                          width: "22px",
                                          height: "22px",
                                          borderRadius: "25px",
                                          backgroundColor: "#AC9D64",
                                          color: "#fff",
                                          lineHeight: "22px",
                                        }}
                                      >
                                        {subIndex + 1}
                                      </div>
                                      <div
                                        style={{
                                          width: "2px",
                                          flex: 1, // kéo dài hết chiều cao còn lại
                                          borderRight: "2px dotted #b29e64",
                                          marginTop: "4px",
                                        }}
                                      ></div>
                                    </div>
                                  </Col>
                                  <Col span={21} key={subKey}>
                                    <Row
                                      gutter={[6, 0]}
                                      className="d-flex align-items-center"
                                    >
                                      <Col span={3}>
                                        <span className="text-primary font-semibold">
                                          {L("STEP_{0}", subIndex + 1)}:
                                        </span>
                                      </Col>
                                      <Col span={21}>
                                        <FormInput
                                          name={[subName, "stepName"]}
                                          rules={[
                                            {
                                              required: true,
                                              message: LError(
                                                "REQUIRED_FIELD_{0}",
                                                L("STEP_{0}", subIndex + 1)
                                              ),
                                            },
                                            ...rules.normalText,
                                          ]}
                                        />
                                      </Col>
                                    </Row>
                                    <Row
                                      gutter={[6, 0]}
                                      className="d-flex align-items-center"
                                    >
                                      <Col span={3}>
                                        <span className="text-primary font-semibold">
                                          {L("APPROVAL_PROCESS_TYPE")}:
                                        </span>
                                      </Col>
                                      <Col span={6}>
                                        <FormSelect
                                          options={[]}
                                          name={[subName, "type"]}
                                          rule={[
                                            {
                                              required: true,
                                              message: LError(
                                                "REQUIRED_FIELD_{0}",
                                                L("APPROVAL_PROCESS_TYPE")
                                              ),
                                            },
                                          ]}
                                        />
                                      </Col>
                                      <Col span={15}>
                                        <FormSelect
                                          options={[]}
                                          name={[subName, "typeUser"]}
                                          rule={[
                                            {
                                              required: true,
                                              message: LError(
                                                "REQUIRED_FIELD_{0}",
                                                L("APPROVAL_PROCESS_TYPE")
                                              ),
                                            },
                                          ]}
                                        />
                                      </Col>
                                    </Row>
                                    <Row
                                      gutter={[6, 0]}
                                      className="d-flex align-items-center"
                                    >
                                      <Col span={3}>
                                        <span className="text-primary font-semibold">
                                          {L("APPROVALPROCESS_USER")}:
                                        </span>
                                      </Col>
                                      <Col span={21}>
                                        <FormSelect
                                          options={[]}
                                          name={[subName, "userIds"]}
                                          rule={[
                                            {
                                              required: true,
                                              message: LError(
                                                "REQUIRED_FIELD_{0}",
                                                L("APPROVALPROCESS_USER")
                                              ),
                                            },
                                          ]}
                                        />
                                      </Col>
                                    </Row>
                                  </Col>
                                  <Col
                                    span={1}
                                    className="d-flex flex-col justify-content-center"
                                  >
                                    <DeleteOutlined
                                      onClick={() => removeSub(subName)}
                                    />
                                  </Col>
                                </Row>
                              )
                            )}
                            <Row>
                              <Col
                                span={24}
                                className="d-flex justify-content-start"
                              ></Col>
                            </Row>
                          </>
                        )}
                      </Form.List>
                    </Card>
                  ))}
                </Col>
              </Row>
            )}
          </Form.List>
        </Form>
      </ModalCustom>
    )
  })
)
export default withRouter(ModalApprovalProcessDetail)
