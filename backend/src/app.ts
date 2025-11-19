import createError from 'http-errors'
import express, {NextFunction, Request, Response} from 'express'
import path from 'path'
import {fileURLToPath} from 'url'
import cookieParser from 'cookie-parser'
import logger from 'morgan'
import session from 'express-session'
import RedisStore from 'connect-redis'
import {createClient} from 'redis'
import cors from 'cors'

import passport from './libs/auth.js'

import userRouter from './routes/user.js'
import bookRouter from './routes/book.js'
import adminRouter from './routes/admin.js'
import searchRouter from './routes/search.js'

// ESモジュールで__dirnameを使用するための設定
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Redis接続
const redisClient = await createClient({url: process.env.REDIS_URL})
    .on('error', (err: Error) => console.error('Redis error:', err))
    .connect()

const redisStore = new RedisStore({client: redisClient})

// ミドルウェア設定
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}))
app.use(logger('dev'))
app.use(express.json())
app.use(express.urlencoded({extended: false}))
app.use(cookieParser())

// 静的ファイルの配信（フロントエンド）
app.use(express.static(path.join(__dirname, '../../frontend')))

// セッション設定
app.use(
    session({
        secret: process.env.SESSION_SECRET || 'secret key',
        resave: false,
        saveUninitialized: false,
        name: 'lib_sid',
        cookie: {
            maxAge: 1000 * 60 * 60 * 24, // 24時間
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        },
        store: redisStore,
    })
)

// Passport設定
app.use(passport.initialize())
app.use(passport.session())

// ルーティング
app.use('/user', userRouter)
app.use('/book', bookRouter)
app.use('/admin', adminRouter)
app.use('/search', searchRouter)

// ヘルスチェック
app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({status: 'ok'})
})

// 現在のユーザー情報を取得
app.get('/me', (req: Request, res: Response) => {
    if (req.isAuthenticated()) {
        res.status(200).json({
            user: req.user,
        })
    } else {
        res.status(401).json({
            message: '未認証',
        })
    }
})

// 404エラー
app.use(async (req: Request, res: Response, next: NextFunction) => {
    throw createError(404, 'Not Found')
})

// エラーハンドラー
app.use(async (err: unknown, req: Request, res: Response, next: NextFunction) => {
    const status = hasProperty(err, 'status') && Number(err.status) ? Number(err.status) : 500
    const message = hasProperty(err, 'message') && err.message ? err.message : 'Internal Server Error'

    console.error('Error:', err)

    res.status(status).json({
        message,
        ...(process.env.NODE_ENV === 'development' && {error: err}),
    })
})

// ユーティリティ関数
function hasProperty<K extends string>(x: unknown, ...name: K[]): x is {[M in K]: unknown} {
    return x instanceof Object && name.every((prop) => prop in x)
}

export default app