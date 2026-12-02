import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./columns"
import { Col, Row, Table } from "antd"
import { L } from "@lib/abpUtility"
import TemplateDetailModal from "./printDetail"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { useState, useEffect } from "react"
import SystemConfigurationStore from "@stores/system/SystemConfigurationStore"
import FilterSelect from "@components/Filter/FilterSelect"
import AppDataStore from "@stores/appDataStore"
import {
  getOptionsFromEnum,
  ModuleTemplatePrintEnum,
  NotificationMethodEnum,
} from "@lib/enum"
import { getNotificationTemplateGroupedOptions } from "@lib/optionEnum"
import { appPermissions } from "@lib/appconst"
const modules = getOptionsFromEnum(ModuleTemplatePrintEnum, "MODULE")

interface IProps {
  systemConfigurationStore: SystemConfigurationStore
  appDataStore: AppDataStore
  tabKey?: any
  tabSelected?: any
}

const TemplatePrints = inject(
  Stores.SystemConfigurationStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)

    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [filters, maxResultCount, skipCount])
    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [props.tabSelected])
    const getAll = async () => {
      await props.systemConfigurationStore.getAllTemplatesMap({
        ...filters,
        maxResultCount,
        skipCount,
        notificationMethod: NotificationMethodEnum.DocxEditor,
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
    const renderFilterComponent = () => (
      <Row gutter={[4, 0]}>
        <Col sm={{ span: 8, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_MODULE")}
            value={filters?.moduleId}
            onChange={(value) => handleFilterChange({ moduleId: value })}
            options={modules}
          />
        </Col>
        <Col sm={{ span: 8, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_METHOD")}
            value={filters?.notificationCode}
            onChange={(value) =>
              handleFilterChange({ notificationCode: value })
            }
            options={getNotificationTemplateGroupedOptions(filters?.moduleId)}
          />
        </Col>
        <Col sm={{ span: 8, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_PROJECT")}
            value={filters?.projectId}
            onChange={(value) => handleFilterChange({ projectId: value })}
            options={projects}
          />
        </Col>
      </Row>
    )
    const columns = gettColumns({
      title: L("TEMPLATE_LIST_PRINT_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      ellipsis: false,
      width: 250,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table ">
              <span className="text-truncate-3">
                {item?.notificationTemplate?.templateName}
              </span>
            </a>
          </div>
        </div>
      ),
    })

    const {
      systemConfigurationStore: { tableTemplatePrint, isLoading },
      appDataStore: { projects },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={renderFilterComponent()}
          onCreate={gotoDetail}
          onRefresh={getAll}
          createPermission={
            appPermissions.setting.createAndUpdatePrintingTemplate
          }
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"TEMPLATE_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: tableTemplatePrint?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            dataSource={tableTemplatePrint?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "fit-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <TemplateDetailModal
          id={entityId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {
            getAll()
          }}
        />
      </>
    )
  })
)
export default withRouter(TemplatePrints)
