import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LeftCircleOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { StatusTag, filterOptions, formatNumber } from "@lib/helper"
import { validateMessages } from "@lib/validation"
import towerService from "@services/master-data/towerService"
import projectService from "@services/projects/projectService"
import unitService from "@services/projects/unitService"
import AppDataStore from "@stores/appDataStore"
import CartStore from "@stores/cart/cartStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import type { TableProps } from "antd"
import { Button, Col, Form, Modal, Row, Table } from "antd"
import { debounce } from "lodash"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
const { align } = AppConsts
type TableRowSelection<T extends object = object> =
  TableProps<T>["rowSelection"]

const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

type Props = {
  visible: boolean
  onCancel: () => void
  cartStore: CartStore
  appDataStore: AppDataStore
  cartId: number
}

const ModalAddProduct = inject(
  Stores.CartStore,
  Stores.AppDataStore
)(
  observer(({ visible, onCancel, ...props }: Props) => {
    const [formRef] = Form.useForm()
    const [pageUnit, setPageUnit] = useState<any>([])
    const [listProject, setListProject] = useState<any[]>([])
    // const [listUnitType, setListUnitType] = useState<any[]>([])
    const [listTower, setListTower] = useState<any[]>([])
    const [listFloors, setListFloors] = useState<any[]>([])
    const [allowSelect, setAllowSelect] = useState<boolean>(true)
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

    const [filter, setFilter] = useState<any>({
      maxResultCount: 10,
      skipCount: 0,
    })

    useEffect(() => {
      if (visible) {
        getListProject("")
        // getListUnitType("")
        getListTower()
        setAllowSelect(true)
        setSelectedRowKeys([])
        setPageUnit({ items: [], total: 0 })
        setFilter({ maxResultCount: 10, skipCount: 0 })
        console.log()
        formRef.setFieldsValue({
          projectId: props?.cartStore.cartDetail?.projectId,
        })
        setListTower(
          listTower.filter(
            (item) => item?.projectId === props?.cartStore.cartDetail?.projectId
          )
        )
      }
    }, [visible])

    const getListProject = debounce(async (keyword: string) => {
      const res = await projectService.getAll({
        maxResultCount: 100,
        skipCount: 0,
        keyword,
        isActive: true,
      })
      const listProject = res.items.map((i) => {
        return { id: i.id, name: `${i.projectCode}` }
      })
      setListProject(listProject ?? [])
    }, 300)

    // const getListUnitType = async (keyword: string) => {
    //   const res = await unitTypeService.getAll({
    //     maxResultCount: 20,
    //     skipCount: 0,
    //     keyword,
    //     isActive: true,
    //   })
    //   setListUnitType(res?.items ?? [])
    // }

    const getListTower = async () => {
      const result = await towerService.getList({
        projectId: props?.cartStore.cartDetail?.projectId,
      })
      setListTower(result)
    }

    const getListFloors = async (towerId: number) => {
      const list = await unitService.getListFloorByTower(towerId)
      setAllowSelect(false)
      setListFloors(
        list.map((i) => {
          return { id: i, name: i }
        })
      )
    }

    const getUnit = async (filter) => {
      await formRef.validateFields()
      const values = formRef.getFieldsValue()
      let fullUnitCodesConvertArr = undefined
      if (values.fullUnitCodes !== undefined) {
        fullUnitCodesConvertArr = values.fullUnitCodes
          .trim()
          .split(/[\s,]+/)
          .filter((x) => x !== "")
      }

      delete values.fullUnitCodes
      const res = await unitService.GetAllForCart({
        ...values,
        ...filter,
        fullUnitCodes: fullUnitCodesConvertArr,
        isActive: true,
        cartId: props.cartId,
        notInCartId: props.cartId,
      })

      setPageUnit(res)
    }

    const handleAddProductInCard = async () => {
      const body = {
        unitIds: selectedRowKeys,
        cartId: props.cartId,
      }
      if (body.unitIds.length === 0) {
        Modal.warning({
          title: L("PLEASE_SELECT_PRODUCT"),
        })
      } else {
        await props.cartStore.assignProducts(body)
        handleClose()
      }
    }

    const handleClose = () => {
      formRef?.resetFields()

      onCancel()
    }

    const handleTableChange = (pagination: any) => {
      const newFilter = {
        ...filter,
        maxResultCount: pagination?.pageSize,
        skipCount: (pagination.current - 1) * pagination.pageSize,
      }

      getUnit(newFilter)
      setFilter(newFilter)
    }

    const columns = [
      {
        title: L("CART_DETAIL_UNIT_CODE"),
        dataIndex: "unitCode",
        width: 200,
        ellipsis: false,
        render: (unitCode: string, item: any) => (
          <div className="action-column">
            <div className="data-area">
              <a className="link-text-table p-2">
                {unitCode ?? item?.unitName}
              </a>
            </div>
          </div>
        ),
      },
      {
        title: L("CART_DETAIL_UNIT_TYPE"),
        dataIndex: "unitType",
        key: "unitType",
        ellipsis: false,
        width: 150,
        render: (unitType) => (
          <div className="action-column">
            <div className="data-area">
              <a className="link-text-table p-2">{unitType?.name}</a>
            </div>
          </div>
        ),
      },
      {
        title: <>{L("CART_DETAIL_USABLE_AREA")}</>,
        dataIndex: "usableSize",
        align: align.center,
        ellipsis: false,
        width: 120,
        key: "usableSize",
        render: (usableSize) => <>{formatNumber(usableSize)}</>,
      },
      {
        title: <>{L("CART_DETAIL_AREA_KV")}</>,
        dataIndex: "dienTichKV",
        align: align.center,
        ellipsis: false,
        width: 120,
        key: "dienTichKV",
        render: (dienTichKV) => <>{formatNumber(dienTichKV)}</>,
      },
      {
        title: L("CART_DETAIL_UNIT_STATUS"),
        dataIndex: "statusId",
        key: "statusId",
        ellipsis: false,
        align: align.center,
        width: 120,
        render: (statusId) =>
          StatusTag({
            value:
              props.appDataStore.unitStatus?.find((i) => i.id === statusId)
                ?.name ?? "",
            color:
              props.appDataStore.unitStatus?.find((i) => i.id === statusId)
                ?.color ?? "",
            backgroundColor:
              props.appDataStore.unitStatus?.find((i) => i.id === statusId)
                ?.backgroundColor ?? "",
          }),
      },

      {
        title: L("CART_DETAIL_UNIT_VAT"),
        dataIndex: "vatPercentage",
        key: "vatPercentage",
        ellipsis: false,
        align: align.center,
        width: 90,
        render: (vatPercentage: number) => <span>{vatPercentage ?? "-"}%</span>,
      },

      {
        title: L("CART_DETAIL_UNIT_PRICE"),
        dataIndex: "price",
        key: "price",
        width: 250,
        ellipsis: false,
        render: (price: number) => formatNumber(price),
      },
    ]

    const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const rowSelection: TableRowSelection<any> = {
      selectedRowKeys,
      onChange: onSelectChange,
      // getCheckboxProps: (record) => ({
      //   disabled: record.statusId !== UnitStatusInInqueueBookingEnum.AVAILABLE,
      // }),
    }

    return (
      <>
        <Modal
          width={"60%"}
          style={{ top: 10 }}
          open={visible}
          cancelText={<LeftCircleOutlined />}
          closeIcon={false}
          footer={
            <div className="d-flex justify-content-end">
              <Button
                icon={<CloseCircleOutlined />}
                onClick={handleClose}
                className="mr-1 bg-close text-white"
              >
                {L("MODAL_CART_CLOSE")}
              </Button>
              <Button
                className="bg-primary"
                icon={<CheckCircleOutlined />}
                onClick={handleAddProductInCard}
                type="primary"
              >
                {L("MODAL_CART_SAVE")}
              </Button>
            </div>
          }
          closable={false}
        >
          <Form
            layout="horizontal"
            form={formRef}
            validateMessages={validateMessages}
            {...formHorizontalLayout}
          >
            <Row gutter={[8, 8]}>
              <Col sm={{ span: 24, offset: 0 }}>
                <span className="text-primary">{L("ADD_PRODUCT_IN_CART")}</span>
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("CART_DETAIL_PROJECT")}
                  name="projectId"
                  disabled
                  rule={rules.required}
                  selectProps={{
                    allowClear: false,
                    showSearch: true,
                    filterOption: false,
                  }}
                  options={listProject}
                />
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("CART_DETAIL_TOWER")}
                  name="towerId"
                  selectProps={{
                    allowClear: true,
                    showSearch: true,
                    filterOption: filterOptions,
                  }}
                  onChange={(val) => getListFloors(val)}
                  options={listTower}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  disabled={allowSelect}
                  label={L("CART_DETAIL_FLOOR")}
                  name="floorNames"
                  selectProps={{
                    mode: "multiple",
                    allowClear: true,
                    showSearch: true,
                    filterOption: filterOptions,
                  }}
                  options={listFloors}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("CART_DETAIL_UNIT_STATUS")}
                  name="unitStatus"
                  selectProps={{
                    allowClear: true,
                    showSearch: true,
                    filterOption: filterOptions,
                  }}
                  options={props.appDataStore.unitStatus}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  {...formHorizontalLayout24}
                  label={L("CART_DETAIL_KEY_UNIT")}
                  name="keyword"
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  {...formHorizontalLayout24}
                  label={L("CART_DETAIL_KEY_FULL_UNIT_CODE")}
                  name="fullUnitCodes"
                  rules={[{ max: 99999999999999 }]}
                />
              </Col>
              <Col
                sm={{ span: 24, offset: 0 }}
                className="d-flex justify-content-end mb-1"
              >
                <Button
                  loading={props.cartStore.isLoading}
                  type="primary"
                  onClick={() => getUnit(filter)}
                >
                  {L("FIND_PRODUCT")}
                </Button>
              </Col>
            </Row>
          </Form>

          <DataTable
            searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
            pagination={{
              pageSize: filter?.maxResultCount,
              total: pageUnit === undefined ? 0 : pageUnit.totalCount,
              onChange: handleTableChange,
            }}
          >
            <Table
              rowSelection={rowSelection}
              size="middle"
              rowKey="id"
              columns={columns}
              pagination={false}
              dataSource={pageUnit === undefined ? [] : pageUnit.items}
              scroll={{
                x: "max-content",
                y: 400,
                scrollToFirstRowOnChange: true,
              }}
            />
          </DataTable>
        </Modal>
      </>
    )
  })
)

export default withRouter(ModalAddProduct)
