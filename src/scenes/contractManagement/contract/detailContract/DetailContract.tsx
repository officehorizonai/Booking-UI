import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"
import ContractStore from "@stores/contract/contractStore"
import Stores from "@stores/storeIdentifier"
import { Button, Card, Col, Form, Row, Tabs } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import { L } from "@lib/abpUtility"
import { ReactComponent as Building } from "@assets/icons/Building.svg"
import { ReactComponent as Tower } from "@assets/icons/Tower.svg"
import { ReactComponent as HomeContract } from "@assets/icons/HomeContract.svg"
import { ReactComponent as UserContract } from "@assets/icons/UserContract.svg"
import { ReactComponent as Deposit } from "@assets/icons/Cube.svg"
import { ReactComponent as DolarContract } from "@assets/icons/DolarContract.svg"
import { formatNumber } from "@lib/helper"
import ContractInfo from "./components/ContractInfo"
import ContractCustomers from "./components/ContractCustomers"
import AgencyAndProduct from "./components/AgencyAndProduct"
import { RequestStatusEnum } from "@lib/enum"
import PaymentSchedule from "./components/PaymentSchedule"
import ContractEventButton from "@scenes/contractManagement/contractEvent/components/contractEventButton"
import EditContractFormBookingModal from "../updateContract/EditContractComponents"

type Props = {
  visible: boolean
  contractId: number
  onCancel: any
  contractStore: ContractStore
}

const TabKeys = {
  TAB_INFO: "TAB_INFO",
  TAB_INDEX_CONTRACT: "TAB_INDEX_CONTRACT",
  TAB_HISTORY_PAYMENT: "TAB_HISTORY_PAYMENT",
  TAB_RECEIPT: "TAB_RECEIPT",
  TAB_DOCUMENT: "TAB_DOCUMENT",
  TAB_HISTORY_CONTRACT_EVENT: "TAB_HISTORY_CONTRACT_EVENT",
  TAB_HISTORY_APPROVAL: "TAB_HISTORY_APPROVAL",
  TAB_HISTORY_CHANGE: "TAB_HISTORY_CHANGE",
}

const DetailContract = inject(Stores.ContractStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()
    const [tabActiveKey, setTabActiveKey] = useState(TabKeys.TAB_INFO)
    const [allowEdit, setAllowEdit] = useState(false)

    useEffect(() => {
      if (props.visible === true) {
        getDetailContract()
        setAllowEdit(false)
      }
    }, [props.visible])

    const getDetailContract = async () => {
      if (props.contractId) {
        await props.contractStore.get(props.contractId)

        console.log(props.contractStore.detailData)
      }
    }

    const onEdit = () => {
      setAllowEdit(true)
      console.log({ ...props.contractStore.detailData })
      console.log(props.contractStore.detailData?.contractCustomers)

      formRef.setFieldsValue({
        ...props.contractStore.detailData,
        contractCustomers:
          props.contractStore.detailData?.contractCustomers.map((item) => {
            return {
              ...item,
              customerName: item?.customer?.fullName,
              isCompanyClient: item?.isCompanyClient,
              isInContract: item?.isInContract,
              isReceiveNotification: item?.isReceiveNotification,
              isSignLongContract: item?.isSignLongContract,
              isVietnamOwnerLand: item?.isVietnamOwnerLand,
              customerId: item?.customer?.id,
              fullName: item?.customer?.fullName,
              phoneNumber: item?.customer?.phone,
              identifierCardNumber: item?.customer?.identifierCardNumber ?? "",
              customerCode: item?.customer?.id.toString() ?? "",
            }
          }),
        staff: props.contractStore.detailData?.staffId,
        projectId: props.contractStore.detailData?.unit?.project?.id,
        towerId: props.contractStore.detailData?.unit?.tower?.id,
        unitId: props.contractStore.detailData?.unit?.id,
        price: props.contractStore.detailData?.unit?.price,
      })
    }

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const {
      contractStore: { isLoading, detailData },
    } = props
    return (
      <>
        <CustomDrawer
          title={L("DETAIL_CONTRACT")}
          visible={visible}
          onClose={handleClose}
          isLoading={isLoading}
          extraAction={
            <>
              {detailData?.requestDetail?.requestStatus ===
                RequestStatusEnum.DRAF && (
                <Button size="middle" type="primary" onClick={onEdit}>
                  {L("BTN_EDIT")}
                </Button>
              )}
              <Button size="middle" type="primary">
                {L("BTN_APPROVAL")}
              </Button>
              <ContractEventButton contractDetail={detailData} />
            </>
          }
        >
          <Row gutter={[8, 8]} style={{ padding: "8px" }}>
            <Col span={24}>
              <span
                style={{
                  fontWeight: "bold",
                  fontSize: "20px",
                  color: "#AC9D64",
                }}
              >
                [HD-ABC-0001] Hợp đồng đặt cọc
              </span>
            </Col>
            <Col span={24}>
              <span
                style={{
                  padding: "4px",
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Building className="mr-1 ml-2 " />
                {props.contractStore.detailData?.unit?.project?.projectName ??
                  "-"}{" "}
                <Tower className="mr-1 ml-2" />
                {props.contractStore.detailData?.unit?.tower?.name ?? "-"}
                <HomeContract className="mr-1 ml-2" />
                {props.contractStore.detailData?.unit?.unitName ?? "-"}
              </span>
            </Col>
            <Col span={24}>
              <span
                style={{
                  padding: "4px",
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <UserContract className="mr-1 ml-2" />
                {(props.contractStore.detailData?.contractCustomers &&
                  props.contractStore.detailData?.contractCustomers[0]?.customer
                    ?.fullName) ??
                  "-"}{" "}
                <Deposit className="mr-1 ml-2" />
                {formatNumber(
                  props.contractStore.detailData?.depositAmount ?? 0
                )}{" "}
                VND
                <DolarContract className="mr-1 ml-2" />
                {formatNumber(
                  props.contractStore.detailData?.totalAmount ?? 0
                )}{" "}
                VND
              </span>
            </Col>

            <Col span={24}>
              <Tabs
                activeKey={tabActiveKey}
                onTabClick={changeTab}
                className={" h-100"}
              >
                <Tabs.TabPane tab={L(TabKeys.TAB_INFO)} key={TabKeys.TAB_INFO}>
                  {!allowEdit ? (
                    <>
                      <Card>
                        <ContractInfo
                          detailContract={props.contractStore.detailData}
                        />
                      </Card>
                      <Card>
                        <ContractCustomers
                          detailContract={props.contractStore.detailData}
                        />
                      </Card>
                      <Card>
                        <AgencyAndProduct
                          detailContract={props.contractStore.detailData}
                        />
                      </Card>
                      <Card>
                        <PaymentSchedule
                          detailContract={props.contractStore.detailData}
                        />
                      </Card>
                    </>
                  ) : (
                    <Form form={formRef} layout="vertical">
                      <EditContractFormBookingModal
                        isFromModuleBooking={
                          props.contractStore.detailData?.bookingId
                            ? true
                            : false
                        }
                        contractDetail={props.contractStore.detailData}
                        formRef={formRef}
                        listBookingFromContract={
                          props.contractStore.listBookingForContract
                        }
                      />
                    </Form>
                  )}
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_INDEX_CONTRACT)}
                  key={TabKeys.TAB_INDEX_CONTRACT}
                >
                  TAB_INDEX_CONTRACT
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_HISTORY_PAYMENT)}
                  key={TabKeys.TAB_HISTORY_PAYMENT}
                >
                  TAB_HISTORY_PAYMENT
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_RECEIPT)}
                  key={TabKeys.TAB_RECEIPT}
                >
                  TAB_RECEIPT
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_DOCUMENT)}
                  key={TabKeys.TAB_DOCUMENT}
                >
                  TAB_DOCUMENT
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_HISTORY_CONTRACT_EVENT)}
                  key={TabKeys.TAB_HISTORY_CONTRACT_EVENT}
                >
                  TAB_HISTORY_CONTRACT_EVENT
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_HISTORY_APPROVAL)}
                  key={TabKeys.TAB_HISTORY_APPROVAL}
                >
                  TAB_HISTORY_APPROVAL
                </Tabs.TabPane>
                <Tabs.TabPane
                  tab={L(TabKeys.TAB_HISTORY_CHANGE)}
                  key={TabKeys.TAB_HISTORY_CHANGE}
                >
                  TAB_HISTORY_CHANGE
                </Tabs.TabPane>
              </Tabs>
            </Col>
          </Row>
        </CustomDrawer>
      </>
    )
  })
)

export default withRouter(DetailContract)
