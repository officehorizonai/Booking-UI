import React, { forwardRef, useImperativeHandle } from "react"
import { isGranted } from "@lib/abpUtility"
import { appPermissionsBudget } from "@lib/appPermission.budget"
import UploadMultipleDocument from "@components/UploadMultipleDocument"

// Exposed ref type kept for compatibility with ModalCreateEditPromotion
export type AttachmentUploadRef = {
  uploadPendingFiles: (parentId: string) => Promise<void>
  hasPendingFiles: () => boolean
}

const BUDGET_PROMOTION_MODULE = "BudgetPromotion"

type Props = {
  promotionId?: string
  isDetail?: boolean
}

const PromotionAttachmentTab = forwardRef<AttachmentUploadRef, Props>(
  ({ promotionId, isDetail }, ref) => {
    const canUpload = isGranted(appPermissionsBudget.budgetPromotion.uploadAttachment)
    const canDelete = isGranted(appPermissionsBudget.budgetPromotion.deleteAttachment)

    // UploadMultipleDocument handles its own upload/fetch — no pending-file logic needed here
    useImperativeHandle(ref, () => ({
      uploadPendingFiles: async (_parentId: string) => { },
      hasPendingFiles: () => false,
    }))

    return (
      <UploadMultipleDocument
        moduleName={BUDGET_PROMOTION_MODULE}
        parentId={promotionId}
        disabled={isDetail}
        notUpload={!canUpload || isDetail}
        notDelete={!canDelete || isDetail}
      />
    )
  }
)

export default PromotionAttachmentTab
