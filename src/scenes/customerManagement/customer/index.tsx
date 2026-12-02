import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Button, Dropdown, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"
import CustomerDetailModal from "./components/detail"
import ImportDataExcel from "@components/ImportData/ImportData"
import {
  DeleteOutlined,
  DownloadOutlined,
  MergeOutlined,
  MoreOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { appPermissions } from "@lib/appconst"
import { renderDotActive } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import CustomerStore from "@stores/customer/customerStore"
import { useState, useEffect } from "react"
import AppDataStore from "@stores/appDataStore"
import {
  ActivityModuleEnum,
  CustomerActivityTypeEnum,
  ModuleEnum,
} from "@lib/enum"
import ActivityModal from "@scenes/activity/allActivity/components/activityModal"
import ActivityStore from "@stores/activity/activityStore"
import ImportStore from "@stores/common/importStore"
import ExportCofiguration from "@components/Export/exportCofiguration"
import MergeCustomerInfo from "./components/mergeCustomerInfo"
interface IProps {
  customerStore: CustomerStore
  appDataStore: AppDataStore
  activityStore: ActivityStore
  importStore: ImportStore
  tabKey?: any
  tabSelected?: any
}

const Customers = inject(
  Stores.CustomerStore,
  Stores.ActivityStore,
  Stores.ImportStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [modalActivityVisible, setModalActivityVisible] = useState(false)
    const [modalVisible, setModalVisible] = useState(false)
    const [modalExportVisible, setModalExportVisible] = useState(false)
    const [modalMergeVisible, setModalMergeVisible] = useState(false)
    const [modalImportVisible, setModalImportVisible] = useState(false)

    const [contactId, setContactId] = useState<any>(undefined)

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [filters, maxResultCount, skipCount, props.tabSelected])

    const getAll = async () => {
      setSelectedRowKeys([])
      await props.customerStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }
    const exportExcel = () => {
      // props.contactStore.exportExcel({ ...filters })
      setModalExportVisible(true)
    }
    const handleExport = async (data) => {
      props.importStore.exportCustomer(filters, data)
    }
    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const gotoDetail = async (id?) => {
      if (id) {
        setContactId(id)
        setModalVisible(true)
      } else {
        setContactId(undefined)
        setModalVisible(true)
      }
    }

    const activateOrDeactivate = async (id: number, isActive) => {
      modalConfirm({
        title: <div className="flex column center-items"></div>,
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          await props.customerStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }
    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const bulkDelete = async (ids) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {L("CUSTOMER_MULTI_ROW_ACTION_BULK_DELETE")}
          </div>
        ),
        content: L("CUSTOMER_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE_CUSTOMERS"),
        onOk: async () => {
          await props.customerStore.bulkActive(ids)
          onSelectChange([])
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
        },
      })
    }
    const createActivity = async (
      activityType: CustomerActivityTypeEnum,
      id: any
    ) => {
      await props.activityStore.createActivity(
        activityType,
        ActivityModuleEnum.CUSTOMER,
        id
      )
      setModalActivityVisible(true)
    }
    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns = gettColumns({
      title: L("CUSTOMER_LIST_DISPLAY_NAME"),
      dataIndex: "fullName",
      key: "fullName",
      fixed: "left",
      ellipsis: false,
      render: (fullName: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table">
              {renderDotActive(item.isActive)} {fullName}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "activity",
                  label: L("CREATE_ACTIVITY"),
                  children: [
                    {
                      key: "activity-phone",
                      label: L("CREATE_PHONE_ACTIVITY"),
                      onClick: () =>
                        createActivity(CustomerActivityTypeEnum.CALL, item.id),
                    },
                    {
                      key: "activity-email",
                      label: L("CREATE_EMAIL_ACTIVITY"),
                      onClick: () =>
                        createActivity(CustomerActivityTypeEnum.EMAIL, item.id),
                    },
                  ],
                },
                isGranted(appPermissions.contact.delete)
                  ? {
                      key: "active",
                      label: L(
                        item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"
                      ),
                      onClick: () =>
                        activateOrDeactivate(item.id, !item.isActive),
                    }
                  : null,
              ].filter(Boolean),
            }}
            placement="bottomLeft"
          >
            <MoreOutlined className="custom-icon-more-action-row" />
          </Dropdown>
        </div>
      ),
    })

    const {
      customerStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                <Button
                  onClick={() => setModalMergeVisible(true)}
                  disabled={!(selectedRowKeys?.length === 2)}
                  icon={<MergeOutlined />}
                  title={L("CUSTOMER_MULTI_ROW_ACTION_MERGE_CUSTOMER_INFO")}
                />
                <Button
                  icon={<UserAddOutlined />}
                  title={L("CUSTOMER_MULTI_ROW_ACTION_DISTRIBUTE_CUSTOMER")}
                />
                <Button
                  icon={<UserDeleteOutlined />}
                  title={L("CUSTOMER_MULTI_ROW_ACTION_RECOVERY_CUSTOMER")}
                />
                <Button
                  onClick={() => bulkDelete(selectedRowKeys)}
                  icon={<DeleteOutlined />}
                  title={L("CUSTOMER_MULTI_ROW_ACTION_BULK_DELETE")}
                />
              </div>
            )
          }
          filterMasterModule={ModuleEnum.CUSTOMER}
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_LIST_FILTER_KEYWORD"}
          exportExcel={
            isGranted(appPermissions.customer.export) ? exportExcel : undefined
          }
          actionComponent={
            <>
              {isGranted(appPermissions.customer.import) && (
                <Button
                  className="button-primary"
                  icon={<DownloadOutlined />}
                  onClick={() => setModalImportVisible(true)}
                  title={L("IMPORT")}
                />
              )}
            </>
          }
          pagination={{
            pageSize: maxResultCount,
            total: tableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            rowSelection={rowSelection}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <CustomerDetailModal
          id={contactId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {
            getAll()
          }}
        />
        <ExportCofiguration
          moduleId={ModuleEnum.CUSTOMER}
          visible={modalExportVisible}
          onCancel={() => setModalExportVisible(false)}
          onOk={handleExport}
        />

        <ActivityModal
          visible={modalActivityVisible}
          onClose={() => {
            setModalActivityVisible(false)
          }}
        />
        <MergeCustomerInfo
          visible={modalMergeVisible}
          onClose={() => {
            setModalMergeVisible(false)
          }}
          ids={[selectedRowKeys[0], selectedRowKeys[1]]}
          onOk={getAll}
        />

        <ImportDataExcel
          moduleId={ModuleEnum.CUSTOMER}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />
      </>
    )
  })
)
export default withRouter(Customers)
