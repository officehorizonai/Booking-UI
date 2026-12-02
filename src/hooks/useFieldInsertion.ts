import { useCallback } from "react"

interface UseFieldInsertionProps {
  formRef: any
  methodId?: number
}

interface InsertFieldOptions {
  languageName: string
  fieldName: string
  fieldPrefix?: string
  fieldSuffix?: string
  addSpace?: boolean
}

export const useFieldInsertion = ({
  formRef,
  methodId,
}: UseFieldInsertionProps) => {
  const insertField = useCallback(
    (options: InsertFieldOptions) => {
      const {
        languageName,
        fieldName,
        fieldPrefix = "{",
        fieldSuffix = "}",
        addSpace = true,
      } = options

      const fieldTag = `${fieldPrefix}${fieldName}${fieldSuffix}`
      const fieldPath = [
        "notificationTemplates",
        languageName,
        "templateContent",
      ]

      try {
        const currentValues = formRef.getFieldsValue()
        const currentContent =
          currentValues?.notificationTemplates?.[languageName]
            ?.templateContent || ""

        // Determine how to insert the field
        let newContent: string

        if (!currentContent) {
          newContent = fieldTag
        } else {
          // For email templates (rich text), add space before tag
          // For SMS (plain text), also add space
          newContent =
            addSpace && currentContent.trim()
              ? `${currentContent} ${fieldTag}`
              : `${currentContent}${fieldTag}`
        }

        // Update the form field value
        formRef.setFieldValue(fieldPath, newContent)

        // Optional: Trigger validation
        formRef.validateFields([fieldPath]).catch(() => {
          // Ignore validation errors when inserting field
        })

        return { success: true, newContent }
      } catch (error) {
        console.error("Error inserting field:", error)
        return { success: false, error }
      }
    },
    [formRef]
  )

  const insertFieldAtCursor = useCallback(
    (
      options: InsertFieldOptions & {
        targetElement?: HTMLTextAreaElement | HTMLElement
      }
    ) => {
      const { targetElement, ...insertOptions } = options

      // If we have a target element (like textarea), try to insert at cursor position
      if (targetElement && "selectionStart" in targetElement) {
        const textarea = targetElement as HTMLTextAreaElement
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const currentValue = textarea.value || ""

        const fieldTag = `${insertOptions.fieldPrefix || "{"}${
          insertOptions.fieldName
        }${insertOptions.fieldSuffix || "}"}`
        const beforeCursor = currentValue.substring(0, start)
        const afterCursor = currentValue.substring(end)

        // Add space if needed
        const needSpaceBefore = beforeCursor && !beforeCursor.endsWith(" ")
        const needSpaceAfter = afterCursor && !afterCursor.startsWith(" ")

        const newValue =
          beforeCursor +
          (needSpaceBefore ? " " : "") +
          fieldTag +
          (needSpaceAfter ? " " : "") +
          afterCursor

        // Update form value
        const fieldPath = [
          "notificationTemplates",
          insertOptions.languageName,
          "templateContent",
        ]
        formRef.setFieldValue(fieldPath, newValue)

        // Set cursor position after the inserted field
        setTimeout(() => {
          const newCursorPos =
            start +
            (needSpaceBefore ? 1 : 0) +
            fieldTag.length +
            (needSpaceAfter ? 1 : 0)
          textarea.setSelectionRange(newCursorPos, newCursorPos)
          textarea.focus()
        }, 0)

        return { success: true, newContent: newValue }
      } else {
        // Fallback to simple append
        return insertField(insertOptions)
      }
    },
    [formRef, insertField]
  )

  return {
    insertField,
    insertFieldAtCursor,
  }
}

export default useFieldInsertion
