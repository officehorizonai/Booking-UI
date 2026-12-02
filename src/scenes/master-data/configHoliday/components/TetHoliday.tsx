import DataTable from "@components/DataTable"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import withRouter from "@components/Layout/Router/withRouter"
import ModalCustom from "@components/ModalCustom/ModalCustom"
import { L } from "@lib/abpUtility"
import { renderDate, renderDateTime } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Card, Col, Form, Row, Table } from "antd"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"

interface IProps {
  appDataStore: AppDataStore
  tabKey: string
  tabSelected: string
}

const ConfigTetHoliday: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ tabKey, tabSelected, appDataStore }) => {
    const [isShowModalCreate, setIsShowModalCreate] = useState(false)
    const [formRef] = Form.useForm()
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [recordetail, setRecordetail] = useState<any>(undefined)

    useEffect(() => {
      if (tabKey === tabSelected) {
        getListHoliday()
      }
    }, [tabSelected, filters, maxResultCount, skipCount])

    const getListHoliday = async () => {
      await appDataStore.getAllHoliday({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const onCreate = () => {
      setIsShowModalCreate(true)
      setRecordetail(undefined)
      formRef.resetFields()
    }

    const onShowDetail = (record) => {
      setIsShowModalCreate(true)
      setRecordetail(record)
      formRef.setFieldsValue({
        ...record,
        date: record?.date ? dayjs(record?.date) : null,
      })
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

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const onCloseModalCreate = () => {
      setIsShowModalCreate(false)
    }

    const handleCreateOrUpdate = () => {
      let body

      formRef.validateFields().then(async (values) => {
        if (recordetail) {
          body = {
            ...recordetail,
            ...values,
          }
        } else {
          body = {
            ...values,
            isActive: true,
          }
        }

        await appDataStore.createOrUpdate({ ...body })
        onCloseModalCreate()
        getListHoliday()
      })
    }

    const columns: any[] = [
      {
        title: L("HOLIDAY_ID"),
        dataIndex: "id",
        key: "id",
        width: 60,
        render: (id, record) => (
          <div className="py-1" onClick={() => onShowDetail(record)}>
            {id}
          </div>
        ),
      },
      {
        title: L("HOLIDAY_NAME"),
        dataIndex: "name",
        key: "name",
        width: 180,
        render: (text, record) => (
          <span onClick={() => onShowDetail(record)}>{text ?? "-"}</span>
        ),
      },
      {
        title: L("HOLIDAY_DAY"),
        dataIndex: "date",
        key: "date",
        width: 120,
        render: renderDate,
      },
      {
        title: L("HOLIDAY_CREATED_BY"),
        dataIndex: "creatorUser",
        key: "creatorUser",
        width: 150,
        render: (creatorUser) => creatorUser?.displayName,
      },
      {
        title: L("HOLIDAY_CREATED_AT"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 100,
        render: renderDateTime,
      },
    ]

    const { isLoading, dataTableHoliday } = appDataStore

    return (
      <>
        <DataTable
          searchPlaceholder={"HOLIDAY_LIST_FILTER_KEYWORD"}
          handleSearch={(val) => handleFilterChange(val)}
          onCreate={onCreate}
          pagination={{
            pageSize: maxResultCount,
            total: dataTableHoliday?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={dataTableHoliday?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
              y: "calc(100vh - 300px)",
            }}
          />
        </DataTable>

        <ModalCustom
          width={600}
          title={L("ADD_HOLIDAY")}
          isOpen={isShowModalCreate}
          onClose={onCloseModalCreate}
          onOk={handleCreateOrUpdate}
        >
          <Card>
            <Form form={formRef} layout="vertical">
              <Row>
                <Col span={24}>
                  <FormInput
                    name={"name"}
                    rules={[...rules.required, rules.normalText]}
                    label={L("HOLIDAY_NAME_VIETNAMESE")}
                  />
                </Col>

                <Col span={24}>
                  <FormDatePicker
                    label={L("HOLIDAY_DAY")}
                    name="date"
                    rule={rules.required}
                  />
                </Col>
              </Row>
            </Form>
          </Card>
        </ModalCustom>
      </>
    )
  })
)

export default withRouter(ConfigTetHoliday)
