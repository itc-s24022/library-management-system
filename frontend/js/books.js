import { getCurrentUser, getBooks, getBookDetail, rentalBook, logout, searchBooks } from './api.js';

let currentUser = null;
let currentPage = 1;
let maxPage = 1;
let currentKeyword = '';

// ページ読み込み時の初期化
async function init() {
    currentUser = await getCurrentUser();
    updateNav();
    loadBooks(currentPage);
    setupSearch();
}

// ナビゲーションを更新
function updateNav() {
    const userNav = document.getElementById('user-nav');
    if (currentUser) {
        userNav.innerHTML = `
            <a href="history.html">貸出履歴</a>
            ${currentUser.isAdmin ? '<a href="admin.html">管理画面</a>' : ''}
            <a href="profile.html">設定</a>
            <span class="user-info">👤 ${currentUser.name}</span>
            <button id="logout-btn" class="btn btn-small">ログアウト</button>
        `;
        document.getElementById('logout-btn').addEventListener('click', handleLogout);
    } else {
        userNav.innerHTML = '<a href="login.html">ログイン</a>';
    }
}

// ログアウト処理
async function handleLogout() {
    try {
        await logout();
        window.location.href = 'login.html';
    } catch (error) {
        alert('ログアウトに失敗しました');
    }
}

// 書籍一覧を読み込み
async function loadBooks(page) {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const container = document.getElementById('books-container');
    const pagination = document.getElementById('pagination');

    try {
        loading.style.display = 'block';
        error.textContent = '';
        container.innerHTML = '';
        pagination.innerHTML = '';

        const data = await getBooks(page);
        currentPage = data.current;
        maxPage = data.last_page;

        displayBooks(data.books);
        displayPagination();
    } catch (err) {
        error.textContent = err.message;
    } finally {
        loading.style.display = 'none';
    }
}

// 書籍を表示
function displayBooks(books) {
    const container = document.getElementById('books-container');

    if (books.length === 0) {
        container.innerHTML = '<p class="empty-message">書籍が見つかりません</p>';
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="book-card" onclick="showBookDetail(${book.isbn})">
            <h3>${escapeHtml(book.title)}</h3>
            <p class="book-author">著者: ${escapeHtml(book.author.name)}</p>
            <p class="book-meta">ISBN: ${book.isbn}</p>
            <p class="book-meta">出版: ${book.publication_year_month}</p>
        </div>
    `).join('');
}

// ページネーションを表示
function displayPagination() {
    const pagination = document.getElementById('pagination');

    if (maxPage <= 1) return;

    let html = '';

    // 前へボタン
    if (currentPage > 1) {
        html += `<button onclick="loadBooks(${currentPage - 1})">« 前へ</button>`;
    } else {
        html += `<button disabled>« 前へ</button>`;
    }

    // ページ番号
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(maxPage, currentPage + 2);

    if (startPage > 1) {
        html += `<button onclick="loadBooks(1)">1</button>`;
        if (startPage > 2) {
            html += `<span>...</span>`;
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        if (i === currentPage) {
            html += `<button class="active">${i}</button>`;
        } else {
            html += `<button onclick="loadBooks(${i})">${i}</button>`;
        }
    }

    if (endPage < maxPage) {
        if (endPage < maxPage - 1) {
            html += `<span>...</span>`;
        }
        html += `<button onclick="loadBooks(${maxPage})">${maxPage}</button>`;
    }

    // 次へボタン
    if (currentPage < maxPage) {
        html += `<button onclick="loadBooks(${currentPage + 1})">次へ »</button>`;
    } else {
        html += `<button disabled>次へ »</button>`;
    }

    pagination.innerHTML = html;
}

// 書籍詳細を表示
window.showBookDetail = async function(isbn) {
    const modal = document.getElementById('book-modal');
    const detailContainer = document.getElementById('book-detail');

    try {
        detailContainer.innerHTML = '<p class="loading">読み込み中...</p>';
        modal.classList.add('active');

        const book = await getBookDetail(isbn);

        detailContainer.innerHTML = `
            <h2>${escapeHtml(book.title)}</h2>
            <div class="book-details">
                <p><strong>ISBN:</strong> ${book.isbn}</p>
                <p><strong>著者:</strong> ${escapeHtml(book.author.name)}</p>
                <p><strong>出版社:</strong> ${escapeHtml(book.publisher.name)}</p>
                <p><strong>出版年月:</strong> ${book.publication_year_month}</p>
            </div>
            ${currentUser ? `
                <div style="margin-top: 1.5rem;">
                    <button class="btn btn-primary" onclick="handleRental(${isbn})">
                        この書籍を借りる
                    </button>
                </div>
            ` : `
                <div style="margin-top: 1.5rem;">
                    <p style="color: var(--text-secondary);">
                        書籍を借りるにはログインが必要です
                    </p>
                    <a href="login.html" class="btn btn-primary">ログイン</a>
                </div>
            `}
        `;
    } catch (error) {
        detailContainer.innerHTML = `<p class="error-message">${error.message}</p>`;
    }
};

// 貸出処理
window.handleRental = async function(isbn) {
    if (!confirm('この書籍を借りますか？')) return;

    try {
        await rentalBook(isbn);
        alert('貸出が完了しました！\n返却期限は7日後です。');
        closeModal();
    } catch (error) {
        alert('貸出に失敗しました: ' + error.message);
    }
};

// モーダルを閉じる
function closeModal() {
    const modal = document.getElementById('book-modal');
    modal.classList.remove('active');
}

// モーダルの閉じるボタン
document.querySelector('.modal-close').addEventListener('click', closeModal);

// モーダルの外側をクリックで閉じる
document.getElementById('book-modal').addEventListener('click', (e) => {
    if (e.target.id === 'book-modal') {
        closeModal();
    }
});

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// グローバル関数として公開
window.loadBooks = loadBooks;

// 初期化
init();