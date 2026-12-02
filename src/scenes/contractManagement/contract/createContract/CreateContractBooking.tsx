import CustomDrawer from "@components/Drawer/CustomDrawer"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L, LNotification } from "@lib/abpUtility"
import { filterOptions, notifyWarning, renderDateTime } from "@lib/helper"
import towerService from "@services/master-data/towerService"
import projectService from "@services/projects/projectService"
import ContractStore from "@stores/contract/contractStore"
import Stores from "@stores/storeIdentifier"
import { Button, Card, Col, Collapse, Form, Input, Row } from "antd"
import { debounce } from "lodash"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import PhoneIcon from "@assets/icons/Phone.svg"
import CCCD from "@assets/icons/CCCD.svg"
import CreateContractBookingModule from "./components/FormFieldBooking"
import { validateMessages } from "@lib/validation"
import { DiscountSourceTypeEnum, PromotionCalculationTypeEnum } from "@lib/enum"
import "./style.less"

const { Panel } = Collapse

type Props = {
  visible: boolean
  onCancel: any
  onOk: any
  contractStore: ContractStore
}

const stepCreateContract = {
  SELECT_BOOKING: "SELECT_BOOKING",
  CREATE_CONTRACT: "CREATE_CONTRACT",
}

const CreateContractFormBookingModal = inject(Stores.ContractStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()

    const [filters, setFilters] = useState<any>({
      keyword: "",
    })
    const [listTower, setListTower] = useState<any[]>([])
    const [listProject, setListProject] = useState<any[]>([])
    const [selectBooking, setSelectBooking] = useState<any>(undefined)
    const [step, setStep] = useState<string>(stepCreateContract.SELECT_BOOKING)

    useEffect(() => {
      if (props.visible === true) {
        getListProject("")
        getListTower()

        getListBooking(filters)
        setSelectBooking(undefined)
      }
    }, [props.visible])

    const onNextStep = (nextStep) => {
      if (selectBooking !== undefined) {
        setStep(nextStep)
        if (nextStep === stepCreateContract.CREATE_CONTRACT) {
          formRef.setFieldsValue({
            bookingId: selectBooking?.id,
            isBooked: true,
            contractCustomers: selectBooking?.customers.map((item) => {
              return {
                customerName: item?.customer?.fullName,
                isCompanyClient: item?.isCompanyClient,
                isInContract: item?.isInContract,
                isReceiveNotification: item?.isReceiveNotification,
                isSignLongContract: item?.isSignLongContract,
                isVietnamOwnerLand: item?.isVietnamOwnerLand,
                customerId: item?.customer?.id,
                fullName: item?.customer?.fullName,
                phoneNumber: item?.customer?.phone,
                identifierCardNumber:
                  item?.customer?.identifierCardNumber ?? "",
                customerCode: item?.customer?.id.toString() ?? "",
              }
            }),
            price: selectBooking?.unit?.price,
            projectId: selectBooking?.unit?.project?.id,
            towerId: selectBooking?.unit?.tower?.id,
            unitId: selectBooking?.unitId,
            agencyMasterId: selectBooking?.agencyMasterId,
            salesPolicyId: undefined,
            calculationDiscount: DiscountSourceTypeEnum.PRE_TAX,
            vatTax: 10,
            phiBaoTri: 2,
            calculationMethod: PromotionCalculationTypeEnum.CASCADING,
          })
        }
      } else {
        return notifyWarning(
          LNotification("WARNING"),
          LNotification("PLEASE_SELECT_BOOKING")
        )
      }
    }

    const getListBooking = async (filter) => {
      await props.contractStore.getListBookingForContract({ ...filter })
    }

    const getListProject = debounce(async (keyword: string) => {
      const res = await projectService.getAll({
        maxResultCount: 20,
        skipCount: 0,
        keyword,
        isActive: true,
      })
      const listProject = res.items.map((i) => {
        return { id: i.id, name: `${i.projectCode}` }
      })
      setListProject(listProject ?? [])
    }, 300)

    const getListTower = async () => {
      const result = await towerService.getList()
      setListTower(result)
    }

    const handleClose = () => {
      setStep(stepCreateContract.SELECT_BOOKING)
      props.onCancel()
    }

    const updateSearch = debounce((name, value) => {
      const newFilter = { ...filters, [name]: value }
      setFilters(newFilter)
      getListBooking(newFilter)
    }, 200)

    const handleSearch = async (name, value) => {
      const newFilter = { ...filters, [name]: value }
      setFilters(newFilter)
      getListBooking(newFilter)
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
          title={L("CREATE_CONTRACT_FROM_BOOKING")}
          showTitle={step === stepCreateContract.SELECT_BOOKING ? false : true}
          visible={visible}
          onClose={handleClose}
          onCreate={onCreate}
          isLoading={isLoading}
        >
          {step === stepCreateContract.SELECT_BOOKING && (
            <Row gutter={[8, 8]} className="px-1">
              <Col span={24}>
                <Row gutter={[8, 8]}>
                  <Col sm={{ span: 6, offset: 0 }}>
                    <label>{L("CONTRACT_BOOKING_KEYWORD")}</label>
                    <Input
                      maxLength={200}
                      placeholder={L("PLACEHOLDER_CONTRACT_BOOKING")}
                      onChange={(value) => {
                        updateSearch("keyword", value.target?.value)
                      }}
                    />
                  </Col>
                  <Col sm={{ span: 6, offset: 0 }}>
                    <label>{L("CONTRACT_BOOKING_PROJECT")}</label>
                    <FilterSelect
                      placeholder={L("CONTRACT_BOOKING_PROJECT")}
                      onChange={(val) => {
                        setListTower(
                          listTower.filter((item) => item?.projectId === val)
                        )
                        handleSearch("projectId", val)
                      }}
                      options={listProject}
                    />
                  </Col>
                  <Col sm={{ span: 6, offset: 0 }}>
                    <label>{L("CONTRACT_BOOKING_TOWER")}</label>
                    <FilterSelect
                      selectProps={{
                        allowClear: true,
                        showSearch: true,
                        filterOption: filterOptions,
                      }}
                      placeholder={L("CONTRACT_BOOKING_TOWER")}
                      onChange={(value) => handleSearch("towerId", value)}
                      options={listTower}
                    />
                  </Col>
                  <Col sm={{ span: 6, offset: 0 }}>
                    <label>{L("CONTRACT_BOOKING_KEYWORD_UNIT")}</label>
                    <Input
                      maxLength={200}
                      placeholder={L("CONTRACT_BOOKING_KEYWORD_UNIT")}
                      onChange={(unitCode) => {
                        updateSearch("unitCode", unitCode.target?.value)
                      }}
                    />
                  </Col>
                </Row>
              </Col>
              <Col span={7}>
                <Card
                  style={{
                    paddingRight: "20px",
                    paddingLeft: "5px",
                    overflowY: "auto",
                    height: "calc(100vh - 80px)",
                  }}
                >
                  <div className="d-flex pb-1">
                    {L(
                      "TOTAL_{0}_BOOKING",
                      `(${props.contractStore.listBookingForContract.length})`
                    )}
                  </div>
                  <Collapse
                    defaultActiveKey={props.contractStore.listBookingForContractGroupProject.map(
                      (item) => item?.projectId
                    )}
                    bordered
                    style={{ backgroundColor: "#FFFFFF", padding: "0px" }}
                  >
                    {props.contractStore.listBookingForContractGroupProject.map(
                      (project) => {
                        return (
                          <Panel
                            className="custom-collapse-panel-project"
                            showArrow
                            forceRender
                            header={
                              <span className="font-semibold pb-1">
                                {project?.projectName}
                              </span>
                            }
                            key={project?.projectId}
                          >
                            {project?.units?.map((item) => {
                              return (
                                <div
                                  onClick={() => setSelectBooking(item)}
                                  style={{
                                    width: "100%",
                                    backgroundColor:
                                      selectBooking?.id === item?.id
                                        ? "#AC9D64"
                                        : "#FFF5D6",
                                    marginBottom: "5px",
                                    padding: "5px",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                  }}
                                >
                                  <Row>
                                    <Col span={16}>{item?.code}</Col>
                                    <Col span={8}>
                                      <div className="d-flex justify-content-end">
                                        <span style={{ fontSize: 12 }}>
                                          {
                                            item?.customers[0]?.customer
                                              ?.fullName
                                          }
                                        </span>
                                      </div>
                                    </Col>
                                    <Col span={16}>
                                      <span style={{ fontSize: 12 }}>
                                        {item?.unit?.project?.projectName} |{" "}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: 12,
                                          color: "#EAB001",
                                        }}
                                      >
                                        {item?.unit?.tower?.code}
                                      </span>
                                    </Col>
                                    <Col span={8}>
                                      <div className="d-flex justify-content-end">
                                        <span style={{ fontSize: 12 }}>
                                          chua co
                                        </span>
                                      </div>
                                    </Col>
                                    <Col span={16}>
                                      <span style={{ fontSize: 12 }}>
                                        {item?.unit?.unitName}
                                      </span>
                                    </Col>
                                    <Col span={8}>
                                      <div className="d-flex justify-content-end">
                                        <span style={{ fontSize: 12 }}>
                                          chua co
                                        </span>
                                      </div>
                                    </Col>
                                  </Row>
                                </div>
                              )
                            })}
                          </Panel>
                        )
                      }
                    )}
                  </Collapse>
                </Card>
              </Col>
              <Col span={17}>
                <Row gutter={[4, 24]}>
                  <Col span={24} className="mb-2">
                    <Card>
                      <Row>
                        <Col span={24} className="py-2">
                          <span
                            style={{
                              color: "#961212",
                              fontSize: 15,
                              fontWeight: 600,
                            }}
                          >
                            {L("CONTRACT_BOOKING_INFO")}
                          </span>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_CODE")}</label>
                          <br />
                          <label>{selectBooking?.bookingCode ?? "-"}</label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_TIME_BOOKING")}</label>
                          <br />
                          <label>
                            {selectBooking?.bookingDate
                              ? renderDateTime(selectBooking?.bookingDate)
                              : "-"}
                          </label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_TIME_EXPIRATION")}</label>
                          <br />
                          <label>
                            {selectBooking
                              ? renderDateTime(selectBooking?.expiredDate)
                              : "-"}
                          </label>
                        </Col>
                        <Col span={6} className="py-2"></Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_STATUS_PAYMENT")}</label>
                          <br />
                          <label>{selectBooking?.paymentStatus ?? "-"}</label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_DEPOSIT")}</label>
                          <br />
                          <label>
                            {selectBooking?.depositAmountForBooking ?? "-"}
                          </label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_AGENCY")}</label>
                          <br />
                          <label>
                            {selectBooking?.agencyMaster?.name ??
                              selectBooking?.agencyMasterId}
                          </label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_NVKD")}</label>
                          <br />
                          <label>
                            {selectBooking?.staff?.fullName ??
                              selectBooking?.staffId}
                          </label>
                        </Col>

                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_CART")}</label>
                          <br />
                          <label>{selectBooking?.cart?.name ?? "-"}</label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_ZONE")}</label>
                          <br />
                          <label>--</label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_PROJECT")}</label>
                          <br />
                          <label>
                            {selectBooking?.unit?.project?.projectName ?? "-"}
                          </label>
                        </Col>
                        <Col span={6} className="py-2">
                          <label>{L("CONTRACT_BOOKING_PRODUCT")}</label>
                          <br />
                          <label>{selectBooking?.unit?.unitName ?? "-"}</label>
                        </Col>
                        <Col span={24} className="py-2">
                          <label>{L("CONTRACT_BOOKING_NOTE")}</label>
                          <br />
                          <label>
                            {selectBooking?.unit?.description ?? "-"}
                          </label>
                        </Col>
                      </Row>
                    </Card>
                  </Col>
                  <Col span={24}>
                    <Card>
                      <Row gutter={[4, 4]}>
                        <Col span={24}>
                          <span
                            style={{
                              color: "#961212",
                              fontSize: 15,
                              fontWeight: 600,
                            }}
                          >
                            {L("CONTRACT_BOOKING_INFO_USER")}
                          </span>
                        </Col>
                        {selectBooking?.customers.map((item) => {
                          return (
                            <Col span={8}>
                              <div
                                style={{
                                  border: "1px solid #AC9D64",
                                  padding: "5px",
                                  borderRadius: "5px",
                                }}
                              >
                                <div style={{ fontWeight: 600 }}>
                                  {item?.customer?.fullName}
                                </div>
                                <div
                                  style={{
                                    fontSize: 12,
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                >
                                  <img src={PhoneIcon} width={15} />{" "}
                                  {item?.customer?.phone}
                                </div>
                                <div
                                  style={{
                                    fontSize: 12,
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                >
                                  <img src={CCCD} width={15} />{" "}
                                  {item?.customer?.identifierCardNumber}
                                </div>
                              </div>
                            </Col>
                          )
                        })}
                      </Row>
                    </Card>
                  </Col>
                </Row>
              </Col>
            </Row>
          )}

          {step === stepCreateContract.CREATE_CONTRACT && (
            <div style={{ padding: "5px" }}>
              <Form
                form={formRef}
                layout={"vertical"}
                validateMessages={validateMessages}
                size="middle"
              >
                <CreateContractBookingModule
                  bookingInfo={selectBooking}
                  formRef={formRef}
                  listBookingFromContract={
                    props.contractStore.listBookingForContract
                  }
                />
              </Form>
            </div>
          )}
          {step === stepCreateContract.SELECT_BOOKING && (
            <div
              className=" d-flex justify-content-end"
              style={{
                position: "fixed",
                bottom: 0,
                right: 0,
                padding: "1rem",
                zIndex: 1000, // Đảm bảo hiển thị phía trên
              }}
            >
              <Button
                className="mr-1 bg-close text-white"
                onClick={handleClose}
              >
                {L("BTN_CLOSE")}
              </Button>
              <Button
                className="mr-1"
                type="primary"
                onClick={() => onNextStep(stepCreateContract.CREATE_CONTRACT)}
              >
                {L("BOOKING_BTN_CONTINUE")}
              </Button>
            </div>
          )}
        </CustomDrawer>
      </>
    )
  })
)

export default withRouter(CreateContractFormBookingModal)
