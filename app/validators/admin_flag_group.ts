import vine from '@vinejs/vine'

export const adminFlagGroupValidator = vine.create({
  code: vine
    .string()
    .trim()
    .minLength(1)
    .regex(/^[a-z0-9_-]+$/)
    .maxLength(32),
  name: vine.string().trim().minLength(1).maxLength(64),
  order: vine.number().min(0).withoutDecimals().optional(),
})
