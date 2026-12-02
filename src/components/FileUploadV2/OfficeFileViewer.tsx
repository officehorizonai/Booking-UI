import { initializeIcons } from "@uifabric/icons"

initializeIcons()
const OfficeFileViewer = ({ src }: any) => {
  const fileUrl = src

  return (
    <iframe
      src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
        fileUrl
      )}`}
      title="Office File Viewer"
      style={{ width: "100%", height: "60vh" }}
    ></iframe>
  )
}

export default OfficeFileViewer
