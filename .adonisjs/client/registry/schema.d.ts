/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractResponse } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'drive.fs.serve': {
    methods: ["GET","HEAD"]
    pattern: '/uploads/*'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { '*': ParamValue[] }
      query: {}
      response: unknown
      errorResponse: unknown
    }
  }
  'flags.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/flags'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/flags_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/flags_controller').default['index']>>>
    }
  }
  'accounts.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/accounts/:uid'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/accounts_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/accounts_controller').default['show']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account_flag_votes.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/accounts/:uid/votes'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_flag_votes_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_flag_votes_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account_ratings.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/accounts/:uid/ratings'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'stats.extensions': {
    methods: ["GET","HEAD"]
    pattern: '/api/stats/extensions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['extensions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['extensions']>>>
    }
  }
  'stats.contributors': {
    methods: ["GET","HEAD"]
    pattern: '/api/stats/contributors'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['contributors']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['contributors']>>>
    }
  }
  'stats.leaderboard': {
    methods: ["GET","HEAD"]
    pattern: '/api/stats/leaderboard'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['leaderboard']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['leaderboard']>>>
    }
  }
  'stats.marked_accounts': {
    methods: ["GET","HEAD"]
    pattern: '/api/stats/marked-accounts'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['markedAccounts']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['markedAccounts']>>>
    }
  }
  'stats.votes': {
    methods: ["GET","HEAD"]
    pattern: '/api/stats/votes'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['votes']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/stats_controller').default['votes']>>>
    }
  }
  'users.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/user').userIdParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['show']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'email_verification.send': {
    methods: ["POST"]
    pattern: '/api/email/verify/send'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/email_verification_controller').default['send']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/email_verification_controller').default['send']>>>
    }
  }
  'email_verification.verify': {
    methods: ["POST"]
    pattern: '/api/email/verify'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/email_verification_controller').default['verify']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/email_verification_controller').default['verify']>>>
    }
  }
  'account_flag_votes.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/accounts/:uid/flags/:code/votes'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { uid: ParamValue; code: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_flag_votes_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_flag_votes_controller').default['show']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account_flag_votes.store': {
    methods: ["POST"]
    pattern: '/api/accounts/:uid/flags/:code/votes'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>|InferInput<(typeof import('#validators/account_flag_vote').accountFlagVoteValidator)>>
      paramsTuple: [ParamValue, ParamValue]
      params: { uid: ParamValue; code: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>|InferInput<(typeof import('#validators/account_flag_vote').accountFlagVoteValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_flag_votes_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_flag_votes_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account_ratings.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/accounts/:uid/rating'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['show']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account_ratings.store': {
    methods: ["POST"]
    pattern: '/api/accounts/:uid/rating'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>|InferInput<(typeof import('#validators/account_rating').accountRatingValidator)>>
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>|InferInput<(typeof import('#validators/account_rating').accountRatingValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account_ratings.destroy': {
    methods: ["DELETE"]
    pattern: '/api/accounts/:uid/rating'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      paramsTuple: [ParamValue]
      params: { uid: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/account').accountUidParamsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_ratings_controller').default['destroy']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.flags.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/flags'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['index']>>>
    }
  }
  'admin.flags.store': {
    methods: ["POST"]
    pattern: '/api/admin/flags'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_flag').adminFlagValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_flag').adminFlagValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.flags.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/flags/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['show']>>>
    }
  }
  'admin.flags.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/admin/flags/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_flag').adminFlagValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_flag').adminFlagValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.flags.destroy': {
    methods: ["DELETE"]
    pattern: '/api/admin/flags/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flags_controller').default['destroy']>>>
    }
  }
  'admin.flag_groups.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/flag-groups'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['index']>>>
    }
  }
  'admin.flag_groups.store': {
    methods: ["POST"]
    pattern: '/api/admin/flag-groups'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_flag_group').adminFlagGroupValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_flag_group').adminFlagGroupValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.flag_groups.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/flag-groups/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['show']>>>
    }
  }
  'admin.flag_groups.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/admin/flag-groups/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_flag_group').adminFlagGroupValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_flag_group').adminFlagGroupValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.flag_groups.destroy': {
    methods: ["DELETE"]
    pattern: '/api/admin/flag-groups/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_flag_groups_controller').default['destroy']>>>
    }
  }
  'admin.users.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/users'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_users_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_users_controller').default['index']>>>
    }
  }
  'admin.users.destroy': {
    methods: ["DELETE"]
    pattern: '/api/admin/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_users_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_users_controller').default['destroy']>>>
    }
  }
  'admin.votes.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/votes'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_votes_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_votes_controller').default['index']>>>
    }
  }
  'admin.ratings.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/admin/ratings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_ratings_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_ratings_controller').default['index']>>>
    }
  }
  'auth.register': {
    methods: ["POST"]
    pattern: '/api/auth/register'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').signupValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').signupValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'auth.login': {
    methods: ["POST"]
    pattern: '/api/auth/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').loginValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').loginValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'auth.logout': {
    methods: ["POST"]
    pattern: '/api/auth/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
    }
  }
  'auth.user': {
    methods: ["GET","HEAD"]
    pattern: '/api/auth/user'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['user']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['user']>>>
    }
  }
}
