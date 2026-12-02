import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./columns"
import { Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import PaymentScheduleDetailModal from "./components/detail"
import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import FilterGroupPanel from "@components/DataTable/FilterGroupPanel"
import ConfigurationPaymentStore from "@stores/configurationPaymentStore/configurationPaymentStore"
import PaymentMasterStore from "@stores/master-data/paymentMasterStore"
import AppDataStore from "@stores/appDataStore"
import PhaseCodeStore from "@stores/phaseCode/phaseCodeStore"
import FeeTypeStore from "@stores/feeType/FeeTypeStore"
interface IProps {
  configurationPaymentStore: ConfigurationPaymentStore
  paymentMasterStore: PaymentMasterStore
  appDataStore: AppDataStore
  phaseCodeStore: PhaseCodeStore
  feeTypeStore: FeeTypeStore
}

const ConfigPaymentSchedule = inject(
  Stores.ConfigurationPaymentStore,
  Stores.PaymentMasterStore,
  Stores.AppDataStore,
  Stores.PhaseCodeStore,
  Stores.FeeTypeStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      initDate()
    }, [])

    const initDate = async () => {
      await props.paymentMasterStore.getListPhase({ isActive: true })
      await props.paymentMasterStore.getListPeriod({ isActive: true })
      await props.phaseCodeStore.getAll({ isActive: true })
      await props.phaseCodeStore.getAllChild({ isActive: true })
      await props.appDataStore.getListProject()
      await props.feeTypeStore.getList({ isActive: true })
    }

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.configurationPaymentStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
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
        setEntityId(id)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
        setModalVisible(true)
      }
    }

    const activateOrDeactivate = async (id: number, isActive) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isActive ? <RollbackOutlined /> : <DeleteOutlined />}
          </div>
        ),
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          await props.configurationPaymentStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = gettColumns({
      title: L("PAYMENT_SCHEDULE_DISPLAY_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 200,
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column py-1">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table small">
              {/* {renderDotActive(item.isActive)} */}
              {name}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: () => activateOrDeactivate(item.id, !item.isActive),
                },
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
      configurationPaymentStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={
            <FilterGroupPanel handleSearch={handleFilterChange} />
          }
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"PAYMENT_SCHEDULE_FILTER_KEYWORD"}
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
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <PaymentScheduleDetailModal
          id={entityId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
            getAll()
          }}
        />
      </>
    )
  })
)
export default withRouter(ConfigPaymentSchedule)
