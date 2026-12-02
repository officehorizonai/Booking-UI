import { L } from "@lib/abpUtility"
import { Col, Input, Modal, Row, Form } from "antd"
import React, { useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import FormSelect from "@components/FormItem/FormSelect"
import { validateMessages } from "@lib/validation"
import withRouter from "@components/Layout/Router/withRouter"
import FormListCodition from "./formListCodition"
import "./configFilterModal.less"
import FilterStore from "@stores/filter/filterStore"
import { getOptionsFromEnum, OrderEnum } from "@lib/enum"
import rules from "@utils/validation"
const sortOptions = getOptionsFromEnum(OrderEnum)

interface Iprops {
  filterStore: FilterStore
  visible: boolean
  onClose: () => void
  onRefeshList: () => void
  filterId: any
  module: any
}

const ConfigFilterModal = inject(Stores.FilterStore)(
  observer(
    ({
      filterStore,
      visible,
      onClose,
      onRefeshList,
      module,
      filterId,
    }: Iprops) => {
      const formRef = useRef<any>(null)

      useEffect(() => {
        // getColumn()
      }, [])

      useEffect(() => {
        if (visible) {
          if (filterId) getFilterConfig(filterId)
          else filterStore.newColumnFilter()
        } else {
          formRef.current?.resetFields()
        }
      }, [filterId, visible])

      const getFilterConfig = async (id) => {
        if (id) {
          await filterStore.getFilter(id)
          formRef.current?.setFieldsValue(filterStore?.detailColumn)
        } else {
          formRef.current?.resetFields()
        }
      }

      // const getColumn = async () => {
      //   await filterStore.getListColumnForClient(module)
      // }
      const onSave = async () => {
        await formRef.current?.validateFields().then(async (values: any) => {
          await filterStore.createOrUpdate({
            id: filterId,
            module: module,
            ...values,
          })
          onRefeshList()
          onClose()
        })
      }
      return (
        <Modal
          open={visible}
          width="50%"
          // okButtonProps={{ style: { display: "none" } }}
          maskClosable={false}
          cancelButtonProps={{ style: { display: "none" } }}
          title={L("FILTER NAME")}
          onCancel={onClose}
          onOk={onSave}
          okText="Save"
          confirmLoading={filterStore?.isLoading}
        >
          <Form
            validateMessages={validateMessages}
            layout="vertical"
            ref={formRef}
            className="config-filter-form"
            size="middle"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }} className="header-row">
                <span>{L("DYNAMIC_FILTER_MODAL_LIST_INFORMATION")}</span>
              </Col>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("DYNAMIC_FILTER_MODAL_LIST_NAME")}
                  name="listName"
                  rules={[...rules.normalText, ...rules.required]}
                >
                  <Input
                    placeholder={L("DYNAMIC_FILTER_MODAL_ENTER_LIST_NAME")}
                  />
                </Form.Item>
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={filterStore.listColumnForClient.map((item) => {
                    return { value: item?.id, label: item?.displayName }
                  })}
                  label={L("DYNAMIC_FILTER_MODAL_DEFAULT_SORT_COLUMN")}
                  name="defaultSortColumnId"
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={sortOptions}
                  label={L("DYNAMIC_FILTER_MODAL_DEFAULT_SORT_ORDER")}
                  name="defaultSortOrder"
                />
              </Col>
              <Col sm={{ span: 24 }} className="header-row">
                <span>{L("DYNAMIC_FILTER_MODAL_CHOOSE_LIST_CONDITIONS")}</span>
              </Col>
              <Col sm={{ span: 24 }} className="sub-row">
                <span>{L("DYNAMIC_FILTER_MODAL_ALL_CONDITIONS")}</span>
              </Col>
              <Col sm={{ span: 24 }}>
                <FormListCodition
                  name={"userFilterConfigurationsAllCondition"}
                  filterlists={filterStore.listColumnForClient}
                  form={formRef}
                />
              </Col>
              <Col sm={{ span: 24 }} className="sub-row">
                <span>{L("DYNAMIC_FILTER_MODAL_ANY_CONDITIONS")}</span>
              </Col>
              <Col sm={{ span: 24 }}>
                <FormListCodition
                  form={formRef}
                  name={"userFilterConfigurationsAnyCondition"}
                  filterlists={filterStore.listColumnForClient}
                />
              </Col>
            </Row>
          </Form>
        </Modal>
      )
    }
  )
)
export default withRouter(ConfigFilterModal)
