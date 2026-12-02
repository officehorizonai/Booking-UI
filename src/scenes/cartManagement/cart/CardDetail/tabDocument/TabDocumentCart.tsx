import React from "react"
import { inject, observer } from "mobx-react"
import { AppComponentListBase } from "@components/AppComponentBase"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import FileStore from "@stores/common/fileStore"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import { isGranted } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"

type Props = {
  cartUniqueId: string
  fileStore: FileStore
  tabActiveKey: string
}

@inject(Stores.FileStore)
@observer
class TabDocumentCart extends AppComponentListBase<Props> {
  state = {
    maxResultCount: 10,
    skipCount: 0,
    filesAfter: [] as any,
  }

  componentDidMount() {
    this.getAllDocumentByCart()
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.tabActiveKey !== this.props.tabActiveKey &&
      this.props.tabActiveKey === "CART_DETAIL_TAB_DOCUMENT"
    ) {
      this.getAllDocumentByCart()
    }
  }

  getAllDocumentByCart = async () => {
    await this.props.fileStore.getFiles(this.props.cartUniqueId)
  }

  render() {
    return (
      <div>
        <UploadMultipleDocument
          disabled={!isGranted(appPermissions.cart.update)}
          notDelete={!isGranted(appPermissions.cart.update)}
          maxFile={5}
          maxSize={5}
          totalSize={50}
          moduleName={"FILES"} // Name module được cung cấp từ BE
          parentId={this.props.cartUniqueId}
          fileStore={this.props.fileStore}
        />
      </div>
    )
  }
}

export default withRouter(TabDocumentCart)
