import { BaseSeeder } from '@adonisjs/lucid/seeders'

import Flag from '#models/flag'
import FlagGroup from '#models/flag_group'

const batchSize = 1000
const flagGroupDefinitions = [
  { code: 'ai', name: 'AI 内容', order: 0 },
  { code: 'misleading', name: '误导与欺诈', order: 1 },
  { code: 'marketing', name: '营销与垃圾', order: 2 },
  { code: 'repost-dispute', name: '搬运与争议', order: 3 },
]
const flagDefinitions = [
  { code: 'aislop', name: 'AI 泔水', description: '低质量的 AI 生成视频', groupCode: 'ai' },
  { code: 'aivoice', name: 'AI 配音', description: 'AI 配音内容', groupCode: 'ai' },
  {
    code: 'catfish',
    name: '钓鱼内容',
    description: '网络钓鱼视频',
    groupCode: 'misleading',
  },
  {
    code: 'clickbait',
    name: '标题党',
    description: '使用夸张标题或封面诱导点击',
    groupCode: 'misleading',
  },
  {
    code: 'copycat',
    name: '搬运与切片(未授权)',
    description: '未经授权搬运或切片他人内容',
    groupCode: 'repost-dispute',
  },
  {
    code: 'fakenews',
    name: '假新闻',
    description: '假新闻与阴谋论',
    groupCode: 'misleading',
  },
  {
    code: 'finance',
    name: '投资理财与欺诈风险',
    description: '无资质的投资理财建议、展示投资收益或宣传投资项目',
    groupCode: 'misleading',
  },
  {
    code: 'sales',
    name: '推销带货',
    description: '直播带货、软广恰饭及引流推销商品或课程',
    groupCode: 'marketing',
  },
  { code: 'spam', name: '垃圾内容', description: '垃圾内容', groupCode: 'marketing' },
  {
    code: 'superstition',
    name: '封建迷信与宗教',
    description: '算命占卜、鬼神玄学及无执业医师资格的医疗建议，不含历史科普',
    groupCode: 'repost-dispute',
  },
  { code: 'troll', name: '对立引战', description: '对立引战内容', groupCode: 'repost-dispute' },
]

export default class FlagSeeder extends BaseSeeder {
  async run() {
    await FlagGroup.updateOrCreateMany('code', flagGroupDefinitions)
    const groups = await FlagGroup.query().select('id', 'code')
    const groupIdByCode = new Map(groups.map((group) => [group.code, group.id]))
    const flagRecords = flagDefinitions.map(({ groupCode, ...flag }) => {
      const flagGroupId = groupIdByCode.get(groupCode)
      if (flagGroupId === undefined) throw new Error(`Flag group "${groupCode}" was not created`)
      return { ...flag, flagGroupId }
    })

    for (let index = 0; index < flagRecords.length; index += batchSize) {
      await Flag.updateOrCreateMany('code', flagRecords.slice(index, index + batchSize))
    }
  }
}
