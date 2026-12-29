import type Flag from '#models/flag'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class FlagTransformer extends BaseTransformer<Flag> {
  toObject() {
    const group = this.resource.group
    return {
      ...this.pick(this.resource, ['id', 'code', 'name', 'description', 'recommended']),
      group: group
        ? { id: group.id, code: group.code, name: group.name, order: group.order }
        : null,
      uidCount: Number(this.resource.$extras.uidCount),
    }
  }
}
