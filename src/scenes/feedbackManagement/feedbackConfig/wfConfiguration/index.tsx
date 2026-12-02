import * as React from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { useState, useEffect } from "react"
import WfConfigurationStore from "@stores/workflow/wfConfigurationStore"
import {
  CustomFieldConfigurationModel,
  PropertyConfigurationModel,
  StatusTransitionModel,
} from "@models/Workflow/ConfigurationModels"
import { L } from "@lib/abpUtility"
import { Button, Card, Col, Row, Select, Tabs } from "antd"
import { SaveOutlined } from "@ant-design/icons"
import { renderOptions } from "@lib/helper"
import TablePropertyConfiguration from "./components/tablePropertyConfiguration"
import TableCustomFieldConfiguration from "./components/tableCustomFieldConfiguration"
import TableStatusTransition from "./components/tableStatusTransition"
import WfRoleStore from "@stores/workflow/wfRoleStore"
interface IProps {
  moduleId?: number
  wfConfigurationStore: WfConfigurationStore
  wfRoleStore: WfRoleStore
}

const { TabPane } = Tabs

const settingTabs = {
  property: "WF_PROPERTY_CONFIGURE",
  customField: "WF_CUSTOM_FIELD_CONFIGURE",
  statusTransition: "WF_STATUS_TRANSITION",
}
const WfConfiguration = inject(
  Stores.WfConfigurationStore,
  Stores.WfRoleStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>({})
    const [selectedTab, setSelectedTab] = useState<any>(settingTabs.property)
    const [loadedTab, setLoadedTab] = useState<any>({})
    const [wfPropertyConfig, setWfPropertyConfig] =
      useState<PropertyConfigurationModel>(new PropertyConfigurationModel())
    const [wfCustomFieldConfig, setWfCustomFieldConfig] =
      useState<CustomFieldConfigurationModel>(
        new CustomFieldConfigurationModel()
      )
    const [wfStatusTransition, setWfStatusTransition] =
      useState<StatusTransitionModel>(new StatusTransitionModel())

    useEffect(() => {
      setFilters({ moduleId: props.moduleId, roleId: undefined })

      props.wfRoleStore.getList(props.moduleId)
    }, [])

    useEffect(() => {
      getConfiguration()
    }, [filters])

    const getConfiguration = async () => {
      if (!filters.roleId) {
        return
      }
      await props.wfConfigurationStore.getPropertyConfig(filters)
      setWfPropertyConfig(props.wfConfigurationStore.wfPropertyConfig)

      await props.wfConfigurationStore.getCustomFieldConfig(filters)
      setWfCustomFieldConfig(props.wfConfigurationStore.wfCustomFieldConfig)

      await props.wfConfigurationStore.getStatusTransition(filters)
      setWfStatusTransition(props.wfConfigurationStore.wfStatusTransition)
    }

    const updateConfiguration = async () => {
      switch (selectedTab) {
        case settingTabs.property: {
          await props.wfConfigurationStore.updatePropertyConfig(
            wfPropertyConfig
          )
          break
        }
        case settingTabs.customField: {
          await props.wfConfigurationStore.updateCustomFieldConfig(
            wfCustomFieldConfig
          )
          break
        }
        default: {
          await props.wfConfigurationStore.updateStatusTransition(
            wfStatusTransition
          )
          break
        }
      }
    }

    const handleSearch = (name, value) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, [name]: value }
        return updatedFilters
      })
    }
    const onChangeTab = (selectedTab) => {
      const isLoadedTab = loadedTab[selectedTab]

      setSelectedTab(selectedTab)
      setLoadedTab({ ...loadedTab, [selectedTab]: true })
      if (!isLoadedTab) {
        getConfiguration()
      }
    }

    const handleSelectOrDeselectProperty = (checked, name, statusId, field) => {
      const newWf = { ...wfPropertyConfig }
      const row = newWf.rows.find((row) => row.propertyName === name)
      if (row) {
        const item = row.items.find((item) => item.statusId === statusId)
        if (item) {
          item[field] = checked
        }
      }

      setWfPropertyConfig(newWf)
    }

    const handleSelectOrDeselectCustomField = (
      checked,
      customFieldId,
      statusId,
      field
    ) => {
      const newWf = { ...wfCustomFieldConfig }

      const row = newWf.rows.find((row) => row.customFieldId === customFieldId)
      if (row) {
        const item = row.items.find((item) => item.statusId === statusId)
        if (item) {
          item[field] = checked
        }
      }
      setWfCustomFieldConfig(newWf)
    }

    const handleSelectOrDeselectStatusTransition = (
      checked,
      statusId,
      statusToId,
      field
    ) => {
      const newWf = { ...wfStatusTransition }

      const row = newWf.rows.find((row) => row.statusId === statusId)
      if (row) {
        const item = row.items.find((item) => item.statusId === statusToId)
        if (item) {
          item[field] = checked
        }
      }
      setWfStatusTransition(newWf)
    }
    const groupActions = (
      <>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={updateConfiguration}
        ></Button>
      </>
    )
    const {
      wfConfigurationStore: { isLoading },
      wfRoleStore: { allRoles },
    } = props
    return (
      <Card>
        <Row gutter={[16, 8]}>
          <Col sm={{ span: 8, offset: 0 }}>
            <Select
              showSearch
              allowClear
              className="full-width"
              onChange={(value) => handleSearch("roleId", value)}
              placeholder={L("WF_ROLE")}
            >
              {renderOptions(allRoles)}
            </Select>
          </Col>
          <Col sm={{ span: 24, offset: 0 }}>
            <Tabs
              onChange={onChangeTab}
              activeKey={selectedTab}
              tabBarExtraContent={groupActions}
            >
              <TabPane tab={L(settingTabs.property)} key={settingTabs.property}>
                <TablePropertyConfiguration
                  loading={isLoading}
                  wfPropertyConfig={wfPropertyConfig}
                  onChange={handleSelectOrDeselectProperty}
                />
              </TabPane>
              <TabPane
                tab={L(settingTabs.customField)}
                key={settingTabs.customField}
              >
                <TableCustomFieldConfiguration
                  loading={isLoading}
                  wfCustomFieldConfig={wfCustomFieldConfig}
                  onChange={handleSelectOrDeselectCustomField}
                />
              </TabPane>
              <TabPane
                tab={L(settingTabs.statusTransition)}
                key={settingTabs.statusTransition}
              >
                <TableStatusTransition
                  loading={isLoading}
                  wfStatusTransition={wfStatusTransition}
                  onChange={handleSelectOrDeselectStatusTransition}
                />
              </TabPane>
            </Tabs>
          </Col>
        </Row>
      </Card>
    )
  })
)
export default withRouter(WfConfiguration)
