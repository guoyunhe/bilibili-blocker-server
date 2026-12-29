import { BaseSchema } from '@adonisjs/lucid/schema'

const defaultGroupByCode: Record<string, string> = {
  aislop: 'ai',
  aivoice: 'ai',
  catfish: 'misleading',
  clickbait: 'misleading',
  copycat: 'repost-dispute',
  fakenews: 'misleading',
  finance: 'misleading',
  sales: 'marketing',
  spam: 'marketing',
  superstition: 'repost-dispute',
  troll: 'repost-dispute',
}

const groupDefinitions = [
  { code: 'ai', name: 'AI 内容', order: 0 },
  { code: 'misleading', name: '误导与欺诈', order: 1 },
  { code: 'marketing', name: '营销与垃圾', order: 2 },
  { code: 'repost-dispute', name: '搬运与争议', order: 3 },
]

export default class extends BaseSchema {
  protected tableName = 'flags'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('flag_group_id')
        .unsigned()
        .nullable()
        .references('flag_groups.id')
        .onDelete('SET NULL')
    })

    this.defer(async (db) => {
      const now = new Date()
      for (const { code, name, order } of groupDefinitions) {
        const existingGroup = await db.from('flag_groups').where('code', code).first()
        if (!existingGroup) {
          await db
            .table('flag_groups')
            .insert({ code, name, order, created_at: now, updated_at: now })
        }
      }

      const groups = await db.from('flag_groups').select('id', 'code')
      const groupIdByCode = new Map(groups.map((group) => [String(group.code), Number(group.id)]))
      for (const [flagCode, groupCode] of Object.entries(defaultGroupByCode)) {
        const groupId = groupIdByCode.get(groupCode)
        if (groupId === undefined) continue
        await db
          .from(this.tableName)
          .where('code', flagCode)
          .whereNull('flag_group_id')
          .update({ flag_group_id: groupId })
      }
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('flag_group_id')
    })
  }
}
