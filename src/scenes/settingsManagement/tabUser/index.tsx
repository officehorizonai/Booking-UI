import React, { useEffect, useState } from "react"
import { Button, Col, Dropdown, Menu, Modal, Row, Table } from "antd"
import { DownloadOutlined, MoreOutlined } from "@ant-design/icons"
import { inject, observer } from "mobx-react"
import CreateOrUpdateUser from "./components/createOrUpdateUser"
import { isGranted, L, LNotification } from "@lib/abpUtility"
import Stores from "../../../stores/storeIdentifier"
import UserStore from "../../../stores/administrator/userStore"
import DataTable from "../../../components/DataTable"
import AppConsts, { appPermissions } from "../../../lib/appconst"
import getColumns from "./columns"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive } from "@lib/helper"
import ResetPasswordFormModal from "@components/Modals/ResetPassword"
import FilterSelect from "@components/Filter/FilterSelect"
import { ReactComponent as ChangePassword } from "@assets/icons/Change_password.svg"
import AppDataStore from "@stores/appDataStore"
import ImportDataExcel from "@components/ImportData/ImportData"
import { ModuleEnum, ModuleImportAndExportEnum } from "@lib/enum"
import { ExcelIcon } from "@components/Icon"
import ImportStore from "@stores/common/importStore"
import ModalSelectUserChangePass from "./components/ModalSelectUserChangePass"

const { activeStatus } = AppConsts
export interface IUserProps {
  userStore: UserStore
  appDataStore: AppDataStore
  importStore: ImportStore
  listRoleFilter: any
}

const User: React.FC<IUserProps> = inject(
  Stores.UserStore,
  Stores.AppDataStore,
  Stores.ImportStore
)(
  observer((props) => {
    const [modalVisible, setModalVisible] = useState(false)
    const [modalResetPasswordVisible, setModalResetPasswordVisible] =
      useState(false)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [userId, setUserId] = useState(undefined)
    const [staffId, setStaffId] = useState<number | undefined>(0)
    const [filter, setFilter] = useState<any>({ isActive: true })
    const [showResetPassBatch, setShowResetPassBatch] = useState(false)

    const [modalImportVisible, setModalImportVisible] = useState(false)
    const currentPage = Math.floor(skipCount / maxResultCount) + 1

    useEffect(() => {
      getAll()
    }, [filter, maxResultCount, skipCount])
    const getAll = async () => {
      await props.userStore.getAll({
        ...filter,
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const toggleModal = () => {
      setModalVisible(!modalVisible)
    }

    const createOrUpdateModalOpen = async (entityDto: any) => {
      await props.userStore.getTeam("")
      setUserId(entityDto.id)
      toggleModal()
    }

    const onShowChangePasswordModal = (id: number) => {
      setStaffId(id)
      setModalResetPasswordVisible(true)
    }

    const activateOrDeactivate = async (id: number, isActive: boolean) => {
      Modal.confirm({
        title: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk: async () => {
          await props.userStore.activateOrDeactivate(id, isActive)
          handleTableChange({ current: 1, pageSize: 10 })
          await getAll()
        },
      })
    }

    const handleCreate = async () => {
      await getAll()
    }

    const onShowSetPassword = async () => {
      setShowResetPassBatch(!showResetPassBatch)
    }

    const onClose = () => {
      setShowResetPassBatch(false)
    }

    const handleFilterChange = async (filters) => {
      setFilter(filters)
      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const handleExport = async () => {
      await props.importStore.exportExcel(
        filter,
        ModuleImportAndExportEnum.EMPLOYEE
      )
    }

    const handleExportUser = async () => {
      await props.importStore.exportExcel(
        filter,
        ModuleImportAndExportEnum.ALL_USER
      )
    }

    const renderFilterComponent = () => (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterSelect
            placeholder={L("ROLE")}
            onChange={(value) => handleFilterChange({ roleId: value })}
            options={props.listRoleFilter}
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterSelect
            placeholder={L("STATUS")}
            defaultValue="true"
            onChange={(value) => handleFilterChange({ isActive: value })}
            options={activeStatus}
          />
        </Col>
      </Row>
    )

    const { users, roles, teams, isLoading } = props.userStore

    const columns = getColumns({
      title: L("FULL_NAME"),
      dataIndex: "displayName",
      key: "displayName",
      width: 280,
      ellipsis: false,
      render: (displayName: string, item: any) => (
        <Row className="action-column">
          <Col sm={{ span: 21, offset: 0 }}>
            <a
              onClick={
                isGranted(appPermissions.staff.detail)
                  ? () => createOrUpdateModalOpen({ id: item.id })
                  : () => {}
              }
              className="link-text-table"
            >
              {renderDotActive(item.isActive)} {displayName}
            </a>
          </Col>
          <Col sm={{ span: 3, offset: 0 }}>
            <Dropdown
              trigger={["click"]}
              overlay={
                <Menu>
                  {isGranted(appPermissions.staff.update) && (
                    <Menu.Item
                      key="1"
                      onClick={() => onShowChangePasswordModal(item.id)}
                    >
                      {L("RESET_PASSWORD")}
                    </Menu.Item>
                  )}
                  {isGranted(appPermissions.staff.delete) && (
                    <Menu.Item
                      key="3"
                      onClick={() =>
                        activateOrDeactivate(item.id, !item.isActive)
                      }
                    >
                      {L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE")}
                    </Menu.Item>
                  )}
                </Menu>
              }
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </Col>
        </Row>
      ),
    })

    const keywordPlaceHolder = `${L("FULL_NAME")}, ${L("EMAIL_ADDRESS")}, ${L(
      "USER_NAME"
    )}`

    return (
      <>
        <DataTable
          actionComponent={
            <>
              <Dropdown
                trigger={["click"]}
                overlay={
                  <Menu>
                    {isGranted(appPermissions.staff.exportUsers) && (
                      <Menu.Item>
                        <Button
                          onClick={handleExportUser}
                          title={L("EXPORT_EXCEL_USER")}
                          icon={<ExcelIcon />}
                        >
                          {L("EXPORT_EXCEL_USER")}
                        </Button>
                      </Menu.Item>
                    )}
                    {isGranted(appPermissions.staff.exportStaff) && (
                      <Menu.Item>
                        <Button
                          onClick={handleExport}
                          icon={<ExcelIcon />}
                          title={L("EXPORT_EXCEL_STAFF")}
                        >
                          {L("EXPORT_EXCEL_STAFF")}
                        </Button>
                      </Menu.Item>
                    )}
                  </Menu>
                }
                placement="bottomLeft"
              >
                <Button
                  className="button-secondary mr-1"
                  icon={<ExcelIcon />}
                  title={L("EXPORT_EXCEL")}
                />
              </Dropdown>

              {isGranted(appPermissions.staff.import) && (
                <Button
                  className="button-primary"
                  icon={<DownloadOutlined />}
                  onClick={() => setModalImportVisible(true)}
                  title={L("IMPORT")}
                />
              )}
              {isGranted(appPermissions.staff.batchResetPassword) && (
                <Button
                  onClick={onShowSetPassword}
                  type="primary"
                  icon={<ChangePassword style={{ height: 23, width: 23 }} />}
                />
              )}
            </>
          }
          onCreate={() => createOrUpdateModalOpen({ id: 0 })}
          onRefresh={getAll}
          handleSearch={handleFilterChange}
          searchPlaceholder={keywordPlaceHolder}
          pagination={{
            pageSize: maxResultCount,
            current: currentPage,
            total: users === undefined ? 0 : users.totalCount,
            onChange: handleTableChange,
          }}
          filterComponent={renderFilterComponent()}
        >
          <Table
            size="middle"
            rowKey={(record) => `${record.id}${record?.emailAddress}`}
            columns={columns}
            pagination={false}
            loading={props.userStore.isLoading}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
            dataSource={users === undefined ? [] : users.items}
          />
        </DataTable>
        <CreateOrUpdateUser
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
            getAll()
          }}
          userId={userId}
          onCreate={handleCreate}
          roles={roles}
          teams={teams}
          isLoading={isLoading}
        />
        <ResetPasswordFormModal
          visible={modalResetPasswordVisible}
          userId={staffId}
          onCancel={() => {
            setModalResetPasswordVisible(false)
            setStaffId(0)
          }}
        />
        <ImportDataExcel
          moduleId={ModuleEnum.EMPLOYEE}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />

        <ModalSelectUserChangePass
          visible={showResetPassBatch}
          onCancel={onClose}
        />
      </>
    )
  })
)

export default withRouter(User)
