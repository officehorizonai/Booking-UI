import React, { useEffect, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Col, Modal, Row, Tag } from "antd"
import ImportStore from "@stores/common/importStore"
import { ModuleEnum } from "@lib/enum"
import { ExportConfigModel } from "@models/common/importColumnModel"

type Props = {
  moduleId: ModuleEnum
  visible: boolean
  onCancel: any
  onOk: any
  importStore: ImportStore
}

const ExportCofiguration = inject(Stores.ImportStore)(
  observer(({ moduleId, importStore, ...props }: Props) => {
    const formRef = useRef<any>(null)
    const [entities, setEntities] = useState<ExportConfigModel[]>([])

    useEffect(() => {
      if (props.visible) {
        getEntities(moduleId)
      }
    }, [props.visible])

    const getEntities = async (module) => {
      await importStore.getExportConfiguration(module)
      const defaultSelected = importStore.listExportConfiguration?.map(
        (entity) => ({
          ...entity,
          isSelected: true,
        })
      )
      setEntities(defaultSelected)
    }

    const handleChange = (columnName: any, checked: boolean) => {
      setEntities((prevEntities) =>
        prevEntities.map((entity) =>
          entity.columnName === columnName
            ? { ...entity, isSelected: checked }
            : entity
        )
      )
    }

    const handleSave = async () => {
      await props.onOk(entities)
      props.onCancel()
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading } = importStore

    return (
      <Modal
        open={visible}
        width={"40%"}
        style={{ top: 20 }}
        confirmLoading={isLoading}
        destroyOnClose
        title={L("EXPORT")}
        cancelText={L("BTN_CANCEL")}
        onCancel={handleClose}
        onOk={handleSave}
      >
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 24 }}>{L("EXPORT_CHOOSE_FIELD_TO_EXPORT")}</Col>
          <Col sm={{ span: 24 }} className="flex wrap gap-2">
            {entities.map((tag) => (
              <Tag.CheckableTag
                key={tag.columnName}
                className={"ant-export-tag"}
                checked={tag.isSelected || false}
                onChange={(checked) => handleChange(tag.columnName, checked)}
              >
                <span> {tag.displayName} </span>
              </Tag.CheckableTag>
            ))}
          </Col>
        </Row>
      </Modal>
    )
  })
)

export default withRouter(ExportCofiguration)
