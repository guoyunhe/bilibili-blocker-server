import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'accounts_flags'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('up_score').notNullable().defaultTo(0)
      table.integer('down_score').notNullable().defaultTo(0)
      table.integer('score').notNullable().defaultTo(0)
    })

    this.defer(async (db) => {
      await db.rawQuery(`
        UPDATE accounts_flags
        LEFT JOIN (
          SELECT
            votes.account_flag_id,
            SUM(CASE WHEN votes.vote > 0 THEN CASE WHEN users.role = 'admin' THEN 3 ELSE 1 END ELSE 0 END) AS up_score,
            SUM(CASE WHEN votes.vote < 0 THEN CASE WHEN users.role = 'admin' THEN 3 ELSE 1 END ELSE 0 END) AS down_score,
            SUM(SIGN(votes.vote) * CASE WHEN users.role = 'admin' THEN 3 ELSE 1 END) AS score
          FROM account_flag_votes AS votes
          INNER JOIN users ON users.id = votes.user_id
          GROUP BY votes.account_flag_id
        ) AS vote_scores ON vote_scores.account_flag_id = accounts_flags.id
        SET
          accounts_flags.up_score = COALESCE(vote_scores.up_score, 0),
          accounts_flags.down_score = COALESCE(vote_scores.down_score, 0),
          accounts_flags.score = COALESCE(vote_scores.score, 0),
          accounts_flags.status = CASE
            WHEN COALESCE(vote_scores.score, 0) >= 3 THEN 'approved'
            WHEN COALESCE(vote_scores.score, 0) <= -3 THEN 'rejected'
            ELSE NULL
          END
      `)
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('up_score')
      table.dropColumn('down_score')
      table.dropColumn('score')
    })
  }
}
