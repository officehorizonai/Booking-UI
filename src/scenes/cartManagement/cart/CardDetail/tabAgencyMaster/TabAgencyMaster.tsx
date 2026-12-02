import {
  DeleteOutlined,
  StarFilled,
  StarOutlined,
  TeamOutlined,
} from "@ant-design/icons"
import { AppComponentListBase } from "@components/AppComponentBase"
import DataTable from "@components/DataTable"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { CartAgencyCommissionEnum, CartAgencyViewSettingEnum } from "@lib/enum"
import { validateMessages } from "@lib/validation"
import agencyMatserService from "@services/agencyMaster/agencyMasterService"
import cartService from "@services/cart/cartService"
import CartStore from "@stores/cart/cartStore"
import SessionStore from "@stores/sessionStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Input, Modal, Row, Select, Table } from "antd"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import React from "react"

const { align, formHorizontalLayout, formHorizontalLayout24 } = AppConsts
const confirm = Modal.confirm

type Props = {
  cartId: number
  cartStore: CartStore
  tabActiveKey: string
  isClear: boolean
  sessionStore: SessionStore
  isEdit?: boolean
  isCommonCart?: boolean
}

@inject(Stores.CartStore, Stores.SessionStore)
@observer
class TabAgencyMaster extends AppComponentListBase<Props> {
  formRef = React.createRef<any>()

  state = {
    maxResultCount: 10,
    skipCount: 0,
    filters: {
      isActive: true,
    },
    listAgencyMaster: [] as any,
    agencyCommissionType: CartAgencyCommissionEnum.Number,
    // Agency View Setting modal
    viewSettingModalVisible: false,
    viewSettingRow: null as any,
    listUserByAgency: [] as any[],
    selectedUserIds: [] as number[],
    userSearchKeyword: "",
  }

  componentDidMount() {
    if (this.props.isClear === true) {
      this.formRef.current?.resetFields()
    }
    this.getAllAgencyMasterByCart()
    this.getListAgencyMaster()
  }

  getListAgencyMaster = async () => {
    const result = await agencyMatserService.getListAgencyMaster({
      notInCartId: this.props.cartId,
    })

    this.setState({ listAgencyMaster: result })
  }

  remebeAgencyMaster = async (id: number) => {
    confirm({
      title: LNotification("DO_YOU_WANT_TO_DEACTIVATE_THESE_ITEM"),
      okText: L("BTN_YES"),
      cancelText: L("BTN_NO"),
      onOk: async () => {
        await cartService.RemoveAgencyMaster({
          id: this.props.cartId,
          agencyMasterId: id,
        })

        this.getAllAgencyMasterByCart()
        this.getListAgencyMaster()
      },
    })
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.tabActiveKey !== this.props.tabActiveKey &&
      this.props.tabActiveKey === "CART_DETAI_TAB_INFO"
    ) {
      this.formRef.current?.resetFields()
      this.getAllAgencyMasterByCart()
      this.getListAgencyMaster()
    }
    if (
      prevProps.cartId !== this.props.cartId &&
      this.props.tabActiveKey === "CART_DETAI_TAB_INFO"
    ) {
      this.getAllAgencyMasterByCart()
      this.getListAgencyMaster()
    }
    if (prevProps.isEdit !== this.props.isEdit) {
      this.formRef.current?.resetFields()
    }
  }

  getAllAgencyMasterByCart = () => {
    this.props.cartStore.getAllAgencyMasterByCart({
      cartId: this.props.cartId,
      maxResultCount: this.state.maxResultCount,
      skipCount: this.state.skipCount,
      ...this.state.filters,
    })
  }

  handleTableChange = (pagination: any) => {
    this.setState(
      {
        skipCount: (pagination.current - 1) * this.state.maxResultCount!,
        maxResultCount: pagination.pageSize,
      },
      async () => await this.getAllAgencyMasterByCart()
    )
  }

  onAssignAgencyMaster = async () => {
    const values = await this.formRef.current?.validateFields()

    const body = {
      agencyMasterIds: values.agencyMasterIds,
      cartId: this.props.cartId,
      isActive: true,
      agencyCommissionType: this.state.agencyCommissionType,
    }
    await this.props.cartStore.assignAgencyMaster(body)
    this.formRef.current?.resetFields()
    this.getAllAgencyMasterByCart()
    this.getListAgencyMaster()
  }

  onAssignALLAgencyMaster = async () => {
    const listAgencyMaster =
      this.state.listAgencyMaster.map((item) => item?.id) ?? []
    modalConfirm({
      title: L("CONFIRM_ADD_ALL_AGENCY_TITLE"),
      content: L("CONFIRM_ADD_ALL_AGENCY_CONTENT"),
      onOk: async () => {
        const body = {
          agencyMasterIds: listAgencyMaster,
          cartId: this.props.cartId,
          isActive: true,
          agencyCommissionType: this.state.agencyCommissionType,
        }
        await this.props.cartStore.assignAgencyMaster(body)
        this.formRef.current?.resetFields()
        this.getAllAgencyMasterByCart()
        this.getListAgencyMaster()
      },
    })
  }
  onShowDetail = async (item) => {
    await this.formRef.current?.setFieldsValue({
      ...item,
      agencyCommissionType: item.agencyCommissionType,
      depositExpiryDate: item?.depositExpiryDate
        ? dayjs(item?.depositExpiryDate)
        : null,
    })
  }

  handleChangeDefaultLiving = async (agencyMasterId: number) => {
    await this.props.cartStore
      .changeDefaultLivingAgencyMaster({
        id: this.props.cartId,
        agencyMasterId: agencyMasterId,
      })
      .then(() => {
        LNotification("CHANGE_DEFAULT_LIVING_AGENCY_MASTER_SUCCESS")
        this.getAllAgencyMasterByCart()
        this.getListAgencyMaster()
      })
  }

  handleViewSettingChange = async (value: number, row: any) => {
    if (value === CartAgencyViewSettingEnum.Staff) {
      this.openViewSettingModal(row)
    } else {
      await this.props.cartStore.updateAgencyViewSetting({
        cartAgencyMasterId: row.id,
        agencyViewSetting: CartAgencyViewSettingEnum.All,
        viewConfigs: [],
      })
      this.getAllAgencyMasterByCart()
    }
  }

  openViewSettingModal = async (row: any) => {
    const users = await this.props.cartStore.getListUserByAgencyId(
      row.agencyMasterId
    )
    const existingUserIds = (row.viewConfigs || [])
      .filter((c: any) => c.type === 1)
      .map((c: any) => c.referenceId)

    this.setState({
      viewSettingModalVisible: true,
      viewSettingRow: row,
      listUserByAgency: users || [],
      selectedUserIds: existingUserIds,
      userSearchKeyword: "",
    })
  }

  closeViewSettingModal = () => {
    this.setState({
      viewSettingModalVisible: false,
      viewSettingRow: null,
      listUserByAgency: [],
      selectedUserIds: [],
      userSearchKeyword: "",
    })
  }

  handleSaveViewSetting = async () => {
    const { viewSettingRow, selectedUserIds } = this.state
    if (!viewSettingRow) return

    await this.props.cartStore.updateAgencyViewSetting({
      cartAgencyMasterId: viewSettingRow.id,
      agencyViewSetting: CartAgencyViewSettingEnum.Staff,
      viewConfigs: selectedUserIds.map((userId) => ({
        referenceId: userId,
        type: 1,
      })),
    })
    this.closeViewSettingModal()
    this.getAllAgencyMasterByCart()
  }

  handleUserSelectChange = (selectedRowKeys: React.Key[]) => {
    this.setState({ selectedUserIds: selectedRowKeys as number[] })
  }

  render() {
    const { isLoading, agenciesMaster } = this.props.cartStore
    const columns = [
      {
        title: L("TRADINGFLOOR_NAME"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        render: (agencyMaster, item) => (
          <div onClick={() => this.onShowDetail(item)}>
            {agencyMaster?.name}
          </div>
        ),
      },
      {
        title: L("TRADINGFLOOR_REPRESENTATIVE"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        render: (agencyMaster) => <>{agencyMaster?.businessOwner}</>,
      },
      {
        title: L("ACGENCY_MASTER_IS_DEFAULT_LIVING"),
        dataIndex: "isDefaultOnLiving",
        key: "isDefaultOnLiving",
        align: align.center,
        render: (isDefaultOnLiving, row) => (
          <>
            {isDefaultOnLiving ? (
              <Button
                size="large"
                type="link"
                icon={<StarFilled />}
                disabled={!this.props.isEdit}
              />
            ) : (
              <Button
                size="large"
                type="link"
                icon={<StarOutlined />}
                onClick={
                  this.isGranted(appPermissions.cart.update)
                    ? () => this.handleChangeDefaultLiving(row?.agencyMasterId)
                    : undefined
                }
                disabled={!this.props.isEdit}
              />
            )}
          </>
        ),
      },
      {
        title: L("TRADINGFLOOR_STATUS"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        align: align.left,
        ellipsis: true,
        render: (agencyMaster) => (
          <>{this.renderIsActive(agencyMaster?.isActive)}</>
        ),
      },
      {
        title: L("AGENCY_VIEW_SETTING"),
        dataIndex: "agencyViewSetting",
        key: "agencyViewSetting",
        width: 220,
        render: (agencyViewSetting, row) => (
          <div className="d-flex align-items-center" style={{ gap: 8 }}>
            <Select
              value={agencyViewSetting ?? CartAgencyViewSettingEnum.All}
              disabled={!this.props.isEdit}
              style={{ width: 170 }}
              onChange={(value) => this.handleViewSettingChange(value, row)}
              options={[
                { label: L("ALL_STAFF"), value: CartAgencyViewSettingEnum.All },
                {
                  label: L("ASSIGNED_STAFF"),
                  value: CartAgencyViewSettingEnum.Staff,
                },
              ]}
            />
            {(agencyViewSetting ?? CartAgencyViewSettingEnum.All) ===
              CartAgencyViewSettingEnum.Staff && (
              <Button
                type="link"
                onClick={() => this.openViewSettingModal(row)}
                disabled={!this.props.isEdit}
              >
                <TeamOutlined />
              </Button>
            )}
          </div>
        ),
      },

      {
        title: L("CART_DETAIL_ACTION"),
        dataIndex: "agencyMasterId",
        align: align.center,
        fixed: align.right,
        key: "agencyMasterId",
        render: (agencyMasterId) => (
          <div className="d-flex justify-content-center">
            <Button
              disabled={!this.props.isEdit}
              className="text-primary"
              onClick={() => this.remebeAgencyMaster(agencyMasterId)}
              style={{ border: "none" }}
              icon={<DeleteOutlined />}
            />
          </div>
        ),
      },
    ]

    return (
      <Card>
        <Form
          className="mb-2"
          layout="horizontal"
          ref={this.formRef}
          validateMessages={validateMessages}
          {...formHorizontalLayout}
        >
          <Row gutter={[8, 8]}>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormSelect
                disabled={!this.props.isEdit}
                label={L("CART_DETAIL_AGENCY_MASTER")}
                name="agencyMasterIds"
                options={this.state.listAgencyMaster}
                rule={rules.required}
                selectProps={{ mode: "multiple" }}
                {...formHorizontalLayout24}
              />
            </Col>

            <Col sm={{ span: 4, offset: 0 }}></Col>
            {this.props.isEdit && (
              <Col sm={{ span: 20, offset: 0 }}>
                <Button
                  type="primary"
                  className="mr-1"
                  onClick={this.onAssignAgencyMaster}
                  disabled={!this.props.isEdit}
                >
                  {L("ADD_AGENCY")}
                </Button>
                <Button
                  type="primary"
                  onClick={this.onAssignALLAgencyMaster}
                  disabled={!this.props.isEdit}
                >
                  {L("ADD_ALL_AGENCY")}
                </Button>
              </Col>
            )}
          </Row>
        </Form>

        <DataTable
          searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
          pagination={{
            pageSize: this.state.maxResultCount,
            total: agenciesMaster === undefined ? 0 : agenciesMaster.totalCount,
            onChange: this.handleTableChange,
          }}
        >
          <Table
            size="middle"
            className=" "
            // rowKey={(record) => record?.id}
            columns={columns}
            pagination={false}
            loading={isLoading}
            dataSource={
              agenciesMaster === undefined ? [] : agenciesMaster.items
            }
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>

        <Modal
          title={
            <span style={{ color: "#8B0000", fontWeight: "bold" }}>
              {L("LIST_USER")}
            </span>
          }
          open={this.state.viewSettingModalVisible}
          onCancel={this.closeViewSettingModal}
          width={700}
          footer={[
            <Button key="close" onClick={this.closeViewSettingModal}>
              {L("BTN_CLOSE")}
            </Button>,
            <Button
              key="save"
              type="primary"
              danger
              onClick={this.handleSaveViewSetting}
            >
              {L("BTN_SAVE")}
            </Button>,
          ]}
        >
          <Input.Search
            placeholder={L("SEARCH_BY_NAME_EMAIL_PHONE")}
            allowClear
            onChange={(e) =>
              this.setState({ userSearchKeyword: e.target.value })
            }
            style={{ marginBottom: 16 }}
          />
          <Table
            size="small"
            rowKey={(record: any) => record.userId}
            rowSelection={{
              selectedRowKeys: this.state.selectedUserIds,
              onChange: this.handleUserSelectChange,
            }}
            columns={[
              {
                title: "STT",
                width: 60,
                render: (_: any, __: any, index: number) => index + 1,
              },
              {
                title: L("USER_NAME"),
                dataIndex: "user",
                render: (user: any) => user?.displayName,
              },
              {
                title: "Gmail",
                dataIndex: "user",
                key: "email",
                render: (user: any) => user?.emailAddress,
              },
              {
                title: L("PHONE_NUMBER"),
                dataIndex: "user",
                key: "phone",
                render: (user: any) => user?.phoneNumber,
              },
            ]}
            dataSource={this.state.listUserByAgency.filter((item: any) => {
              const kw = this.state.userSearchKeyword?.toLowerCase() || ""
              if (!kw) return true
              const name = item.user?.displayName?.toLowerCase() || ""
              const email = item.user?.emailAddress?.toLowerCase() || ""
              const phone = item.user?.phoneNumber?.toLowerCase() || ""
              return (
                name.includes(kw) || email.includes(kw) || phone.includes(kw)
              )
            })}
            pagination={false}
            scroll={{ y: 350 }}
          />
        </Modal>
      </Card>
    )
  }
}

export default withRouter(TabAgencyMaster)
