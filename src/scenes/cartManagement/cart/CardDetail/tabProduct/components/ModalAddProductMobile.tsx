import DataTable from "@components/DataTable"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { StatusTag, filterOptions, formatNumber } from "@lib/helper"
import { validateMessages } from "@lib/validation"
import unitService from "@services/projects/unitService"
import AppDataStore from "@stores/appDataStore"
import CartStore from "@stores/cart/cartStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Button, Col, Drawer, Form, Modal, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "./drawer.less"

import type { TableProps } from "antd"
const { align } = AppConsts
type TableRowSelection<T extends object = object> =
  TableProps<T>["rowSelection"]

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

    const [listFloors, setListFloors] = useState<any[]>([])
    const [allowSelect, setAllowSelect] = useState<boolean>(true)
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

    const [filter, setFilter] = useState<any>({
      maxResultCount: 10,
      skipCount: 0,
    })
    const formProjectId = Form.useWatch("projectId", formRef)
    useEffect(() => {
      if (visible) {
        setAllowSelect(true)
        setSelectedRowKeys([])
        setPageUnit({ items: [], total: 0 })
        setFilter({ maxResultCount: 10, skipCount: 0 })

        formRef.setFieldsValue({
          projectId: props?.cartStore.cartDetail?.projectId,
        })
      }
    }, [visible])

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

    const columns: any = [
      {
        title: L("CART_DETAIL_UNIT_CODE"),
        dataIndex: "unitCode",
        ellipsis: false,
        fixed: "left" as "left",
        render: (unitCode: string, item: any) => (
          <div>{unitCode ?? item?.unitName}</div>
        ),
      },

      {
        title: <>{L("CART_DETAIL_USABLE_AREA")}</>,
        dataIndex: "usableSize",
        align: align.center,
        ellipsis: false,
        key: "usableSize",
        render: (usableSize) => <>{formatNumber(usableSize)}</>,
      },
      {
        title: <>{L("CART_DETAIL_AREA_KV")}</>,
        dataIndex: "dienTichKV",
        align: align.center,
        ellipsis: false,
        key: "dienTichKV",
        render: (dienTichKV) => <>{formatNumber(dienTichKV)}</>,
      },
      {
        title: L("CART_DETAIL_UNIT_STATUS"),
        dataIndex: "statusId",
        key: "statusId",
        ellipsis: false,
        align: align.center,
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
        title: L("CART_DETAIL_UNIT_PRICE"),
        dataIndex: "price",
        key: "price",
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
    const {
      appDataStore: { projects, towers },
    } = props
    return (
      <>
        <Drawer
          open={visible}
          placement="bottom"
          rootClassName="menu-drawer-mobile-bottom"
          closeIcon={false}
          footer={
            <div className="flex gap-2">
              <Button
                onClick={handleClose}
                size="large"
                className="mr-1 bg-close text-white flex-1"
              >
                {L("MODAL_CART_CLOSE")}
              </Button>
              <Button
                size="large"
                className=" flex-1"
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
            layout="vertical"
            form={formRef}
            validateMessages={validateMessages}
          >
            <Row gutter={[8, 0]}>
              <Col xs={{ span: 24, offset: 0 }}>
                <span className="text-primary text-semi-bold">
                  {L("ADD_PRODUCT_IN_CART")}
                </span>
              </Col>
              <Col xs={{ span: 12, offset: 0 }}>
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
                  options={projects}
                />
              </Col>

              <Col xs={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("CART_DETAIL_TOWER")}
                  name="towerId"
                  selectProps={{
                    allowClear: true,
                    showSearch: true,
                    filterOption: filterOptions,
                  }}
                  onChange={(val) => getListFloors(val)}
                  options={towers?.filter(
                    (tower) => formProjectId === tower?.projectId
                  )}
                />
              </Col>
              <Col xs={{ span: 12, offset: 0 }}>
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
              <Col xs={{ span: 12, offset: 0 }}>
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
              <Col xs={{ span: 24, offset: 0 }}>
                <FormInput label={L("CART_DETAIL_KEY_UNIT")} name="keyword" />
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
              }}
            />
          </DataTable>
        </Drawer>
      </>
    )
  })
)

export default withRouter(ModalAddProduct)
