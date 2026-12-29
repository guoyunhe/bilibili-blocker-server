import type { HttpContext } from '@adonisjs/core/http'

import Flag from '#models/flag'
import FlagGroup from '#models/flag_group'
import FlagGroupTransformer from '#transformers/flag_group_transformer'
import { adminFlagGroupValidator } from '#validators/admin_flag_group'

export default class AdminFlagGroupsController {
  async index({ serialize }: HttpContext) {
    const groups = await FlagGroup.query().orderBy('order').orderBy('id')

    return serialize(FlagGroupTransformer.transform(groups))
  }

  async show({ params, serialize }: HttpContext) {
    const group = await FlagGroup.findOrFail(params.id)

    return serialize(FlagGroupTransformer.transform(group))
  }

  async store({ request, response, serialize }: HttpContext) {
    const data = await request.validateUsing(adminFlagGroupValidator)

    const existingCode = await FlagGroup.findBy('code', data.code)
    if (existingCode) {
      return response.conflict({ message: '分组代码已存在' })
    }
    const existingName = await FlagGroup.findBy('name', data.name)
    if (existingName) {
      return response.conflict({ message: '分组名称已存在' })
    }

    const group = await FlagGroup.create(data)
    await group.refresh()

    return serialize(FlagGroupTransformer.transform(group))
  }

  async update({ params, request, response, serialize }: HttpContext) {
    const data = await request.validateUsing(adminFlagGroupValidator)
    const group = await FlagGroup.findOrFail(params.id)
    const existingCode = await FlagGroup.query()
      .where('code', data.code)
      .whereNot('id', group.id)
      .first()
    if (existingCode) {
      return response.conflict({ message: '分组代码已存在' })
    }
    const existingName = await FlagGroup.query()
      .where('name', data.name)
      .whereNot('id', group.id)
      .first()
    if (existingName) {
      return response.conflict({ message: '分组名称已存在' })
    }

    group.merge(data)
    await group.save()
    await group.refresh()

    return serialize(FlagGroupTransformer.transform(group))
  }

  async destroy({ params, response }: HttpContext) {
    const group = await FlagGroup.findOrFail(params.id)
    await Flag.query().where('flagGroupId', group.id).update({ flagGroupId: null })
    await group.delete()

    return response.ok({ message: '分组已删除' })
  }
}
