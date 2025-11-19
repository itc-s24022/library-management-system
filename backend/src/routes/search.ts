import express, {Request, Response, NextFunction} from 'express'
import prisma from '../libs/db.js'

const router = express.Router()

// 著者名検索
router.get('/author', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {keyword} = req.query

        if (!keyword || typeof keyword !== 'string') {
            return res.status(400).json({
                message: '検索ワードは必須です',
            })
        }

        const authors = await prisma.author.findMany({
            where: {
                name: {
                    contains: keyword,
                },
                isDeleted: false,
            },
        })

        res.status(200).json({
            authors: authors.map((author) => ({
                id: author.id,
                name: author.name,
            })),
        })
    } catch (err) {
        next(err)
    }
})

// 出版社名検索
router.get('/publisher', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {keyword} = req.query

        if (!keyword || typeof keyword !== 'string') {
            return res.status(400).json({
                message: '検索ワードは必須です',
            })
        }

        const publishers = await prisma.publisher.findMany({
            where: {
                name: {
                    contains: keyword,
                },
                isDeleted: false,
            },
        })

        res.status(200).json({
            publishers: publishers.map((publisher) => ({
                id: publisher.id,
                name: publisher.name,
            })),
        })
    } catch (err) {
        next(err)
    }
})

export default router