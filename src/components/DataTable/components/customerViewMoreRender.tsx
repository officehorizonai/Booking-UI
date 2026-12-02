import { PhoneOutlined, SolutionOutlined } from "@ant-design/icons"
import { ReactComponent as ContractSign } from "@assets/icons/contract-sign.svg"
import { IconCustom } from "@components/Icon"
import { L } from "@lib/abpUtility"

const CustomerViewMoreRender = (data: any[]) => {
  // const updatedAtAgo = dayjs(row.lastModificationTime).fromNow()\
  const customer = data?.find((item) => item?.isInContract) ?? (data && data[0])
  return (
    <div className="flex column">
      <span className="text-semi-bold">
        {IconCustom({
          iconPath: ContractSign,
          title: L("CONTRACT_SIGN"),
        })}{" "}
        {customer?.customer?.fullName}
      </span>
      <span className="ml-1">
        <PhoneOutlined title={L("CUSTOMER_TITLE")} />{" "}
        {
          customer?.customer?.customerPhoneNumbers?.find(
            (item) => item.isPrimary
          )?.phoneNumber
        }
      </span>
      <span className="ml-1">
        <SolutionOutlined title={L("CUSTOMER_ID")} /> {customer?.customer?.id}
      </span>
    </div>
  )
}

export default CustomerViewMoreRender
