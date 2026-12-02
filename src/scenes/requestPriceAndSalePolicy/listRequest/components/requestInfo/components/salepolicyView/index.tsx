import { useEffect, useState } from "react"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber, renderDate } from "@lib/helper"
import _ from "lodash"
import { Col, Form, Row, Table } from "antd"
import DataTable from "@components/DataTable"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import salePolicyService from "@services/salePolicy/salePolicyService"
import TextArea from "antd/es/input/TextArea"
import { IconCustom } from "@components/Icon"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { ReactComponent as Percent } from "@assets/icons/Percent.svg"
import { CaretDownOutlined, CaretRightOutlined } from "@ant-design/icons"
const { align } = AppConsts

export interface IProps {
  formRef: any
  disable: boolean
  salesPolicyId: any
}

const ScheduleContractTable: React.FC<IProps> = ({
  salesPolicyId,
  formRef,
  ...props
}) => {
  const [listSalePolicy, setListSalePolicy] = useState<any>([])
  const [dataPromotion, setDataPromotion] = useState<any>([])
  const [dataPaymentChedule, setDataPaymentSchedule] = useState<any>([])
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  useEffect(() => {
    getListSalePolicy("")
  }, [])

  useEffect(() => {
    if (salesPolicyId) {
      onChangeSalePolicy(salesPolicyId)
    }
  }, [salesPolicyId])
  const getListSalePolicy = async (keyword) => {
    const res = await salePolicyService.getAll({
      maxResultCount: 10,
      skipCount: 0,
      keyword: keyword,
    })
    const list = [...res.items]?.map((i) => {
      return { ...i }
    })

    setListSalePolicy(list)
  }
  const handleSearchSalePolicy = _.debounce((keyword) => {
    getListSalePolicy(keyword)
  }, 200)
  const handleExpand = (record, e) => {
    e.stopPropagation()
    const key = record.id
    const newExpandedRowKeys = expandedRowKeys.includes(key)
      ? expandedRowKeys.filter((k) => k !== key)
      : [...expandedRowKeys, key]
    setExpandedRowKeys(newExpandedRowKeys)
  }
  const onChangeSalePolicy = async (value) => {
    setDataPromotion([])
    setDataPaymentSchedule([])
    formRef.current?.resetFields(["salesPolicyNote"])
    const res = await salePolicyService.get(value)

    // setSalePolicySelected(selected)
    setDataPaymentSchedule(
      [...res?.paymentSchedules].map((item) => {
        return { ...item, id: "pa-" + item.id }
      })
    )
    setDataPromotion(res?.promotions)

    console.log("selected", res)
    if (res) {
      formRef.current?.setFieldValue("salesPolicyNote", res?.description)
    }
  }

  const promotionColumn: any = [
    {
      title: L("SALE_POLICY_VIEW_PROMOTION_PROGRAM"),
      dataIndex: "name",
      key: "name",
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("PROMOTION_LIST_DISCOUNT_METHOD"),
      dataIndex: "discountMethod",
      key: "discountMethod",
      ellipsis: true,
      align: align.center,
      render: (val, item) => (
        <>
          {item?.amount ? (
            <span className="flex gap-1 center-content">
              {IconCustom({
                iconPath: Dolar,
                title: L("PROMOTION_METHOD_AMOUT"),
                style: { fontSize: 18 },
              })}
              {formatNumber(item?.amount)}
            </span>
          ) : (
            <span className="flex gap-1 center-content">
              {IconCustom({
                iconPath: Percent,
                title: L("PROMOTION_METHOD_PERCENT"),
                style: { fontSize: 12 },
              })}
              {formatNumber(item?.percentage)}
            </span>
          )}
        </>
      ),
    },
    {
      title: L("PROMOTION_LIST_NOTE"),
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      align: align.left,
      render: (val) => <>{val}</>,
    },
    {
      title: L("PROMOTION_LIST_VALID_DATE"),
      dataIndex: "validDate",
      key: "validDate",
      ellipsis: true,
      align: align.center,
      render: (val, record) => (
        <>
          {renderDate(record?.startDate)} - {renderDate(record?.endDate)}
        </>
      ),
    },
  ]

  const columns = [
    {
      title: L("PAYMENT_SCHEDULE_DISPLAY_NAME"),
      dataIndex: "name",
      key: "name",
      render: (text: string, record) => {
        const isExpanded = expandedRowKeys.includes(record.id)
        return (
          <div className="flex items-center gap-2">
            <span
              onClick={(e) => handleExpand(record, e)}
              style={{ cursor: "pointer" }}
            >
              {isExpanded ? <CaretDownOutlined /> : <CaretRightOutlined />}
            </span>
            <span>{text}</span>
          </div>
        )
      },
    },
    {
      title: L("PAYMENT_SCHEDULE_LIST_CONTENT"),
      dataIndex: "content",
      key: "content",
      align: align.left,
      ellipsis: true,
      render: (content, item) => (
        <>
          {L("PAYMENT_SCHEDULE_LIST_CONTENT")} :{" "}
          {item?.paymentScheduleDetails?.length}{" "}
          {L("PAYMENT_SCHEDULE_LIST_BATCH")} :{" "}
          {item?.paymentScheduleDetails
            ?.map((item) => item?.paymentPercentage)
            .join(" - ")}
        </>
      ),
    },
  ]

  const scheduleColumns = [
    {
      title: L("SCHEDULE_CONTRACT_LIST_INDEX"),
      dataIndex: "batch",
      key: "batch",
      render: (batch: string) => <>{batch}</>,
    },

    {
      title: L("SCHEDULE_CONTRACT_LIST_NAME"),
      dataIndex: "name",
      key: "name",
      render: (text: string) => <>{text}</>,
    },

    {
      title: L("SCHEDULE_CONTRACT_LIST_PERCENTAGE"),
      dataIndex: "paymentPercentage",
      key: "paymentPercentage",
      render: (text: string) => <>{text} %</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_LIST_DUE_DATE"),
      dataIndex: "dueDate",
      key: "dueDate",
      align: align.center,
      render: renderDate,
    },
  ]

  return (
    <>
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 24 }}>
          <FormSelect
            label={L("SALE_POLICY_VIEW_AGENCY")}
            name="salesPolicyId"
            rule={rules.required}
            options={listSalePolicy}
            onChange={onChangeSalePolicy}
            onSearch={handleSearchSalePolicy}
            disabled={props.disable}
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <Form.Item label={L("SALE_POLICY_VIEW_NOTE")} name="salesPolicyNote">
            <TextArea autoSize disabled />
          </Form.Item>
        </Col>
        <Col sm={{ span: 24 }} className="mb-2 ">
          <strong className="text-primary">
            {L("SALE_POLICY_VIEW_PROMOTION")}
          </strong>
        </Col>
        <Col sm={{ span: 24 }}>
          <DataTable>
            <Table
              dataSource={dataPromotion}
              columns={promotionColumn}
              rowKey="id"
              pagination={false}
            />
          </DataTable>
        </Col>
        <Col sm={{ span: 24 }} className="mb-2 mt-2">
          <strong className="text-primary">
            {L("SALE_POLICY_VIEW_PAYMENT_SCHEDULE")}
          </strong>
        </Col>
        <Col sm={{ span: 24 }}>
          <DataTable>
            <Table
              dataSource={dataPaymentChedule}
              columns={columns}
              rowKey="id"
              pagination={false}
              expandable={{
                expandIconColumnIndex: -1,
                expandedRowKeys: expandedRowKeys,
                onExpand: (expanded, record) =>
                  handleExpand(record, { stopPropagation: () => {} }),

                expandIcon: () => null,
                expandedRowRender: (record: any) => (
                  <div className="full-width expand-table">
                    <Table
                      rowKey="id"
                      size="small"
                      pagination={false}
                      columns={scheduleColumns}
                      dataSource={record?.paymentScheduleDetails ?? []}
                    />
                  </div>
                ),
              }}
            />
          </DataTable>
        </Col>
      </Row>
    </>
  )
}

export default withRouter(ScheduleContractTable)
