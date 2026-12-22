import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'

type RequestSchemas = {
  body?: ZodType
  params?: ZodType
  query?: ZodType
}

export const validate = (schemas: RequestSchemas): RequestHandler => {
  return (req, res, next) => {
    try {
      res.locals.body = schemas.body ? schemas.body.parse(req.body) : req.body
      res.locals.params = schemas.params ? schemas.params.parse(req.params) : req.params
      res.locals.query = schemas.query ? schemas.query.parse(req.query) : req.query

      next()
    } catch (error) {
      next(error)
    }
  }
}
