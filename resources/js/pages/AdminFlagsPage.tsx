import {
  Alert,
  Badge,
  Button,
  Flex,
  Group,
  Modal,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { PencilSimpleIcon } from '@phosphor-icons/react/PencilSimple'
import { PlusIcon } from '@phosphor-icons/react/Plus'
import { TrashIcon } from '@phosphor-icons/react/Trash'
import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle'
import { useEffect, useState } from 'react'

import { voteForFlag } from '../services/accounts.js'
import {
  createAdminFlag,
  createAdminFlagGroup,
  deleteAdminFlag,
  deleteAdminFlagGroup,
  getAdminFlagGroups,
  getAdminFlags,
  updateAdminFlag,
  updateAdminFlagGroup,
  type AdminFlag,
  type AdminFlagGroup,
  type AdminFlagInput,
} from '../services/admin.js'
import { sendAddRuleUidsMessage } from '../services/extension.js'
import { errorMessage } from '../utils/error_message.js'
import { useIsMobile } from '../utils/use_is_mobile.js'
import AdminLayout from './AdminLayout.js'
import styles from './AdminLayout.module.css'

type AdminFlagValues = {
  code: string
  name: string
  description: string
  groupId: string | null
  recommended: boolean
}

const emptyValues: AdminFlagValues = {
  code: '',
  name: '',
  description: '',
  groupId: null,
  recommended: true,
}

export default function AdminFlagsPage() {
  const isMobile = useIsMobile()
  const [flags, setFlags] = useState<AdminFlag[]>([])
  const [groups, setGroups] = useState<AdminFlagGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingFlagId, setDeletingFlagId] = useState<number | null>(null)
  const [editingFlag, setEditingFlag] = useState<AdminFlag | null>(null)
  const [modalOpened, setModalOpened] = useState(false)
  const [groupModalOpened, setGroupModalOpened] = useState(false)
  const [editingGroup, setEditingGroup] = useState<AdminFlagGroup | null>(null)
  const [savingGroup, setSavingGroup] = useState(false)
  const [deletingGroupId, setDeletingGroupId] = useState<number | null>(null)
  const [groupError, setGroupError] = useState('')
  const [importModalOpened, setImportModalOpened] = useState(false)
  const [importFlagCode, setImportFlagCode] = useState<string | null>(null)
  const [importUids, setImportUids] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const [importResult, setImportResult] = useState<{
    succeeded: string[]
    failed: Array<{ uid: string; message: string }>
    syncMessage: string
  } | null>(null)
  const [error, setError] = useState('')
  const form = useForm<AdminFlagValues>({
    initialValues: emptyValues,
    validate: {
      code: (value) =>
        /^[a-z0-9_-]{1,32}$/.test(value.trim())
          ? null
          : '代码只能包含小写英文字母、数字、连字符和下划线，长度为 1–32 个字符',
      name: (value) =>
        value.trim() && value.trim().length <= 128 ? null : '请输入名称（最多 128 字）',
      description: (value) => (value.trim() ? null : '请输入描述'),
    },
  })
  const groupForm = useForm({
    initialValues: { code: '', name: '', order: 0 },
    validate: {
      code: (value) =>
        /^[a-z0-9_-]{1,32}$/.test(value.trim())
          ? null
          : '代码只能包含小写英文字母、数字、连字符和下划线，长度为 1–32 个字符',
      name: (value) => (value.trim() ? null : '请输入分组名称'),
      order: (value) =>
        Number.isInteger(Number(value)) && Number(value) >= 0 ? null : '请输入非负整数',
    },
  })

  async function loadFlags() {
    setError('')
    setGroupError('')
    setLoading(true)
    try {
      const [flagResult, groupResult] = await Promise.all([getAdminFlags(), getAdminFlagGroups()])
      setFlags(flagResult)
      setGroups(groupResult)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadFlags()
  }, [])

  function openCreateModal() {
    setEditingFlag(null)
    form.setValues(emptyValues)
    form.clearErrors()
    setError('')
    setModalOpened(true)
  }

  function openEditModal(flag: AdminFlag) {
    setEditingFlag(flag)
    form.setValues({
      code: flag.code,
      name: flag.name,
      description: flag.description,
      groupId: flag.group ? String(flag.group.id) : null,
      recommended: flag.recommended,
    })
    form.clearErrors()
    setError('')
    setModalOpened(true)
  }

  function openCreateGroupModal() {
    setEditingGroup(null)
    groupForm.setValues({ code: '', name: '', order: 0 })
    groupForm.clearErrors()
    setGroupError('')
    setGroupModalOpened(true)
  }

  function openEditGroupModal(group: AdminFlagGroup) {
    setEditingGroup(group)
    groupForm.setValues({ code: group.code, name: group.name, order: group.order })
    groupForm.clearErrors()
    setGroupError('')
    setGroupModalOpened(true)
  }

  const handleSubmit = form.onSubmit(async (values) => {
    setError('')
    setSaving(true)
    const data: AdminFlagInput = {
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim(),
      groupId: values.groupId ? Number(values.groupId) : null,
      recommended: values.recommended,
    }

    try {
      if (editingFlag) {
        await updateAdminFlag(editingFlag.id, data)
      } else {
        await createAdminFlag(data)
      }
      setModalOpened(false)
      await loadFlags()
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setSaving(false)
    }
  })

  const handleGroupSubmit = groupForm.onSubmit(async (values) => {
    setGroupError('')
    setSavingGroup(true)
    try {
      const data = {
        code: values.code.trim(),
        name: values.name.trim(),
        order: Number(values.order),
      }
      if (editingGroup) {
        await updateAdminFlagGroup(editingGroup.id, data)
      } else {
        await createAdminFlagGroup(data)
      }
      setGroupModalOpened(false)
      await loadFlags()
    } catch (reason) {
      setGroupError(errorMessage(reason))
    } finally {
      setSavingGroup(false)
    }
  })

  async function handleGroupDelete(group: AdminFlagGroup) {
    if (
      !window.confirm(`确定删除分组「${group.name}」吗？该分组下的标记将变为未分组，且无法撤销。`)
    ) {
      return
    }

    setGroupError('')
    setDeletingGroupId(group.id)
    try {
      await deleteAdminFlagGroup(group.id)
      await loadFlags()
    } catch (reason) {
      setGroupError(errorMessage(reason))
    } finally {
      setDeletingGroupId(null)
    }
  }

  async function handleDelete(flag: AdminFlag) {
    if (
      !window.confirm(
        `确定删除「${flag.name}」吗？此操作会同时删除该标记在所有账号上的关联和相关投票，且无法撤销。`
      )
    ) {
      return
    }

    setError('')
    setDeletingFlagId(flag.id)
    try {
      await deleteAdminFlag(flag.id)
      setFlags((currentFlags) => currentFlags.filter((currentFlag) => currentFlag.id !== flag.id))
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setDeletingFlagId(null)
    }
  }

  function openImportModal() {
    setImportFlagCode(null)
    setImportUids('')
    setImportError('')
    setImportResult(null)
    setImportModalOpened(true)
  }

  async function handleImportVotes() {
    setImportError('')
    setImportResult(null)

    if (!importFlagCode) {
      setImportError('请选择标记')
      return
    }

    const pastedUids = importUids.split(/[\s,，;；]+/).filter(Boolean)
    if (pastedUids.length === 0) {
      setImportError('请粘贴至少一个 UID')
      return
    }

    const invalidUids = pastedUids.filter((uid) => !/^\d+$/.test(uid))
    if (invalidUids.length > 0) {
      setImportError(`以下内容不是纯数字 UID：${[...new Set(invalidUids)].join('、')}`)
      return
    }

    const uniqueUids = [...new Set(pastedUids)]
    const succeeded: string[] = []
    const failed: Array<{ uid: string; message: string }> = []
    setImporting(true)

    try {
      for (const uid of uniqueUids) {
        try {
          await voteForFlag(uid, importFlagCode, 'up')
          succeeded.push(uid)
        } catch (reason) {
          failed.push({ uid, message: errorMessage(reason) })
        }
      }

      let syncMessage = ''
      if (succeeded.length > 0) {
        try {
          sendAddRuleUidsMessage(importFlagCode, succeeded)
          syncMessage = '已向浏览器扩展发送 UID；若扩展已安装，本地规则缓存会立即更新并生效。'
        } catch (reason) {
          syncMessage = `UID 已导入，但发送扩展同步消息失败：${errorMessage(reason)}。`
        }
      }

      setImportResult({ succeeded, failed, syncMessage })
      setImportUids(failed.map(({ uid }) => uid).join('\n'))
    } finally {
      setImporting(false)
    }
  }

  return (
    <AdminLayout>
      <Stack gap="xl">
        <Paper className={styles.section} p={{ base: 'md', sm: 'lg' }} radius="lg" withBorder>
          <Stack gap="md">
            <Flex
              align={isMobile ? 'stretch' : 'flex-end'}
              direction={isMobile ? 'column' : 'row'}
              gap="md"
              justify="space-between"
            >
              <div>
                <Title order={2} size="h3">
                  分组管理
                </Title>
                <Text c="dimmed" mt={4} size="sm">
                  管理投票页面的 flag 分组。删除分组后，其下标记将变为未分组。共 {groups.length}{' '}
                  个。
                </Text>
              </div>
              <Button
                fullWidth={isMobile}
                leftSection={<PlusIcon size={18} />}
                onClick={openCreateGroupModal}
              >
                新增分组
              </Button>
            </Flex>

            {groupError && !groupModalOpened && (
              <Alert color="red" icon={<WarningCircleIcon size={20} />} title="操作失败">
                {groupError}
              </Alert>
            )}

            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="sm">
              {groups.map((group) => (
                <Paper key={group.id} p="md" radius="md" withBorder>
                  <Stack gap="xs" h="100%">
                    <div className={styles.cardHeading}>
                      <Text fw={600} size="sm">
                        {group.name}
                      </Text>
                      <Text c="dimmed" size="xs">
                        {group.code} · 排序 {group.order} · ID {group.id}
                      </Text>
                    </div>
                    <Group className={styles.cardActions} gap="xs" grow>
                      <Button
                        leftSection={<PencilSimpleIcon size={16} />}
                        size="xs"
                        variant="light"
                        onClick={() => openEditGroupModal(group)}
                      >
                        编辑
                      </Button>
                      <Button
                        color="red"
                        disabled={deletingGroupId !== null}
                        loading={deletingGroupId === group.id}
                        leftSection={<TrashIcon size={16} />}
                        size="xs"
                        variant="light"
                        onClick={() => void handleGroupDelete(group)}
                      >
                        删除
                      </Button>
                    </Group>
                  </Stack>
                </Paper>
              ))}
            </SimpleGrid>
            {!loading && groups.length === 0 && (
              <Text c="dimmed" py="md" ta="center">
                暂无分组
              </Text>
            )}
            {loading && (
              <Text c="dimmed" py="md" ta="center">
                正在加载分组…
              </Text>
            )}
          </Stack>
        </Paper>

        <Paper className={styles.section} p={{ base: 'md', sm: 'lg' }} radius="lg" withBorder>
          <Stack gap="md">
            <Flex
              align={isMobile ? 'stretch' : 'flex-end'}
              direction={isMobile ? 'column' : 'row'}
              gap="md"
              justify="space-between"
            >
              <div>
                <Title order={2} size="h3">
                  标记管理
                </Title>
                <Text c="dimmed" mt={4} size="sm">
                  管理标记代码、名称、描述和分组。删除标记会同时删除其账号关联与投票记录。共{' '}
                  {flags.length} 个。
                </Text>
              </div>
              <Group gap="xs" grow={isMobile} w={isMobile ? '100%' : undefined}>
                <Button variant="default" onClick={openImportModal}>
                  批量导入 UID
                </Button>
                <Button leftSection={<PlusIcon size={18} />} onClick={openCreateModal}>
                  新增标记
                </Button>
              </Group>
            </Flex>

            {error && !modalOpened && (
              <Alert color="red" icon={<WarningCircleIcon size={20} />} title="操作失败">
                {error}
              </Alert>
            )}

            {isMobile ? (
              <Stack gap="sm">
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                  {flags.map((flag) => (
                    <Paper key={flag.id} p="md" radius="md" withBorder>
                      <Stack gap="xs" h="100%">
                        <Group align="flex-start" gap="sm" justify="space-between" wrap="nowrap">
                          <div className={styles.cardHeading}>
                            <Text fw={600} size="sm">
                              {flag.name}
                            </Text>
                            <Text c="dimmed" size="xs">
                              {flag.code}
                            </Text>
                            <Text c="dimmed" size="xs">
                              {flag.group?.name ?? '未分组'}
                            </Text>
                          </div>
                          <Badge color={flag.recommended ? 'bilibili' : 'gray'} variant="light">
                            {flag.recommended ? '推荐屏蔽' : '不推荐'}
                          </Badge>
                        </Group>
                        <Text c="dimmed" size="sm">
                          {flag.description}
                        </Text>
                        <Group className={styles.cardActions} gap="xs" grow>
                          <Button
                            leftSection={<PencilSimpleIcon size={16} />}
                            size="xs"
                            variant="light"
                            onClick={() => openEditModal(flag)}
                          >
                            编辑
                          </Button>
                          <Button
                            color="red"
                            disabled={deletingFlagId !== null}
                            loading={deletingFlagId === flag.id}
                            leftSection={<TrashIcon size={16} />}
                            size="xs"
                            variant="light"
                            onClick={() => void handleDelete(flag)}
                          >
                            删除
                          </Button>
                        </Group>
                      </Stack>
                    </Paper>
                  ))}
                </SimpleGrid>
                {!loading && flags.length === 0 && (
                  <Text c="dimmed" py="md" ta="center">
                    暂无标记
                  </Text>
                )}
                {loading && (
                  <Text c="dimmed" py="md" ta="center">
                    正在加载标记…
                  </Text>
                )}
              </Stack>
            ) : (
              <div className={styles.tableScroll}>
                <Table highlightOnHover miw={860} striped>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>代码</Table.Th>
                      <Table.Th>名称</Table.Th>
                      <Table.Th>描述</Table.Th>
                      <Table.Th>分组</Table.Th>
                      <Table.Th>推荐屏蔽</Table.Th>
                      <Table.Th />
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {flags.map((flag) => (
                      <Table.Tr key={flag.id}>
                        <Table.Td>{flag.code}</Table.Td>
                        <Table.Td>{flag.name}</Table.Td>
                        <Table.Td>{flag.description}</Table.Td>
                        <Table.Td>{flag.group?.name ?? '未分组'}</Table.Td>
                        <Table.Td>{flag.recommended ? '是' : '否'}</Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Button
                              leftSection={<PencilSimpleIcon size={16} />}
                              size="xs"
                              variant="light"
                              onClick={() => openEditModal(flag)}
                            >
                              编辑
                            </Button>
                            <Button
                              color="red"
                              disabled={deletingFlagId !== null}
                              loading={deletingFlagId === flag.id}
                              leftSection={<TrashIcon size={16} />}
                              size="xs"
                              variant="light"
                              onClick={() => void handleDelete(flag)}
                            >
                              删除
                            </Button>
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                    {!loading && flags.length === 0 && (
                      <Table.Tr>
                        <Table.Td colSpan={6}>
                          <Text c="dimmed" py="md" ta="center">
                            暂无标记
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    )}
                    {loading && (
                      <Table.Tr>
                        <Table.Td colSpan={6}>
                          <Text c="dimmed" py="md" ta="center">
                            正在加载标记…
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    )}
                  </Table.Tbody>
                </Table>
              </div>
            )}
          </Stack>
        </Paper>
      </Stack>

      <Modal
        fullScreen={isMobile}
        opened={modalOpened}
        title={editingFlag ? '编辑标记' : '新增标记'}
        onClose={() => setModalOpened(false)}
      >
        <form onSubmit={handleSubmit}>
          <Stack>
            {error && (
              <Alert color="red" icon={<WarningCircleIcon size={20} />} title="操作失败">
                {error}
              </Alert>
            )}
            <TextInput
              description="用于 API 和投票关联，只允许小写英文字母、数字、连字符和下划线。"
              label="代码"
              maxLength={32}
              {...form.getInputProps('code')}
            />
            <TextInput label="名称" maxLength={128} {...form.getInputProps('name')} />
            <Textarea autosize label="描述" minRows={3} {...form.getInputProps('description')} />
            <Select
              clearable
              data={groups.map((group) => ({ value: String(group.id), label: group.name }))}
              description="用于在投票页面归类展示，留空表示未分组。"
              label="分组"
              placeholder="选择分组"
              searchable
              {...form.getInputProps('groupId')}
            />
            <Switch
              label="浏览器插件中推荐屏蔽此规则"
              {...form.getInputProps('recommended', { type: 'checkbox' })}
            />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setModalOpened(false)}>
                取消
              </Button>
              <Button loading={saving} type="submit">
                保存
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <Modal
        fullScreen={isMobile}
        opened={groupModalOpened}
        title={editingGroup ? '编辑分组' : '新增分组'}
        onClose={() => setGroupModalOpened(false)}
      >
        <form onSubmit={handleGroupSubmit}>
          <Stack>
            {groupError && (
              <Alert color="red" icon={<WarningCircleIcon size={20} />} title="操作失败">
                {groupError}
              </Alert>
            )}
            <TextInput
              description="用于 API，只允许小写英文字母、数字、连字符和下划线。"
              label="分组代码"
              maxLength={32}
              {...groupForm.getInputProps('code')}
            />
            <TextInput label="分组名称" maxLength={64} {...groupForm.getInputProps('name')} />
            <NumberInput
              description="数字越小越靠前。"
              label="排序"
              min={0}
              step={1}
              {...groupForm.getInputProps('order')}
            />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setGroupModalOpened(false)}>
                取消
              </Button>
              <Button loading={savingGroup} type="submit">
                保存
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <Modal
        fullScreen={isMobile}
        opened={importModalOpened}
        size="lg"
        title="批量导入 UID"
        onClose={() => setImportModalOpened(false)}
      >
        <Stack>
          <Text c="dimmed" size="sm">
            为每个 UID 提交赞成票。支持换行、空格或逗号分隔；重复 UID
            会自动去重。导入成功后会向扩展发送 UID 并立即更新本地规则缓存。
          </Text>
          {importError && (
            <Alert color="red" icon={<WarningCircleIcon size={20} />} title="无法导入">
              {importError}
            </Alert>
          )}
          {importResult && (
            <Alert
              color={
                importResult.failed.length > 0 || importResult.syncMessage ? 'yellow' : 'green'
              }
              title={`导入完成：成功 ${importResult.succeeded.length} 个，失败 ${importResult.failed.length} 个`}
            >
              {importResult.syncMessage && (
                <Text size="sm" mb="xs">
                  {importResult.syncMessage}
                </Text>
              )}
              {importResult.failed.length > 0 && (
                <Stack gap="xs" mt="xs">
                  {importResult.failed.map(({ uid, message }) => (
                    <Text key={uid} size="sm">
                      UID {uid}：{message}
                    </Text>
                  ))}
                  <Text size="sm">输入框中已保留失败的 UID，可修正后重试。</Text>
                </Stack>
              )}
            </Alert>
          )}
          <Select
            data={flags.map((flag) => ({
              value: flag.code,
              label: `${flag.group ? `[${flag.group.name}] ` : ''}${flag.name} (${flag.code})`,
            }))}
            label="标记"
            placeholder="选择要投票的标记"
            searchable
            value={importFlagCode}
            onChange={(value) => {
              setImportFlagCode(value)
              setImportResult(null)
            }}
          />
          <Textarea
            autosize
            label="UID 列表"
            minRows={6}
            placeholder={'例如：\n123456\n234567'}
            value={importUids}
            onChange={(event) => {
              setImportUids(event.currentTarget.value)
              setImportResult(null)
            }}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setImportModalOpened(false)}>
              关闭
            </Button>
            <Button
              disabled={flags.length === 0}
              loading={importing}
              onClick={() => void handleImportVotes()}
            >
              导入并投票
            </Button>
          </Group>
        </Stack>
      </Modal>
    </AdminLayout>
  )
}
