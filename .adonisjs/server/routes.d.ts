import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'drive.fs.serve': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'flags.index': { paramsTuple?: []; params?: {} }
    'accounts.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_flag_votes.index': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_ratings.index': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'stats.extensions': { paramsTuple?: []; params?: {} }
    'stats.contributors': { paramsTuple?: []; params?: {} }
    'stats.leaderboard': { paramsTuple?: []; params?: {} }
    'stats.marked_accounts': { paramsTuple?: []; params?: {} }
    'stats.votes': { paramsTuple?: []; params?: {} }
    'users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'email_verification.send': { paramsTuple?: []; params?: {} }
    'email_verification.verify': { paramsTuple?: []; params?: {} }
    'account_flag_votes.show': { paramsTuple: [ParamValue,ParamValue]; params: {'uid': ParamValue,'code': ParamValue} }
    'account_flag_votes.store': { paramsTuple: [ParamValue,ParamValue]; params: {'uid': ParamValue,'code': ParamValue} }
    'account_ratings.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_ratings.store': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_ratings.destroy': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'admin.flags.index': { paramsTuple?: []; params?: {} }
    'admin.flags.store': { paramsTuple?: []; params?: {} }
    'admin.flags.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flags.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flags.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.index': { paramsTuple?: []; params?: {} }
    'admin.flag_groups.store': { paramsTuple?: []; params?: {} }
    'admin.flag_groups.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.votes.index': { paramsTuple?: []; params?: {} }
    'admin.ratings.index': { paramsTuple?: []; params?: {} }
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'auth.user': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'drive.fs.serve': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'flags.index': { paramsTuple?: []; params?: {} }
    'accounts.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_flag_votes.index': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_ratings.index': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'stats.extensions': { paramsTuple?: []; params?: {} }
    'stats.contributors': { paramsTuple?: []; params?: {} }
    'stats.leaderboard': { paramsTuple?: []; params?: {} }
    'stats.marked_accounts': { paramsTuple?: []; params?: {} }
    'stats.votes': { paramsTuple?: []; params?: {} }
    'users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account_flag_votes.show': { paramsTuple: [ParamValue,ParamValue]; params: {'uid': ParamValue,'code': ParamValue} }
    'account_ratings.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'admin.flags.index': { paramsTuple?: []; params?: {} }
    'admin.flags.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.index': { paramsTuple?: []; params?: {} }
    'admin.flag_groups.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.votes.index': { paramsTuple?: []; params?: {} }
    'admin.ratings.index': { paramsTuple?: []; params?: {} }
    'auth.user': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'drive.fs.serve': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'flags.index': { paramsTuple?: []; params?: {} }
    'accounts.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_flag_votes.index': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'account_ratings.index': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'stats.extensions': { paramsTuple?: []; params?: {} }
    'stats.contributors': { paramsTuple?: []; params?: {} }
    'stats.leaderboard': { paramsTuple?: []; params?: {} }
    'stats.marked_accounts': { paramsTuple?: []; params?: {} }
    'stats.votes': { paramsTuple?: []; params?: {} }
    'users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account_flag_votes.show': { paramsTuple: [ParamValue,ParamValue]; params: {'uid': ParamValue,'code': ParamValue} }
    'account_ratings.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'admin.flags.index': { paramsTuple?: []; params?: {} }
    'admin.flags.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.index': { paramsTuple?: []; params?: {} }
    'admin.flag_groups.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.votes.index': { paramsTuple?: []; params?: {} }
    'admin.ratings.index': { paramsTuple?: []; params?: {} }
    'auth.user': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'email_verification.send': { paramsTuple?: []; params?: {} }
    'email_verification.verify': { paramsTuple?: []; params?: {} }
    'account_flag_votes.store': { paramsTuple: [ParamValue,ParamValue]; params: {'uid': ParamValue,'code': ParamValue} }
    'account_ratings.store': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'admin.flags.store': { paramsTuple?: []; params?: {} }
    'admin.flag_groups.store': { paramsTuple?: []; params?: {} }
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'account_ratings.destroy': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'admin.flags.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'admin.flags.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'admin.flags.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.flag_groups.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}