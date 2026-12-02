import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse, Button, Table } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
// import companyService from "@services/clientManagement/companyService";

import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import FormDatePicker from "@components/FormItem/FormDatePicker"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import _ from "lodash"
import projectService from "@services/projects/projectService"
import { getOptionsFromEnum, PinkBookStatusEnum } from "@lib/enum"
import DataTable from "@components/DataTable"
import ContractStore from "@stores/contract/contractStore"
import { ColumnsType } from "antd/es/table"
import FilterSearch from "@components/Filter/FilterSearch"
import { HomeOutlined } from "@ant-design/icons"
import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import PinkBookStore from "@stores/pinkBook/pinkBookStore"
const statusOptions = getOptionsFromEnum(PinkBookStatusEnum)

const { Panel } = Collapse
const { formHorizontalLayout, align } = AppConsts

interface ICustomerFormProps {
  contractStore: ContractStore
  pinkBookStore: PinkBookStore
  formRef: any
  visible: boolean
  detailData: any
  onClose: () => void
}
const panelKeys = {
  configBatch: "PINKBOOK_DETAIL_PANEL_CONFIG_BATCH",
  listProduct: "PINKBOOK_DETAIL_PANEL_LIST_PRODUCT",
}
const CreatePinkBookBatch = inject(
  Stores.ContractStore,
  Stores.PinkBookStore
)(
  observer((props: ICustomerFormProps) => {
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.configBatch,
    ])
    const [listProject, setListProject] = useState<any>([])
    const [listData, setListData] = useState<any>({ items: [], totalCount: 0 })
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>({ filterUnit: false })
    const formRef = props.formRef
    useEffect(() => {
      getProjects("")
    }, [])
    useEffect(() => {
      if (filters?.filterUnit) {
        getContracts()
      }
    }, [filters, maxResultCount, skipCount])
    useEffect(() => {
      if (props.visible) {
        setActiveKeyCollapse([panelKeys.configBatch, panelKeys.listProduct])
      } else {
        setListData({ items: [], totalCount: 0 })
      }
    }, [props.visible])

    const getContracts = async () => {
      await props.contractStore.getAllForPinkBook({
        ...filters,
        maxResultCount: maxResultCount,
        skipCount: skipCount,
      })
      setListData(props.contractStore.tableDataForPinkBook)
    }
    const filterUnit = async () => {
      formRef.current?.validateFields().then(async (values) => {
        const { projectId, buildingCode, unitFloor } = values
        const newFilter = {
          projectId: projectId,
          buildingCode: buildingCode,
          floorName: unitFloor,
          filterUnit: true,
        }
        handleFilterChange(newFilter)
      })
    }
    const handleCreate = async () => {
      formRef.current?.validateFields().then(async (values) => {
        const contracts = selectedRowKeys?.map((item) => {
          return { contractId: item, isGranted: false }
        })
        const body = { ...values, contracts }
        await props.pinkBookStore.createOrUpdateBatch(body)

        props.onClose()
      })
    }

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const handleFilterChange = (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }
    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }
    const getProjects = async (keyword) => {
      const res = await projectService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        keyword: keyword,
      })
      const list = [...res.items]?.map((i) => {
        return { value: i.id, label: i.projectName }
      })

      setListProject(list)
    }
    const handleSearchProject = _.debounce((keyword) => {
      getProjects(keyword)
    }, 200)

    const {
      contractStore: { isLoading },
    } = props
    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns: ColumnsType = [
      {
        title: L("PINKBOOK_LIST_PRODUCT"),
        dataIndex: "unit",
        key: "unit",
        fixed: "left",
        align: align.left,
        render: (unit) => (
          <>
            <div className="flex column">
              <strong>{unit?.project?.projectName}</strong>
              <span>
                <HomeOutlined /> {unit?.unitName}
              </span>
            </div>
          </>
        ),
      },
      {
        title: L("PINKBOOK_LIST_CONTRACT"),
        dataIndex: "code",
        key: "code",
        align: align.left,
        render: (code) => <>{code}</>,
      },
      {
        title: L("PINKBOOK_LIST_CUSTOMER"),
        dataIndex: "customer",
        key: "customer",
        align: align.left,
        ellipsis: true,
        render: (customer, item) =>
          CustomerViewMoreRender(item?.booking?.customers),
      },
      {
        title: L("PINKBOOK_LIST_HANDOVER_DATE"),
        dataIndex: "handoverDate",
        key: "handoverDate",
        align: align.center,
        ellipsis: true,
        render: (code) => <>chưa có</>,
      },
    ]
    return (
      <Form
        layout="horizontal"
        ref={formRef}
        validateMessages={validateMessages}
        {...formHorizontalLayout}
      >
        <Collapse
          bordered
          onChange={onCollapChange}
          activeKey={activeKeyCollapse}
        >
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.configBatch)}</strong>}
            key={panelKeys.configBatch}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("PINKBOOK_DETAIL_BATCH_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="name"
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  rule={rules.required}
                  options={listProject}
                  onSearch={handleSearchProject}
                  label={L("PINKBOOK_DETAIL_PROJECT")}
                  name={"projectId"}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("PINKBOOK_DETAIL_BUILDING_CODE")}
                  name="buildingCode"
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("PINKBOOK_DETAIL_FLOOR")}
                  name="unitFloor"
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("PINKBOOK_DETAIL_EXPECTED_DATE")}
                  rule={rules.required}
                  name="expectedDate"
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  rule={rules.required}
                  label={L("PINKBOOK_DETAIL_END_DATE")}
                  name="endDate"
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={statusOptions}
                  label={L("PINKBOOK_DETAIL_STATUS")}
                  name={"status"}
                />
              </Col>
              <Col sm={{ span: 12 }} />
              <Col sm={{ span: 12 }} offset={4}>
                <Button onClick={filterUnit} type="primary">
                  {L("PINKBOOK_DETAIL_FILTER_PRODUCT")}
                </Button>
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            key={panelKeys.listProduct}
            header={<strong>{L(panelKeys.listProduct)}</strong>}
            className="collapse-panel-cusstom"
          >
            <div className="flex flex-column gap-4">
              <div className="text-right">
                <FilterSearch
                  onChange={_.debounce((value) => {
                    handleFilterChange({ keyword: value?.target?.value })
                  }, 300)}
                  placeholder={L(
                    "PINBOOK_FILTER_FIN_UNIT_CONTRACT_NAME_PHONE_NUMBER_CUSTOMER"
                  )}
                />
              </div>
              <DataTable
                pagination={{
                  pageSize: maxResultCount,
                  total: listData?.totalCount ?? 0,
                  onChange: handleTableChange,
                }}
              >
                <Table
                  size="middle"
                  rowKey={(record) => record?.id}
                  columns={columns}
                  rowSelection={rowSelection}
                  dataSource={listData?.items ?? []}
                  loading={isLoading}
                  pagination={false}
                  scroll={{
                    x: "max-content",
                    scrollToFirstRowOnChange: true,
                  }}
                />
              </DataTable>
              <div className="text-right">
                <Button onClick={handleCreate} type="primary">
                  {L("PINKBOOK_DETAIL_CREATE_BATCH")}
                </Button>
              </div>
            </div>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(CreatePinkBookBatch)
