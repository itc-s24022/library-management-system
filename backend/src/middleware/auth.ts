import {Request, Response, NextFunction} from 'express'
import createError from 'http-errors'

// 認証が必要なルートの保護
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated()) {
        return next()
    }
    throw createError(401, '認証が必要です')
}

// 管理者権限が必要なルートの保護
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && req.user?.isAdmin) {
        return next()
    }
    throw createError(403, '管理者権限が必要です')
}