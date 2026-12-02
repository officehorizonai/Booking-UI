import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"
import ContractStore from "@stores/contract/contractStore"
import Stores from "@stores/storeIdentifier"
import { Collapse, Form } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect } from "react"
import { validateMessages } from "@lib/validation"
import { L } from "@lib/abpUtility"
import FormContract from "./components/FormContract"
import FormCustomerList from "./components/FormCustomerList"
import FormAgencyAndProduct from "./components/FormAgencyAndProduct"
import FormPaymentSchedule from "./components/FormPaymentSchedule"
import { DiscountSourceTypeEnum, PromotionCalculationTypeEnum } from "@lib/enum"

const { Panel } = Collapse

type Props = {
  visible: boolean
  onCancel: any
  onOk: any
  contractStore: ContractStore
}

const CreateContractProduct = inject(Stores.ContractStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()

    useEffect(() => {
      if (props.visible === true) {
        formRef.setFieldsValue({
          isActive: true,
          isBooked: false,
          calculationDiscount: DiscountSourceTypeEnum.PRE_TAX,
          vatTax: 10,
          phiBaoTri: 2,
          contractCustomers: [""],
          calculationMethod: PromotionCalculationTypeEnum.CASCADING,
        })
        getListBooking("")
      }
    }, [props.visible])

    const getListBooking = async (keyword: string) => {
      await props.contractStore.getListBookingForContract({ keyword })
    }

    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
    }

    const onCreate = async () => {
      const isValid = await formRef.validateFields()
      if (!isValid) {
        return
      }
      // Lấy giá trị từ form
      const values = formRef.getFieldsValue()

      const body = {
        ...values,
        isDraft: true,
      }
      await props.contractStore.createContract(body)

      props.onOk()
    }

    const { visible } = props
    const {
      contractStore: { isLoading },
    } = props
    return (
      <>
        <CustomDrawer
          title={L("CREATE_CONTRACT_FROM_PRODUCT")}
          visible={visible}
          onClose={handleClose}
          onCreate={onCreate}
          isLoading={isLoading}
        >
          <div style={{ padding: "5px" }}>
            <Form
              form={formRef}
              layout={"vertical"}
              validateMessages={validateMessages}
              size="middle"
            >
              <Collapse bordered activeKey={[1, 2, 3, 4]}>
                <Panel
                  header={
                    <span
                      style={{
                        color: "#AC9D64",
                        fontSize: 15,
                        fontWeight: 600,
                      }}
                    >
                      {L("CONTRACT_BOOKING_INFO_CONTRACT")}
                    </span>
                  }
                  forceRender
                  showArrow={false}
                  className="collapse-panel-cusstom mb-1"
                  key={"1"}
                >
                  <FormContract
                    bookingInfo={undefined}
                    formRef={formRef}
                    listBookingFromContract={
                      props.contractStore.listBookingForContract
                    }
                  />
                </Panel>
                <Panel
                  header={
                    <span
                      style={{
                        color: "#AC9D64",
                        fontSize: 15,
                        fontWeight: 600,
                      }}
                    >
                      {L("CONTRACT_DETAIL_KHACH_HANG")}
                    </span>
                  }
                  forceRender
                  showArrow={false}
                  className="collapse-panel-cusstom mb-1"
                  key={"2"}
                >
                  <FormCustomerList formRef={formRef} />
                </Panel>
                <Panel
                  header={
                    <span
                      style={{
                        color: "#AC9D64",
                        fontSize: 15,
                        fontWeight: 600,
                      }}
                    >
                      {L("CONTRACT_DETAIL_DON_VI_BAN_HANG")}{" "}
                    </span>
                  }
                  forceRender
                  showArrow={false}
                  className="collapse-panel-cusstom mb-1"
                  key={"3"}
                >
                  <FormAgencyAndProduct formRef={formRef} />
                </Panel>
                <Panel
                  header={
                    <span
                      style={{
                        color: "#AC9D64",
                        fontSize: 15,
                        fontWeight: 600,
                      }}
                    >
                      {L("CONTRACT_DETAIL_CHINH_SACH_BAN_HANG")}
                    </span>
                  }
                  forceRender
                  showArrow={false}
                  className="collapse-panel-cusstom mb-1"
                  key={"3"}
                >
                  <FormPaymentSchedule formRef={formRef} />
                </Panel>
              </Collapse>
            </Form>
          </div>
        </CustomDrawer>
      </>
    )
  })
)

export default withRouter(CreateContractProduct)
