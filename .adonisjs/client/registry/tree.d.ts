/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  drive: {
    fs: {
      serve: typeof routes['drive.fs.serve']
    }
  }
  flags: {
    index: typeof routes['flags.index']
  }
  accounts: {
    show: typeof routes['accounts.show']
  }
  accountFlagVotes: {
    index: typeof routes['account_flag_votes.index']
    show: typeof routes['account_flag_votes.show']
    store: typeof routes['account_flag_votes.store']
  }
  accountRatings: {
    index: typeof routes['account_ratings.index']
    show: typeof routes['account_ratings.show']
    store: typeof routes['account_ratings.store']
    destroy: typeof routes['account_ratings.destroy']
  }
  stats: {
    extensions: typeof routes['stats.extensions']
    contributors: typeof routes['stats.contributors']
    leaderboard: typeof routes['stats.leaderboard']
    markedAccounts: typeof routes['stats.marked_accounts']
    votes: typeof routes['stats.votes']
  }
  users: {
    show: typeof routes['users.show']
  }
  emailVerification: {
    send: typeof routes['email_verification.send']
    verify: typeof routes['email_verification.verify']
  }
  admin: {
    flags: {
      index: typeof routes['admin.flags.index']
      store: typeof routes['admin.flags.store']
      show: typeof routes['admin.flags.show']
      update: typeof routes['admin.flags.update']
      destroy: typeof routes['admin.flags.destroy']
    }
    flagGroups: {
      index: typeof routes['admin.flag_groups.index']
      store: typeof routes['admin.flag_groups.store']
      show: typeof routes['admin.flag_groups.show']
      update: typeof routes['admin.flag_groups.update']
      destroy: typeof routes['admin.flag_groups.destroy']
    }
    users: {
      index: typeof routes['admin.users.index']
      destroy: typeof routes['admin.users.destroy']
    }
    votes: {
      index: typeof routes['admin.votes.index']
    }
    ratings: {
      index: typeof routes['admin.ratings.index']
    }
  }
  auth: {
    register: typeof routes['auth.register']
    login: typeof routes['auth.login']
    logout: typeof routes['auth.logout']
    user: typeof routes['auth.user']
  }
}
