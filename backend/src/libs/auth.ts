import passport from 'passport'
import {Strategy as LocalStrategy} from 'passport-local'
import * as argon2 from 'argon2'
import prisma from './db.js'

// ローカル認証戦略の設定
passport.use(
    new LocalStrategy(
        {
            usernameField: 'email',
            passwordField: 'password',
        },
        async (email, password, done) => {
            try {
                // ユーザーをメールアドレスで検索
                const user = await prisma.user.findUnique({
                    where: {email, isDeleted: false},
                })

                if (!user) {
                    return done(null, false, {message: 'メールアドレスまたはパスワードが正しくありません'})
                }

                // パスワードを検証
                const isValid = await argon2.verify(user.password, password)
                if (!isValid) {
                    return done(null, false, {message: 'メールアドレスまたはパスワードが正しくありません'})
                }

                // 認証成功
                return done(null, {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    isAdmin: user.isAdmin,
                })
            } catch (err) {
                return done(err)
            }
        }
    )
)

// セッションにユーザーIDを保存
passport.serializeUser((user, done) => {
    done(null, user.id)
})

// セッションからユーザー情報を復元
passport.deserializeUser(async (id: string, done) => {
    try {
        const user = await prisma.user.findUnique({
            where: {id, isDeleted: false},
        })

        if (!user) {
            return done(null, false)
        }

        done(null, {
            id: user.id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
        })
    } catch (err) {
        done(err)
    }
})

export default passport