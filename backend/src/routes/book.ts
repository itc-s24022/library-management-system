import express, {Request, Response, NextFunction} from 'express'
import prisma from '../libs/db.js'
import {requireAuth} from '../middleware/auth.js'
import createError from 'http-errors'

const router = express.Router()

const ITEMS_PER_PAGE = 5

// 書籍一覧（ページ指定なし）
router.get('/list', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = 1

        // 総件数を取得
        const totalCount = await prisma.book.count({
            where: {isDeleted: false},
        })

        const lastPage = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE))
        const skip = (page - 1) * ITEMS_PER_PAGE

        // 書籍を取得
        const books = await prisma.book.findMany({
            where: {isDeleted: false},
            include: {
                author: true,
            },
            orderBy: [
                {publicationYear: 'desc'},
                {publicationMonth: 'desc'},
            ],
            skip,
            take: ITEMS_PER_PAGE,
        })

        const bookList = books.map((book) => ({
            isbn: Number(book.isbn),
            title: book.title,
            author: {
                name: book.author.name,
            },
            publication_year_month: `${book.publicationYear}-${String(book.publicationMonth).padStart(2, '0')}`,
        }))

        res.status(200).json({
            current: page,
            last_page: lastPage,
            books: bookList,
        })
    } catch (err) {
        next(err)
    }
})

// 書籍一覧（ページ指定あり）
router.get('/list/:page', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = Math.max(1, parseInt(req.params.page || '1'))

        // 総件数を取得
        const totalCount = await prisma.book.count({
            where: {isDeleted: false},
        })

        const lastPage = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE))
        const skip = (page - 1) * ITEMS_PER_PAGE

        // 書籍を取得
        const books = await prisma.book.findMany({
            where: {isDeleted: false},
            include: {
                author: true,
            },
            orderBy: [
                {publicationYear: 'desc'},
                {publicationMonth: 'desc'},
            ],
            skip,
            take: ITEMS_PER_PAGE,
        })

        const bookList = books.map((book) => ({
            isbn: Number(book.isbn),
            title: book.title,
            author: {
                name: book.author.name,
            },
            publication_year_month: `${book.publicationYear}-${String(book.publicationMonth).padStart(2, '0')}`,
        }))

        res.status(200).json({
            current: page,
            last_page: lastPage,
            books: bookList,
        })
    } catch (err) {
        next(err)
    }
})

// 書籍詳細
router.get('/detail/:isbn', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const isbn = BigInt(req.params.isbn)

        const book = await prisma.book.findUnique({
            where: {isbn, isDeleted: false},
            include: {
                author: true,
                publisher: true,
            },
        })

        if (!book) {
            return res.status(404).json({
                message: '書籍が見つかりません',
            })
        }

        res.status(200).json({
            isbn: Number(book.isbn),
            title: book.title,
            author: {
                name: book.author.name,
            },
            publisher: {
                name: book.publisher.name,
            },
            publication_year_month: `${book.publicationYear}-${String(book.publicationMonth).padStart(2, '0')}`,
        })
    } catch (err) {
        next(err)
    }
})

// 書籍貸出
router.post('/rental', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {book_id} = req.body
        const userId = req.user!.id

        if (!book_id) {
            return res.status(400).json({
                message: '書籍IDは必須です',
            })
        }

        const bookIsbn = BigInt(book_id)

        // 書籍の存在確認
        const book = await prisma.book.findUnique({
            where: {isbn: bookIsbn, isDeleted: false},
        })

        if (!book) {
            return res.status(404).json({
                message: '書籍が存在しません',
            })
        }

        // 貸出中かチェック
        const activeRental = await prisma.rentalLog.findFirst({
            where: {
                bookIsbn,
                returnedDate: null,
            },
        })

        if (activeRental) {
            return res.status(409).json({
                message: '既に貸出中です',
            })
        }

        // 貸出処理
        const checkoutDate = new Date()
        const dueDate = new Date(checkoutDate)
        dueDate.setDate(dueDate.getDate() + 7)

        const rentalLog = await prisma.rentalLog.create({
            data: {
                bookIsbn,
                userId,
                checkoutDate,
                dueDate,
            },
        })

        res.status(200).json({
            id: rentalLog.id,
            checkout_date: rentalLog.checkoutDate,
            due_date: rentalLog.dueDate,
        })
    } catch (err) {
        next(err)
    }
})

// 書籍返却
router.put('/return', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const {id} = req.body
        const userId = req.user!.id

        if (!id) {
            return res.status(400).json({
                message: '貸出IDは必須です',
            })
        }

        // 貸出記録を検索
        const rentalLog = await prisma.rentalLog.findUnique({
            where: {id},
        })

        if (!rentalLog) {
            return res.status(404).json({
                message: '存在しない貸出記録です',
            })
        }

        // ユーザーの貸出記録か確認
        if (rentalLog.userId !== userId) {
            return res.status(403).json({
                message: '他のユーザの貸出書籍です',
            })
        }

        // 既に返却済みかチェック
        if (rentalLog.returnedDate) {
            return res.status(400).json({
                message: '既に返却済みです',
            })
        }

        // 返却処理
        const returnedDate = new Date()
        const updatedLog = await prisma.rentalLog.update({
            where: {id},
            data: {returnedDate},
        })

        res.status(200).json({
            id: updatedLog.id,
            returned_date: updatedLog.returnedDate,
        })
    } catch (err) {
        next(err)
    }
})

export default router