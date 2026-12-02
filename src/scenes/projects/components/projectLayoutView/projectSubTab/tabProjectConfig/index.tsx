import { SaveOutlined } from "@ant-design/icons"
import FormNumberWithType from "@components/FormItem/FormNumber/formNumberWithType"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import FeeTypeStore from "@stores/feeType/FeeTypeStore"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Radio, Row } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect } from "react"
const { formVerticalLayout } = AppConsts
type IProps = {
  feeTypeStore: FeeTypeStore
  projectMasterStore: ProjectMasterStore
  projectId: any
}
const ProjectConfig = inject(
  Stores.FeeTypeStore,
  Stores.ProjectMasterStore
)(
  observer(({ projectId, ...props }: IProps) => {
    const [formRef] = Form.useForm()
    useEffect(() => {
      getConfig()
    }, [projectId])

    useEffect(() => {
      props.feeTypeStore.getList({})
    }, [])

    const getConfig = async () => {
      await props.projectMasterStore.getProjectSetting(projectId)
      formRef.setFieldsValue({
        ...props.projectMasterStore.settingData,
      })
    }
    const saveConfig = async () => {
      formRef.validateFields().then(async (values) => {
        modalConfirm({
          title: (
            <div className="flex column center-items">
              {L("PROJECT_CONFIG_SAVE_CONFIG")}
            </div>
          ),
          onOk: async () => {
            await props.projectMasterStore.createOrUpdateSettings({
              ...values,
              projectId: projectId,
            })
          },
        })
      })
    }

    const {
      feeTypeStore: { listFeeType },
    } = props
    return (
      <div className="flex h-100 column gap-4">
        <div className="h-100 flex column">
          <Card>
            <Form
              layout="vertical"
              form={formRef}
              validateMessages={validateMessages}
              {...formVerticalLayout}
            >
              <Row gutter={[8, 8]}>
                <Col sm={{ span: 24 }}>
                  <FormSelect
                    label={L("PROJECT_CONFIG_FEE_TYPES")}
                    rule={rules.required}
                    name={"feeTypeIds"}
                    selectProps={{ mode: "multiple" }}
                    options={listFeeType}
                  />
                </Col>
                <Col sm={{ span: 12, offset: 0 }}>
                  <FormNumberWithType
                    label={L("PROJECT_CONFIG_INTEREST_RATE")}
                    rule={rules.required}
                    name={["interestRate", "interestRateTimeType"]}
                  />
                </Col>
                <Col sm={{ span: 12, offset: 0 }}>
                  <FormNumberWithType
                    label={L("PROJECT_CONFIG_INTEREST_RATE_FREE_IN")}
                    rule={rules.required}
                    name={["interestRateFreeIn", "interestRateFreeInTimeType"]}
                  />
                </Col>
                <Col sm={{ span: 24 }}>
                  <Form.Item
                    label={L("PROJECT_CONFIG_METHOD_OF_INTEREST_CALCULATION")}
                    name={"isBeforeTax"}
                  >
                    <Radio.Group
                      options={[
                        {
                          value: false,
                          label: L("AFTER_TAX"),
                        },
                        {
                          value: true,
                          label: L("BEFORE_TAX"),
                        },
                      ]}
                      size="middle"
                    />
                  </Form.Item>
                </Col>
                <Col className="text-right" sm={{ span: 24 }}>
                  <Button
                    icon={<SaveOutlined />}
                    type="primary"
                    onClick={() => saveConfig()}
                  >
                    {L("BTN_SAVE")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card>
        </div>
      </div>
    )
  })
)

export default withRouter(ProjectConfig)
