import React, { useEffect } from "react"
import { Form, Row } from "antd"
import AppDataStore from "@stores/appDataStore"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import FormSwitchVertical from "@components/FormItem/FormSwitchVertical"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

const { formVerticalLayout } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  tabKey: string
  tabSelected: string
}

const ConfigWorkDay: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ tabKey, tabSelected, appDataStore }) => {
    const [formRef] = Form.useForm()

    useEffect(() => {
      if (tabKey === tabSelected) {
        getListWorkDay()
      }
    }, [tabSelected])

    const getListWorkDay = async () => {
      await appDataStore.getListWorkDay()

      formRef.setFieldsValue({
        ...appDataStore.listWorkDay,
      })
    }

    const onSaveWhenChange = async () => {
      const values = formRef.getFieldsValue()

      await appDataStore.changeConfigWorkday({
        ...appDataStore.listWorkDay,
        ...values,
      })
    }

    return (
      <div
        className="flex column flex-1"
        style={{ minHeight: 400, padding: 30 }}
      >
        <Form form={formRef} {...formVerticalLayout} layout="vertical">
          <Row>
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("MONDAY")}
              name={"isMondayWorking"}
            />
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("TUESDAY")}
              name={"isTuesdayWorking"}
            />
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("WEDNESDAY")}
              name={"isWednesdayWorking"}
            />
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("THURSDAY")}
              name={"isThursdayWorking"}
            />
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("FRIDAY")}
              name={"isFridayWorking"}
            />
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("SATURDAY")}
              name={"isSaturdayWorking"}
            />
            <FormSwitchVertical
              onChange={onSaveWhenChange}
              loadding={appDataStore.isLoading}
              allowMargin={false}
              label={L("SUNDAY")}
              name={"isSundayWorking"}
            />
          </Row>
        </Form>
      </div>
    )
  })
)

export default withRouter(ConfigWorkDay)
