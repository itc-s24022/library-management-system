import express, {Request, Response, NextFunction} from 'express'
import prisma from '../libs/db.js'
import {requireAdmin} from '../middleware/auth.js'

const router = express.Router()

// すべてのルートで管理者権限を要求
router.use(requireAdmin)

// ========== 著者管理 ==========

// 著者登録
router.post('/author', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {name} = req.body

        if (!name) {
            return res.status(400).json({
                message: '著者名は必須です',
            })
        }

        const author = await prisma.author.create({
            data: {name},
        })

        res.status(200).json({
            id: author.id,
            name: author.name,
        })
    } catch (err) {
        next(err)
    }
})

// 著者更新
router.put('/author', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {id, name} = req.body

        if (!id || !name) {
            return res.status(400).json({
                message: '著者IDと著者名は必須です',
            })
        }

        const author = await prisma.author.findUnique({
            where: {id, isDeleted: false},
        })

        if (!author) {
            return res.status(400).json({
                message: '著者が見つかりません',
            })
        }

        const updatedAuthor = await prisma.author.update({
            where: {id},
            data: {name},
        })

        res.status(200).json({
            id: updatedAuthor.id,
            name: updatedAuthor.name,
        })
    } catch (err) {
        next(err)
    }
})

// 著者削除
router.delete('/author', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {id} = req.body

        if (!id) {
            return res.status(400).json({
                message: '著者IDは必須です',
            })
        }

        const author = await prisma.author.findUnique({
            where: {id, isDeleted: false},
        })

        if (!author) {
            return res.status(400).json({
                message: '著者が見つかりません',
            })
        }

        // 論理削除
        await prisma.author.update({
            where: {id},
            data: {isDeleted: true},
        })

        res.status(200).json({
            message: '削除しました',
        })
    } catch (err) {
        next(err)
    }
})

// ========== 出版社管理 ==========

// 出版社登録
router.post('/publisher', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {name} = req.body

        if (!name) {
            return res.status(400).json({
                message: '出版社名は必須です',
            })
        }

        const publisher = await prisma.publisher.create({
            data: {name},
        })

        res.status(200).json({
            id: publisher.id,
            name: publisher.name,
        })
    } catch (err) {
        next(err)
    }
})

// 出版社更新
router.put('/publisher', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {id, name} = req.body

        if (!id || !name) {
            return res.status(400).json({
                message: '出版社IDと出版社名は必須です',
            })
        }

        const publisher = await prisma.publisher.findUnique({
            where: {id, isDeleted: false},
        })

        if (!publisher) {
            return res.status(400).json({
                message: '出版社が見つかりません',
            })
        }

        const updatedPublisher = await prisma.publisher.update({
            where: {id},
            data: {name},
        })

        res.status(200).json({
            id: updatedPublisher.id,
            name: updatedPublisher.name,
        })
    } catch (err) {
        next(err)
    }
})

// 出版社削除
router.delete('/publisher', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {id} = req.body

        if (!id) {
            return res.status(400).json({
                message: '出版社IDは必須です',
            })
        }

        const publisher = await prisma.publisher.findUnique({
            where: {id, isDeleted: false},
        })

        if (!publisher) {
            return res.status(400).json({
                message: '出版社が見つかりません',
            })
        }

        // 論理削除
        await prisma.publisher.update({
            where: {id},
            data: {isDeleted: true},
        })

        res.status(200).json({
            message: '削除しました',
        })
    } catch (err) {
        next(err)
    }
})

// ========== 書籍管理 ==========

// 書籍登録
router.post('/book', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {isbn, title, author_id, publisher_id, publication_year, publication_month} = req.body

        // バリデーション
        if (!isbn || !title || !author_id || !publisher_id || !publication_year || !publication_month) {
            return res.status(400).json({
                message: 'すべてのフィールドは必須です',
            })
        }

        if (publication_month < 1 || publication_month > 12) {
            return res.status(400).json({
                message: '出版月は1から12の間である必要があります',
            })
        }

        const bookIsbn = BigInt(isbn)

        // ISBN重複チェック
        const existingBook = await prisma.book.findUnique({
            where: {isbn: bookIsbn},
        })

        if (existingBook) {
            return res.status(400).json({
                message: 'このISBNは既に登録されています',
            })
        }

        // 著者の存在確認
        const author = await prisma.author.findUnique({
            where: {id: author_id, isDeleted: false},
        })

        if (!author) {
            return res.status(400).json({
                message: '著者が見つかりません',
            })
        }

        // 出版社の存在確認
        const publisher = await prisma.publisher.findUnique({
            where: {id: publisher_id, isDeleted: false},
        })

        if (!publisher) {
            return res.status(400).json({
                message: '出版社が見つかりません',
            })
        }

        // 書籍を登録
        await prisma.book.create({
            data: {
                isbn: bookIsbn,
                title,
                authorId: author_id,
                publisherId: publisher_id,
                publicationYear: publication_year,
                publicationMonth: publication_month,
            },
        })

        res.status(200).json({
            message: '登録しました',
        })
    } catch (err) {
        next(err)
    }
})

// 書籍更新
router.put('/book', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {isbn, title, author_id, publisher_id, publication_year, publication_month} = req.body

        // バリデーション
        if (!isbn || !title || !author_id || !publisher_id || !publication_year || !publication_month) {
            return res.status(400).json({
                message: 'すべてのフィールドは必須です',
            })
        }

        if (publication_month < 1 || publication_month > 12) {
            return res.status(400).json({
                message: '出版月は1から12の間である必要があります',
            })
        }

        const bookIsbn = BigInt(isbn)

        // 書籍の存在確認
        const existingBook = await prisma.book.findUnique({
            where: {isbn: bookIsbn, isDeleted: false},
        })

        if (!existingBook) {
            return res.status(400).json({
                message: '書籍が見つかりません',
            })
        }

        // 著者の存在確認
        const author = await prisma.author.findUnique({
            where: {id: author_id, isDeleted: false},
        })

        if (!author) {
            return res.status(400).json({
                message: '著者が見つかりません',
            })
        }

        // 出版社の存在確認
        const publisher = await prisma.publisher.findUnique({
            where: {id: publisher_id, isDeleted: false},
        })

        if (!publisher) {
            return res.status(400).json({
                message: '出版社が見つかりません',
            })
        }

        // 書籍を更新
        await prisma.book.update({
            where: {isbn: bookIsbn},
            data: {
                title,
                authorId: author_id,
                publisherId: publisher_id,
                publicationYear: publication_year,
                publicationMonth: publication_month,
            },
        })

        res.status(200).json({
            message: '更新しました',
        })
    } catch (err) {
        next(err)
    }
})

// 書籍削除
router.delete('/book', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {isbn} = req.body

        if (!isbn) {
            return res.status(400).json({
                message: 'ISBNは必須です',
            })
        }

        const bookIsbn = BigInt(isbn)

        const book = await prisma.book.findUnique({
            where: {isbn: bookIsbn, isDeleted: false},
        })

        if (!book) {
            return res.status(400).json({
                message: '書籍が見つかりません',
            })
        }

        // 論理削除
        await prisma.book.update({
            where: {isbn: bookIsbn},
            data: {isDeleted: true},
        })

        res.status(200).json({
            message: '削除しました',
        })
    } catch (err) {
        next(err)
    }
})

export default router