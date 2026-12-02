import Icon from "@ant-design/icons"
import React, { CSSProperties } from "react"
// import MessageSvg from "../assets/icons/excel.svg"

export const ExcelIcon = (props) => <img src="/assets/icons/excel.svg" />
export const PdfIcon = (props) => <img src="/assets/icons/pdf.svg" />
export const WordIcon = (props) => <img src="/assets/icons/word.svg" />
export const PowerPointIcon = (props) => (
  <img src="assets/icons/power-point.svg" />
)
export const ImageIcon = (props) => (
  <img src="/assets/icons/image-file.svg" className={props?.imageClass} />
)
export const OtherFileIcon = (props) => (
  <img src="/assets/icons/other-file.svg" />
)
export const SiteVisitIcon = (props) => (
  <img src="../assets/icons/siteVisit.svg" />
)
export const DolarIcon = (props) => <img src="../assets/icons/dolar.svg" />
export const FolderIcon = (props) => <img src="../assets/icons/folder.svg" />

type IconCustomProps = {
  iconPath: any
  className?: string | undefined
  style?: CSSProperties | undefined
  title?: any
}

export function IconCustom({ iconPath, title, ...res }: IconCustomProps) {
  return <Icon component={iconPath} {...res} title={title} />
}
