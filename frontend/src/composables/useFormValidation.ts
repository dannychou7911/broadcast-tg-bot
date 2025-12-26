import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import type { ZodSchema } from 'zod'

/**
 * 使用表單驗證的 Composable
 *
 * @param schema Zod 驗證 schema
 * @param initialValues 初始值
 * @returns useForm 的結果
 *
 * @example
 * ```typescript
 * const { handleSubmit, errors, defineField } = useFormValidation(
 *   broadcastMessageSchema,
 *   { message: '', selectedGroupIds: [] }
 * )
 *
 * const [message, messageAttrs] = defineField('message')
 * const [selectedGroupIds] = defineField('selectedGroupIds')
 *
 * const onSubmit = handleSubmit((values) => {
 *   console.log('Valid form:', values)
 * })
 * ```
 */
export function useFormValidation<T extends Record<string, unknown>>(
  schema: ZodSchema<T>,
  initialValues?: Partial<T>
) {
  const validationSchema = toTypedSchema(schema)

  return useForm({
    validationSchema,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialValues: initialValues as any,
  })
}

/**
 * 取得欄位錯誤訊息的輔助函式
 *
 * @param errors 錯誤物件
 * @param fieldName 欄位名稱
 * @returns 錯誤訊息或 undefined
 */
export function getFieldError(
  errors: Record<string, string | undefined>,
  fieldName: string
): string | undefined {
  return errors[fieldName]
}

/**
 * 檢查欄位是否有錯誤
 *
 * @param errors 錯誤物件
 * @param fieldName 欄位名稱
 * @returns 是否有錯誤
 */
export function hasFieldError(
  errors: Record<string, string | undefined>,
  fieldName: string
): boolean {
  return !!errors[fieldName]
}
