import React, { useEffect, useState, useTransition } from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Button, Card, Col, Form, Modal, Row, Table, Tag } from "antd"
import { L } from "@lib/abpUtility"
import AppDataStore from "@stores/appDataStore"
import {
  CloseOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons"
import FilterSelect from "@components/Filter/FilterSelect"
import FilterSearch from "@components/Filter/FilterSearch"
import userService from "@services/administrator/user/userService"
import DataTable from "@components/DataTable"
import AppConst from "@lib/appconst"
import UserStore from "@stores/administrator/userStore"
import "./style.css"

const confirm = Modal.confirm
const { align } = AppConst
type Props = {
  visible: boolean
  onCancel: () => void
  appDataStore: AppDataStore
  userStore: UserStore
}

const ModalSelectUserChangePass = inject(
  Stores.AppDataStore,
  Stores.UserStore
)(
  observer(({ visible, onCancel, ...props }: Props) => {
    const [formRef] = Form.useForm()

    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({
      isActive: "true",
    })

    const [userPage, setUserPage] = useState({ items: [], totalCount: 0 })
    const [isPending, startTransition] = useTransition()
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [useSelect, setUseSelect] = useState<any[]>([])

    useEffect(() => {
      if (visible) {
        getAllUser()
      }
    }, [visible, filters, maxResultCount, skipCount])

    const handleChangePasswordBatch = async () => {
      if (useSelect.length === 0) {
        confirm({
          title: L("DO_YOU_WANT_TO_RESET_ALL_USER"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk: async () => {
            await props.userStore.sendBatchResetPasswordViaEmailAddress([])
            handleClose()
          },
        })
      } else {
        confirm({
          title: L("DO_YOU_WANT_TO_RESET_USER_SELECTION"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk: async () => {
            await props.userStore.sendBatchResetPasswordViaEmailAddress(
              useSelect.map((item) => item.id)
            )
            setSelectedRowKeys([])
            setUseSelect([])
            handleClose()
          },
        })
      }
    }

    const handleFilterChange = async (filters) => {
      setFilters(filters)
      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const getAllUser = async () => {
      startTransition(async () => {
        const result: any = await userService.getAll({
          ...filters,
          maxResultCount,
          skipCount,
        })
        setUserPage(result)
        setSelectedRowKeys([])
      })
    }

    const handleDeleteUserSelected = (id) => {
      const newSelected = useSelect.filter((item) => item?.id !== id)

      setUseSelect(newSelected)
    }

    const handleClose = () => {
      formRef?.resetFields()

      onCancel()
    }
    const {
      appDataStore: { agencyMasters },
    } = props

    const columns = [
      {
        title: L("FULL_NAME"),
        dataIndex: "displayName",
        key: "displayName",
        ellipsis: false,
        width: 200,
        render: (displayName: string) => <>{displayName}</>,
      },
      {
        title: L("EMAIL_ADDRESS"),
        dataIndex: "emailAddress",
        key: "emailAddress",
        ellipsis: false,
        width: 150,
        render: (text: string) => <>{text}</>,
      },
      {
        title: L("PHONE_NUMBER"),
        dataIndex: "phoneNumber",
        key: "phoneNumber",
        ellipsis: false,
        width: 150,
        render: (phoneNumber: string) => <>{phoneNumber}</>,
      },

      {
        title: L("TEAM"),
        dataIndex: "userOrganizationUnit",
        key: "userOrganizationUnit",
        align: align.center,
        width: 130,
        render: (userOrganizationUnit) => (
          <>
            {userOrganizationUnit?.map((item, index) => (
              <Tag key={index} color={item?.isHead ? "purple " : "purple"}>
                {item?.organizationUnitName}
              </Tag>
            )) ?? []}
          </>
        ),
      },
      {
        title: L("AGENCY_MASTER"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        ellipsis: false,
        width: 300,
        render: (agencyMaster) => <>{agencyMaster?.name}</>,
      },
      {
        title: L("ROLE"),
        dataIndex: "roleNames",
        key: "roleNames",
        width: 250,

        render: (roleNames) => (
          <>
            {roleNames?.map((item, index) => (
              <Tag key={index} color="blue">
                {item}
              </Tag>
            )) ?? []}
          </>
        ),
      },
    ]

    const columnsUserSelect = [
      {
        title: L("STT"),
        dataIndex: "index",
        key: "index",
        ellipsis: false,
        width: 80,
        render: (index: number) => <>{index}</>,
      },
      {
        title: L("FULL_NAME"),
        dataIndex: "displayName",
        key: "displayName",
        ellipsis: false,
        width: 180,
        render: (displayName: string) => <>{displayName}</>,
      },
      {
        title: L("EMAIL_ADDRESS"),
        dataIndex: "emailAddress",
        key: "emailAddress",
        ellipsis: false,
        width: 150,
        render: (text: string) => <>{text}</>,
      },
      {
        title: L("PHONE_NUMBER"),
        dataIndex: "phoneNumber",
        key: "phoneNumber",
        ellipsis: false,
        width: 130,
        render: (phoneNumber: string) => <>{phoneNumber}</>,
      },

      {
        title: L("TEAM"),
        dataIndex: "userOrganizationUnit",
        key: "userOrganizationUnit",
        align: align.center,
        width: 130,
        render: (userOrganizationUnit) => (
          <>
            {userOrganizationUnit?.map((item, index) => (
              <Tag key={index} color={item?.isHead ? "purple " : "purple"}>
                {item?.organizationUnitName}
              </Tag>
            )) ?? []}
          </>
        ),
      },
      {
        title: L("AGENCY_MASTER"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        ellipsis: false,
        width: 300,
        render: (agencyMaster) => <>{agencyMaster?.name}</>,
      },
      {
        title: L("ROLE"),
        dataIndex: "roleNames",
        key: "roleNames",

        width: 200,

        render: (roleNames) => (
          <>
            {roleNames?.map((item, index) => (
              <Tag key={index} color="blue">
                {item}
              </Tag>
            )) ?? []}
          </>
        ),
      },
      {
        title: L(""),
        dataIndex: "id",
        key: "id",
        ellipsis: false,
        width: 50,
        render: (id) => (
          <Button
            onClick={() => handleDeleteUserSelected(id)}
            type="link"
            icon={<DeleteOutlined style={{ color: "#FF3B30" }} />}
          ></Button>
        ),
      },
    ]
    const currentPage = Math.floor(skipCount / maxResultCount) + 1

    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    return (
      <>
        <Modal
          style={{ top: 10 }}
          width={"70%"}
          className="modal-custom"
          title={
            <div className="modal-title flex justify-content-between">
              {L("RESET_PASSWORD_BATCH")}{" "}
              <CloseOutlined onClick={handleClose} />
            </div>
          }
          open={visible}
          closable={false}
          footer={[
            <div className="d-flex justify-content-end pr-3 pb-2" key="footer">
              <Button
                key="cancel"
                className="bg-close text-white mr-1"
                onClick={handleClose}
              >
                {L("BTN_CLOSE")}
              </Button>
              <Button
                key="submit"
                type="primary"
                onClick={handleChangePasswordBatch}
              >
                {L("BTN_SEND_MAIL")}
              </Button>
            </div>,
          ]}
        >
          <Card style={{ marginBottom: 15 }}>
            <Row gutter={[16, 16]}>
              <Col sm={{ span: 24, offset: 0 }}>
                <span>{L("MODAL_RESET_PASS_AGENT")}</span>
                <FilterSelect
                  placeholder={L("MODAL_RESET_PASS_AGENT_PLACEHOLDER")}
                  onChange={(value) =>
                    handleFilterChange({ agencyMasterId: value })
                  }
                  options={agencyMasters}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <span>{L("MODAL_RESET_PASS_GROUP_ACCOUNT")}</span>
                <FilterSelect
                  placeholder={L("MODAL_RESET_PASS_GROUP_ACCOUNT_PLACEHOLDER")}
                  defaultValue="true"
                  onChange={(value) =>
                    handleFilterChange({ sentResetPassword: value })
                  }
                  options={[
                    { label: L("ACCOUNT_NOT_SEND"), value: "false" },
                    { label: L("ACCOUNT_SENT"), value: "true" },
                  ]}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <span>{L("MODAL_RESET_PASS_GROUP_USER")}</span>
                <FilterSelect
                  placeholder={L("MODAL_RESET_PASS_GROUP_USER_PLACEHOLDER")}
                  defaultValue="true"
                  onChange={(value) => handleFilterChange({ getStaff: value })}
                  options={[
                    { label: L("USER_CDT"), value: "true" },
                    { label: L("USER_SAN"), value: "false" },
                  ]}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <span>{L("SEARCH_MODAL_RESET_PASSWORD")}</span>
                <FilterSearch
                  onChange={(e) =>
                    handleFilterChange({ keyword: e.target?.value })
                  }
                  placeholder={L("SEARCH_MODAL_RESET_PASSWORD_PLACEHOLDER")}
                />
              </Col>
            </Row>
          </Card>

          <DataTable
            pagination={{
              pageSize: maxResultCount,
              current: currentPage,
              total: userPage === undefined ? 0 : userPage.totalCount,
              onChange: handleTableChange,
            }}
          >
            <div style={{ padding: 5 }}>
              <div
                style={{
                  margin: "5px 5px",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ color: "#961212", fontWeight: 600 }}>
                  {L("SEARCH_MODAL_USER_FILTERED")}
                </span>
                <Button
                  size="middle"
                  type="primary"
                  icon={<PlusCircleOutlined />}
                  onClick={() => {
                    setUseSelect((prevSelected) => [
                      ...prevSelected,
                      ...selectedRowKeys.filter(
                        (id) => !prevSelected.includes(id)
                      ),
                    ])
                  }}
                >
                  {L("BTN_ADD_USER")}
                </Button>
              </div>
              <Table
                rowKey={(record) => record}
                size="middle"
                rowSelection={rowSelection}
                columns={columns}
                pagination={false}
                loading={isPending}
                scroll={{
                  x: "max-content",
                  scrollToFirstRowOnChange: true,
                  y: 600,
                }}
                dataSource={userPage === undefined ? [] : userPage.items}
              />
            </div>
          </DataTable>

          <Card className="mt-3">
            <div
              style={{
                margin: "5px 0px",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span style={{ color: "#961212", fontWeight: 600 }}>
                {L(
                  "SEARCH_MODAL_USER_SELECTED_CHANGE_PASS_{0}",
                  useSelect.length
                )}
              </span>
            </div>

            <Table
              rowKey={(record) => record}
              size="middle"
              columns={columnsUserSelect}
              pagination={false}
              loading={isPending}
              scroll={{
                x: "max-content",
                scrollToFirstRowOnChange: true,
                y: 600,
              }}
              dataSource={
                useSelect === undefined
                  ? []
                  : useSelect.map((item, index) => ({
                      ...item,
                      index: index + 1,
                    }))
              }
            />
          </Card>
        </Modal>
      </>
    )
  })
)

export default withRouter(ModalSelectUserChangePass)
