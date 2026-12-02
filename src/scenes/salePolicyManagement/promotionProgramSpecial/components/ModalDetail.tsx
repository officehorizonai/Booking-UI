import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import withRouter from "@components/Layout/Router/withRouter"
import { isGranted, L } from "@lib/abpUtility"
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Modal, Radio, Row } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import "./style.less"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import { appPermissions } from "@lib/appconst"
import {
  CloseOutlined,
  LeftCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons"

interface IProps {
  visible: boolean
  idDetail: number | undefined
  onClose: () => void
  onOke: () => void
  promotionProgramStore: PromotionProgramStore
}

const ModalDetail = inject(Stores.PromotionProgramStore)(
  observer((props: IProps) => {
    const { visible, idDetail, onClose, onOke, promotionProgramStore } = props

    const [formRef] = Form.useForm()

    const [isPercentage, setIsPercentage] = useState(true)

    useEffect(() => {
      if (visible) {
        getDetail()
      }
    }, [visible])

    const getDetail = async () => {
      if (idDetail) {
        await promotionProgramStore.getSpecial(idDetail)

        formRef.setFieldsValue({
          ...promotionProgramStore.specialPromotionDetail,
          typeShow: promotionProgramStore.specialPromotionDetail?.percentage
            ? "percentage"
            : "amount",
        })

        promotionProgramStore.specialPromotionDetail?.percentage
          ? setIsPercentage(true)
          : setIsPercentage(false)
      } else {
        formRef.resetFields()
        formRef.setFieldsValue({
          typeShow: "percentage",
        })
        setIsPercentage(true)
      }
    }

    const onChangeType = (type) => {
      type === "percentage" ? setIsPercentage(true) : setIsPercentage(false)

      formRef.setFieldsValue({
        amount: undefined,
        percentage: undefined,
      })
    }

    const handleSave = async () => {
      const values = await formRef.validateFields()
      let body = {}
      if (idDetail) {
        body = {
          ...props.promotionProgramStore.specialPromotionDetail,
          ...values,
        }
      } else
        [
          (body = {
            ...values,
          }),
        ]
      await promotionProgramStore.createOrUpdateSpecial(body)
      onOke()
    }

    return (
      <Modal
        style={{ top: 10 }}
        width={700}
        closable={false}
        open={visible}
        className="modal-custom"
        title={
          <div className="modal-title flex justify-content-between">
            {idDetail
              ? L("DETAI_PROMOTION_PROGRAM_SPECIAL")
              : L("CREATE_PROMOTION_PROGRAM_SPECIAL")}
            <CloseOutlined onClick={onClose} />
          </div>
        }
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex justify-content-end gap-1 pb-2 pr-3">
            <Button
              type="default"
              onClick={onClose}
              icon={<LeftCircleOutlined />}
              className="mr-1 "
            />
            {props?.idDetail &&
              isGranted(appPermissions.specialPromotionProgram.update) && (
                <Button
                  type="primary"
                  onClick={handleSave}
                  icon={<SaveOutlined />}
                  className="mr-1 "
                />
              )}
            {!props?.idDetail &&
              isGranted(appPermissions.specialPromotionProgram.create) && (
                <Button
                  type="primary"
                  onClick={handleSave}
                  icon={<SaveOutlined />}
                  className="mr-1"
                />
              )}
          </div>
        )}
      >
        <Card>
          <Form form={formRef} layout="vertical">
            <Row gutter={[4, 4]}>
              <Col span={24}>
                <FormInput
                  label={L("PAYMENT_PROMOTION_SPECIAL_NAME")}
                  name="name"
                  rules={rules.required}
                />
              </Col>
              <Col span={24}>
                <Form.Item
                  name="typeShow"
                  label={L("PAYMENT_PROMOTION_SPECIAL_TYPE")}
                >
                  <Radio.Group
                    onChange={(val) => onChangeType(val.target.value)}
                    style={{ width: "100%", display: "flex" }}
                  >
                    <Radio value={"percentage"}>
                      <FormNumber
                        min={0}
                        max={100}
                        disabled={!isPercentage}
                        label={L("%")}
                        name="percentage"
                        rule={isPercentage ? rules.required : rules.unRequired}
                      />
                    </Radio>
                    <Radio
                      value={"amount"}
                      style={{
                        width: "fit-content",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <FormNumber
                        min={0}
                        disabled={isPercentage}
                        label={L("MONEY_CASH")}
                        name="amount"
                        rule={!isPercentage ? rules.required : rules.unRequired}
                      />
                    </Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>

              <Col span={24}>
                <FormInput
                  label={L("PAYMENT_PROMOTION_SPECIAL_DESCRIPTION")}
                  name="description"
                  rules={rules.required}
                />
              </Col>
            </Row>
          </Form>
        </Card>

        {idDetail && (
          <Card>
            <UploadMultipleDocument
              maxFile={10}
              maxSize={5}
              totalSize={50}
              moduleName={"PROMOTIONPROGRAM"} // Name module được cung cấp từ BE
              parentId={promotionProgramStore.specialPromotionDetail?.uniqueId}
            />
          </Card>
        )}
      </Modal>
    )
  })
)
export default withRouter(ModalDetail)
