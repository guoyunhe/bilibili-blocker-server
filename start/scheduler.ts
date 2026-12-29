import ExportRules from '#jobs/export_rules'
import SyncAccountProfile from '#jobs/sync_account_profile'

await ExportRules.schedule({}).id('export-rules').cron('0 * * * *').run()
await SyncAccountProfile.schedule({}).id('sync-account-profile').every('15m').run()
