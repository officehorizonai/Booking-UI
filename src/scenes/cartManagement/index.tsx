import React from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Cart from "./cart"
import { useIsMobile } from "@lib/helper"

interface IProps {
  appDataStore: AppDataStore
}

const CartManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const isMobile = useIsMobile()

    React.useEffect(() => {
      props.appDataStore.getListCart()
      props.appDataStore.getListEmployee()
    }, [])

    return (
      <>
        <div
          className={`${isMobile ? "p-8 h-100 w-100" : "container-element"}`}
        >
          <Cart />
        </div>
      </>
    )
  })
)

export default CartManagement
