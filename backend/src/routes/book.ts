import express, { Request, Response, NextFunction } from "express";
import prisma from "../libs/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const ITEMS_PER_PAGE = 5;

// --------------------------------------
// 書籍検索
// --------------------------------------
router.get("/search", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { keyword, page: pageParam } = req.query;
        const page = Math.max(1, parseInt((pageParam as string) || "1"));

        if (!keyword || typeof keyword !== "string") {
            return res.status(400).json({ message: "検索キーワードは必須です" });
        }

        const searchCondition = {
            isDeleted: false,
            OR: [
                { title: { contains: keyword } },
                { author: { name: { contains: keyword } } },
                { publisher: { name: { contains: keyword } } },
            ],
        };

        const totalCount = await prisma.book.count({ where: searchCondition });
        const lastPage = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));
        const skip = (page - 1) * ITEMS_PER_PAGE;

        const books = await prisma.book.findMany({
            where: searchCondition,
            include: { author: true, publisher: true },
            orderBy: [
                { publicationYear: "desc" },
                { publicationMonth: "desc" },
            ],
            skip,
            take: ITEMS_PER_PAGE,
        });

        const bookList = books.map((book) => ({
            isbn: Number(book.isbn),
            title: book.title,
            author: { name: book.author.name },
            publisher: { name: book.publisher.name },
            publication_year_month: `${book.publicationYear}-${String(
                book.publicationMonth
            ).padStart(2, "0")}`,
        }));

        res.status(200).json({
            current: page,
            last_page: lastPage,
            total: totalCount,
            keyword,
            books: bookList,
        });
    } catch (err) {
        next(err);
    }
});

// --------------------------------------
// 書籍一覧（ページ指定なし）
// --------------------------------------
router.get("/list", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = 1;
        const totalCount = await prisma.book.count({ where: { isDeleted: false } });
        const lastPage = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));
        const skip = (page - 1) * ITEMS_PER_PAGE;

        const books = await prisma.book.findMany({
            where: { isDeleted: false },
            include: { author: true },
            orderBy: [
                { publicationYear: "desc" },
                { publicationMonth: "desc" },
            ],
            skip,
            take: ITEMS_PER_PAGE,
        });

        const bookList = books.map((book) => ({
            isbn: Number(book.isbn),
            title: book.title,
            author: { name: book.author.name },
            publication_year_month: `${book.publicationYear}-${String(
                book.publicationMonth
            ).padStart(2, "0")}`,
        }));

        res.status(200).json({ current: page, last_page: lastPage, books: bookList });
    } catch (err) {
        next(err);
    }
});

// --------------------------------------
// 書籍一覧（ページ指定あり）
// --------------------------------------
router.get("/list/:page", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = Math.max(1, parseInt(req.params.page || "1"));
        const totalCount = await prisma.book.count({ where: { isDeleted: false } });
        const lastPage = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));
        const skip = (page - 1) * ITEMS_PER_PAGE;

        const books = await prisma.book.findMany({
            where: { isDeleted: false },
            include: { author: true },
            orderBy: [
                { publicationYear: "desc" },
                { publicationMonth: "desc" },
            ],
            skip,
            take: ITEMS_PER_PAGE,
        });

        const bookList = books.map((book) => ({
            isbn: Number(book.isbn),
            title: book.title,
            author: { name: book.author.name },
            publication_year_month: `${book.publicationYear}-${String(
                book.publicationMonth
            ).padStart(2, "0")}`,
        }));

        res.status(200).json({
            current: page,
            last_page: lastPage,
            books: bookList,
        });
    } catch (err) {
        next(err);
    }
});

// --------------------------------------
// 書籍詳細
// --------------------------------------
router.get("/detail/:isbn", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const isbn = BigInt(req.params.isbn);

        const book = await prisma.book.findUnique({
            where: { isbn, isDeleted: false },
            include: { author: true, publisher: true },
        });

        if (!book) {
            return res.status(404).json({ message: "書籍が見つかりません" });
        }

        res.status(200).json({
            isbn: Number(book.isbn),
            title: book.title,
            author: { name: book.author.name },
            publisher: { name: book.publisher.name },
            publication_year_month: `${book.publicationYear}-${String(
                book.publicationMonth
            ).padStart(2, "0")}`,
        });
    } catch (err) {
        next(err);
    }
});

// --------------------------------------
// 書籍貸出
// --------------------------------------
router.post("/rental", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { book_id } = req.body;
        const userId = req.user!.id;

        if (!book_id) {
            return res.status(400).json({ message: "書籍IDは必須です" });
        }

        const bookIsbn = BigInt(book_id);

        const book = await prisma.book.findUnique({
            where: { isbn: bookIsbn, isDeleted: false },
        });

        if (!book) {
            return res.status(404).json({ message: "書籍が存在しません" });
        }

        const activeRental = await prisma.rentalLog.findFirst({
            where: { bookIsbn, returnedDate: null },
        });

        if (activeRental) {
            return res.status(409).json({ message: "既に貸出中です" });
        }

        const checkoutDate = new Date();
        const dueDate = new Date(checkoutDate);
        dueDate.setDate(dueDate.getDate() + 7);

        const rentalLog = await prisma.rentalLog.create({
            data: { bookIsbn, userId, checkoutDate, dueDate },
        });

        res.status(200).json({
            id: rentalLog.id,
            checkout_date: rentalLog.checkoutDate,
            due_date: rentalLog.dueDate,
        });
    } catch (err) {
        next(err);
    }
});

// --------------------------------------
// 書籍返却
// --------------------------------------
router.put("/return", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.body;
        const userId = req.user!.id;

        if (!id) {
            return res.status(400).json({ message: "貸出IDは必須です" });
        }

        const rentalLog = await prisma.rentalLog.findUnique({ where: { id } });

        if (!rentalLog) {
            return res.status(404).json({ message: "存在しない貸出記録です" });
        }

        if (rentalLog.userId !== userId) {
            return res.status(403).json({ message: "他のユーザの貸出書籍です" });
        }

        if (rentalLog.returnedDate) {
            return res.status(400).json({ message: "既に返却済みです" });
        }

        const returnedDate = new Date();
        const updatedLog = await prisma.rentalLog.update({
            where: { id },
            data: { returnedDate },
        });

        res.status(200).json({
            id: updatedLog.id,
            returned_date: updatedLog.returnedDate,
        });
    } catch (err) {
        next(err);
    }
});

export default router;
