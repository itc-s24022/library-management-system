import { API_BASE_URL, fetchWithAuth, getCurrentUser, logout, searchAuthors, searchPublishers } from './api.js';

let currentUser = null;

// 初期化
async function init() {
    currentUser = await getCurrentUser();

    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    if (!currentUser.isAdmin) {
        alert('管理者権限が必要です');
        window.location.href = 'books.html';
        return;
    }

    updateNav();
    setupTabs();
    setupForms();
    loadAuthors();
    loadPublishers();
    loadBooksForAdmin();
}

// ナビゲーション更新
function updateNav() {
    const userNav = document.getElementById('user-nav');
    userNav.innerHTML = `
        <a href="profile.html">設定</a>
        <span class="user-info">👤 ${currentUser.name} (管理者)</span>
        <button id="logout-btn" class="btn btn-small">ログアウト</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await logout();
        window.location.href = 'login.html';
    });
}

// タブ設定
function setupTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    const panels = document.querySelectorAll('.admin-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;

            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            panels.forEach(panel => {
                if (panel.id === `${targetTab}-tab`) {
                    panel.classList.add('active');
                } else {
                    panel.classList.remove('active');
                }
            });
        });
    });
}

// フォーム設定
function setupForms() {
    // 著者フォーム
    document.getElementById('authorForm').addEventListener('submit', handleAuthorSubmit);

    // 出版社フォーム
    document.getElementById('publisherForm').addEventListener('submit', handlePublisherSubmit);

    // 書籍フォーム
    document.getElementById('bookForm').addEventListener('submit', handleBookSubmit);

    // 著者・出版社検索
    setupSearchInputs();
}

// 検索入力の設定
function setupSearchInputs() {
    const authorSearch = document.getElementById('book-author-search');
    const publisherSearch = document.getElementById('book-publisher-search');

    let authorTimeout;
    authorSearch.addEventListener('input', (e) => {
        clearTimeout(authorTimeout);
        authorTimeout = setTimeout(() => {
            if (e.target.value.length >= 1) {
                searchAndPopulateAuthors(e.target.value);
            }
        }, 300);
    });

    let publisherTimeout;
    publisherSearch.addEventListener('input', (e) => {
        clearTimeout(publisherTimeout);
        publisherTimeout = setTimeout(() => {
            if (e.target.value.length >= 1) {
                searchAndPopulatePublishers(e.target.value);
            }
        }, 300);
    });
}

// 著者を検索してセレクトボックスに追加
async function searchAndPopulateAuthors(keyword) {
    try {
        const data = await searchAuthors(keyword);
        const select = document.getElementById('book-author');
        select.innerHTML = '<option value="">-- 選択してください --</option>' +
            data.authors.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    } catch (error) {
        console.error('著者検索エラー:', error);
    }
}

// 出版社を検索してセレクトボックスに追加
async function searchAndPopulatePublishers(keyword) {
    try {
        const data = await searchPublishers(keyword);
        const select = document.getElementById('book-publisher');
        select.innerHTML = '<option value="">-- 選択してください --</option>' +
            data.publishers.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    } catch (error) {
        console.error('出版社検索エラー:', error);
    }
}

// ========== 著者管理 ==========

async function loadAuthors() {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/search/author?keyword=`);
        const data = await response.json();
        displayAuthors(data.authors);
    } catch (error) {
        console.error('著者一覧取得エラー:', error);
    }
}

function displayAuthors(authors) {
    const container = document.getElementById('authors-list');
    container.innerHTML = authors.map(author => `
        <div class="data-item">
            <div class="data-item-info">
                <h4>${escapeHtml(author.name)}</h4>
                <p>ID: ${author.id}</p>
            </div>
            <div class="data-item-actions">
                <button class="btn btn-small btn-secondary" onclick="editAuthor('${author.id}', '${escapeHtml(author.name)}')">
                    編集
                </button>
                <button class="btn btn-small btn-danger" onclick="deleteAuthor('${author.id}')">
                    削除
                </button>
            </div>
        </div>
    `).join('');
}

window.showAuthorForm = function() {
    document.getElementById('author-mode').value = 'create';
    document.getElementById('author-id').value = '';
    document.getElementById('author-name').value = '';
    document.getElementById('author-form-container').style.display = 'block';
};

window.hideAuthorForm = function() {
    document.getElementById('author-form-container').style.display = 'none';
};

window.editAuthor = function(id, name) {
    document.getElementById('author-mode').value = 'update';
    document.getElementById('author-id').value = id;
    document.getElementById('author-name').value = name;
    document.getElementById('author-form-container').style.display = 'block';
};

async function handleAuthorSubmit(e) {
    e.preventDefault();

    const mode = document.getElementById('author-mode').value;
    const id = document.getElementById('author-id').value;
    const name = document.getElementById('author-name').value;

    try {
        const url = `${API_BASE_URL}/admin/author`;
        const method = mode === 'create' ? 'POST' : 'PUT';
        const body = mode === 'create' ? { name } : { id, name };

        const response = await fetchWithAuth(url, {
            method,
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert(mode === 'create' ? '登録しました' : '更新しました');
        hideAuthorForm();
        loadAuthors();
    } catch (error) {
        alert('エラー: ' + error.message);
    }
}

window.deleteAuthor = async function(id) {
    if (!confirm('この著者を削除しますか？')) return;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/admin/author`, {
            method: 'DELETE',
            body: JSON.stringify({ id }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert('削除しました');
        loadAuthors();
    } catch (error) {
        alert('削除エラー: ' + error.message);
    }
};

// ========== 出版社管理 ==========

async function loadPublishers() {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/search/publisher?keyword=`);
        const data = await response.json();
        displayPublishers(data.publishers);
    } catch (error) {
        console.error('出版社一覧取得エラー:', error);
    }
}

function displayPublishers(publishers) {
    const container = document.getElementById('publishers-list');
    container.innerHTML = publishers.map(publisher => `
        <div class="data-item">
            <div class="data-item-info">
                <h4>${escapeHtml(publisher.name)}</h4>
                <p>ID: ${publisher.id}</p>
            </div>
            <div class="data-item-actions">
                <button class="btn btn-small btn-secondary" onclick="editPublisher('${publisher.id}', '${escapeHtml(publisher.name)}')">
                    編集
                </button>
                <button class="btn btn-small btn-danger" onclick="deletePublisher('${publisher.id}')">
                    削除
                </button>
            </div>
        </div>
    `).join('');
}

window.showPublisherForm = function() {
    document.getElementById('publisher-mode').value = 'create';
    document.getElementById('publisher-id').value = '';
    document.getElementById('publisher-name').value = '';
    document.getElementById('publisher-form-container').style.display = 'block';
};

window.hidePublisherForm = function() {
    document.getElementById('publisher-form-container').style.display = 'none';
};

window.editPublisher = function(id, name) {
    document.getElementById('publisher-mode').value = 'update';
    document.getElementById('publisher-id').value = id;
    document.getElementById('publisher-name').value = name;
    document.getElementById('publisher-form-container').style.display = 'block';
};

async function handlePublisherSubmit(e) {
    e.preventDefault();

    const mode = document.getElementById('publisher-mode').value;
    const id = document.getElementById('publisher-id').value;
    const name = document.getElementById('publisher-name').value;

    try {
        const url = `${API_BASE_URL}/admin/publisher`;
        const method = mode === 'create' ? 'POST' : 'PUT';
        const body = mode === 'create' ? { name } : { id, name };

        const response = await fetchWithAuth(url, {
            method,
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert(mode === 'create' ? '登録しました' : '更新しました');
        hidePublisherForm();
        loadPublishers();
    } catch (error) {
        alert('エラー: ' + error.message);
    }
}

window.deletePublisher = async function(id) {
    if (!confirm('この出版社を削除しますか？')) return;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/admin/publisher`, {
            method: 'DELETE',
            body: JSON.stringify({ id }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert('削除しました');
        loadPublishers();
    } catch (error) {
        alert('削除エラー: ' + error.message);
    }
};

// ========== 書籍管理 ==========

async function loadBooksForAdmin() {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/book/list`);
        const data = await response.json();
        displayBooksForAdmin(data.books);
    } catch (error) {
        console.error('書籍一覧取得エラー:', error);
    }
}

function displayBooksForAdmin(books) {
    const container = document.getElementById('books-list');
    container.innerHTML = books.map(book => `
        <div class="data-item">
            <div class="data-item-info">
                <h4>${escapeHtml(book.title)}</h4>
                <p>ISBN: ${book.isbn} | 著者: ${escapeHtml(book.author.name)} | ${book.publication_year_month}</p>
            </div>
            <div class="data-item-actions">
                <button class="btn btn-small btn-danger" onclick="deleteBook(${book.isbn})">
                    削除
                </button>
            </div>
        </div>
    `).join('');
}

window.showBookForm = function() {
    document.getElementById('book-mode').value = 'create';
    document.getElementById('book-isbn').value = '';
    document.getElementById('book-isbn').disabled = false;
    document.getElementById('book-title').value = '';
    document.getElementById('book-author').value = '';
    document.getElementById('book-publisher').value = '';
    document.getElementById('book-year').value = '';
    document.getElementById('book-month').value = '';
    document.getElementById('book-form-container').style.display = 'block';
};

window.hideBookForm = function() {
    document.getElementById('book-form-container').style.display = 'none';
};

async function handleBookSubmit(e) {
    e.preventDefault();

    const mode = document.getElementById('book-mode').value;
    const isbn = document.getElementById('book-isbn').value;
    const title = document.getElementById('book-title').value;
    const author_id = document.getElementById('book-author').value;
    const publisher_id = document.getElementById('book-publisher').value;
    const publication_year = parseInt(document.getElementById('book-year').value);
    const publication_month = parseInt(document.getElementById('book-month').value);

    try {
        const url = `${API_BASE_URL}/admin/book`;
        const method = mode === 'create' ? 'POST' : 'PUT';
        const body = {
            isbn: parseInt(isbn),
            title,
            author_id,
            publisher_id,
            publication_year,
            publication_month,
        };

        const response = await fetchWithAuth(url, {
            method,
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert(mode === 'create' ? '登録しました' : '更新しました');
        hideBookForm();
        loadBooksForAdmin();
    } catch (error) {
        alert('エラー: ' + error.message);
    }
}

window.deleteBook = async function(isbn) {
    if (!confirm('この書籍を削除しますか？')) return;

    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/admin/book`, {
            method: 'DELETE',
            body: JSON.stringify({ isbn: parseInt(isbn) }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert('削除しました');
        loadBooksForAdmin();
    } catch (error) {
        alert('削除エラー: ' + error.message);
    }
};

// ユーティリティ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 初期化実行
init();