import express, {Request, Response, NextFunction} from 'express'
import * as argon2 from 'argon2'
import passport from '../libs/auth.js'
import prisma from '../libs/db.js'
import {requireAuth} from '../middleware/auth.js'
import createError from 'http-errors'

const router = express.Router()

// ユーザー登録
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {email, name, password} = req.body

        // バリデーション
        if (!email || !name || !password) {
            return res.status(400).json({
                reason: 'メールアドレス、名前、パスワードは必須です',
            })
        }

        // メールアドレスの重複チェック
        const existingUser = await prisma.user.findUnique({
            where: {email},
        })

        if (existingUser) {
            return res.status(400).json({
                reason: 'このメールアドレスは既に登録されています',
            })
        }

        // パスワードをハッシュ化
        const hashedPassword = await argon2.hash(password)

        // ユーザーを作成
        await prisma.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
            },
        })

        res.status(200).json({})
    } catch (err) {
        next(err)
    }
})

// ログイン
router.post('/login', (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate('local', (err: Error, user: Express.User, info: {message: string}) => {
        if (err) {
            return next(err)
        }

        if (!user) {
            return res.status(401).json({
                reason: info.message || '認証に失敗しました',
            })
        }

        req.logIn(user, (err) => {
            if (err) {
                return next(err)
            }

            res.status(200).json({
                message: 'ok',
            })
        })
    })(req, res, next)
})

// ログアウト
router.post('/logout', requireAuth, (req: Request, res: Response, next: NextFunction) => {
    req.logout((err) => {
        if (err) {
            return next(err)
        }
        res.status(200).json({message: 'ok'})
    })
})

// ユーザー名変更
router.put('/name', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {name} = req.body
        const userId = req.user!.id

        if (!name) {
            return res.status(400).json({
                reason: '名前は必須です',
            })
        }

        const updatedUser = await prisma.user.update({
            where: {id: userId},
            data: {name},
        })

        // セッション情報も更新
        if (req.user) {
            req.user.name = updatedUser.name
        }

        res.status(200).json({
            message: '名前を変更しました',
            name: updatedUser.name,
        })
    } catch (err) {
        next(err)
    }
})

// 借り出し記録
router.get('/history', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id

        const rentalLogs = await prisma.rentalLog.findMany({
            where: {userId},
            include: {
                book: true,
            },
            orderBy: {
                checkoutDate: 'desc',
            },
        })

        const history = rentalLogs.map((log) => ({
            id: log.id,
            book: {
                isbn: Number(log.book.isbn),
                name: log.book.title,
            },
            checkout_date: log.checkoutDate,
            due_date: log.dueDate,
            returned_date: log.returnedDate,
        }))

        res.status(200).json({history})
    } catch (err) {
        next(err)
    }
})

export default router