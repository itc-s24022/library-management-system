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
    const authorSuggestions = document.getElementById('author-suggestions');
    const publisherSuggestions = document.getElementById('publisher-suggestions');

    let authorTimeout;
    authorSearch.addEventListener('input', (e) => {
        clearTimeout(authorTimeout);
        const keyword = e.target.value.trim();

        if (keyword.length >= 1) {
            authorTimeout = setTimeout(() => {
                searchAndShowAuthors(keyword);
            }, 300);
        } else {
            authorSuggestions.classList.remove('active');
        }
    });

    let publisherTimeout;
    publisherSearch.addEventListener('input', (e) => {
        clearTimeout(publisherTimeout);
        const keyword = e.target.value.trim();

        if (keyword.length >= 1) {
            publisherTimeout = setTimeout(() => {
                searchAndShowPublishers(keyword);
            }, 300);
        } else {
            publisherSuggestions.classList.remove('active');
        }
    });

    // クリック外しで閉じる
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-select-group')) {
            authorSuggestions.classList.remove('active');
            publisherSuggestions.classList.remove('active');
        }
    });
}

// 著者を検索して表示
async function searchAndShowAuthors(keyword) {
    const suggestions = document.getElementById('author-suggestions');

    try {
        const data = await searchAuthors(keyword);

        if (data.authors.length === 0) {
            suggestions.innerHTML = '<div class="suggestion-item no-results">著者が見つかりません</div>';
        } else {
            suggestions.innerHTML = data.authors.map(author => `
                <div class="suggestion-item" data-id="${author.id}" data-name="${escapeHtml(author.name)}">
                    ${escapeHtml(author.name)}
                </div>
            `).join('');

            // クリックイベントを追加
            suggestions.querySelectorAll('.suggestion-item:not(.no-results)').forEach(item => {
                item.addEventListener('click', () => {
                    selectAuthor(item.dataset.id, item.dataset.name);
                });
            });
        }

        suggestions.classList.add('active');
    } catch (error) {
        console.error('著者検索エラー:', error);
        suggestions.innerHTML = '<div class="suggestion-item no-results">検索エラー</div>';
        suggestions.classList.add('active');
    }
}

// 出版社を検索して表示
async function searchAndShowPublishers(keyword) {
    const suggestions = document.getElementById('publisher-suggestions');

    try {
        const data = await searchPublishers(keyword);

        if (data.publishers.length === 0) {
            suggestions.innerHTML = '<div class="suggestion-item no-results">出版社が見つかりません</div>';
        } else {
            suggestions.innerHTML = data.publishers.map(publisher => `
                <div class="suggestion-item" data-id="${publisher.id}" data-name="${escapeHtml(publisher.name)}">
                    ${escapeHtml(publisher.name)}
                </div>
            `).join('');

            // クリックイベントを追加
            suggestions.querySelectorAll('.suggestion-item:not(.no-results)').forEach(item => {
                item.addEventListener('click', () => {
                    selectPublisher(item.dataset.id, item.dataset.name);
                });
            });
        }

        suggestions.classList.add('active');
    } catch (error) {
        console.error('出版社検索エラー:', error);
        suggestions.innerHTML = '<div class="suggestion-item no-results">検索エラー</div>';
        suggestions.classList.add('active');
    }
}

// 著者を選択
function selectAuthor(id, name) {
    document.getElementById('book-author').value = id;
    document.getElementById('book-author-search').value = '';
    document.getElementById('author-suggestions').classList.remove('active');

    const selectedDiv = document.getElementById('selected-author');
    selectedDiv.innerHTML = `
        <span class="name">✓ ${name}</span>
        <button type="button" class="remove-btn" onclick="clearAuthor()">×</button>
    `;
    selectedDiv.classList.add('active');
}

// 出版社を選択
function selectPublisher(id, name) {
    document.getElementById('book-publisher').value = id;
    document.getElementById('book-publisher-search').value = '';
    document.getElementById('publisher-suggestions').classList.remove('active');

    const selectedDiv = document.getElementById('selected-publisher');
    selectedDiv.innerHTML = `
        <span class="name">✓ ${name}</span>
        <button type="button" class="remove-btn" onclick="clearPublisher()">×</button>
    `;
    selectedDiv.classList.add('active');
}

// 著者選択をクリア
window.clearAuthor = function() {
    document.getElementById('book-author').value = '';
    document.getElementById('selected-author').classList.remove('active');
}

// 出版社選択をクリア
window.clearPublisher = function() {
    document.getElementById('book-publisher').value = '';
    document.getElementById('selected-publisher').classList.remove('active');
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

    if (books.length === 0) {
        container.innerHTML = '<p class="empty-message">書籍が登録されていません</p>';
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="data-item">
            <div class="data-item-info">
                <h4>${escapeHtml(book.title)}</h4>
                <p>
                    <strong>ISBN:</strong> ${book.isbn} | 
                    <strong>著者:</strong> ${escapeHtml(book.author.name)} | 
                    <strong>出版:</strong> ${book.publication_year_month}
                </p>
            </div>
            <div class="data-item-actions">
                <button class="btn btn-small btn-secondary" onclick="editBook(${book.isbn}, '${escapeHtml(book.title)}')">
                    編集
                </button>
                <button class="btn btn-small btn-danger" onclick="deleteBook(${book.isbn})">
                    削除
                </button>
            </div>
        </div>
    `).join('');
}

// 書籍編集機能を追加
window.editBook = async function(isbn, title) {
    try {
        // 書籍詳細を取得
        const response = await fetchWithAuth(`${API_BASE_URL}/book/detail/${isbn}`);
        if (!response.ok) throw new Error('書籍情報の取得に失敗しました');

        const book = await response.json();

        // フォームに値を設定
        document.getElementById('book-mode').value = 'update';
        document.getElementById('book-isbn').value = book.isbn;
        document.getElementById('book-isbn').disabled = true; // ISBNは編集不可
        document.getElementById('book-title').value = book.title;

        // 出版年月を分割
        const [year, month] = book.publication_year_month.split('-');
        document.getElementById('book-year').value = year;
        document.getElementById('book-month').value = parseInt(month);

        // 著者を設定（APIから著者IDを取得する必要がある）
        // ここでは著者名から検索して設定
        const authorData = await searchAuthors(book.author.name);
        if (authorData.authors.length > 0) {
            const author = authorData.authors[0];
            selectAuthor(author.id, author.name);
        }

        // 出版社を設定
        const publisherData = await searchPublishers(book.publisher.name);
        if (publisherData.publishers.length > 0) {
            const publisher = publisherData.publishers[0];
            selectPublisher(publisher.id, publisher.name);
        }

        document.getElementById('book-form-container').style.display = 'block';

        // フォームまでスクロール
        document.getElementById('book-form-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        alert('書籍情報の取得に失敗しました: ' + error.message);
    }
};

window.showBookForm = function() {
    document.getElementById('book-mode').value = 'create';
    document.getElementById('book-isbn').value = '';
    document.getElementById('book-isbn').disabled = false;
    document.getElementById('book-title').value = '';
    document.getElementById('book-author').value = '';
    document.getElementById('book-publisher').value = '';
    document.getElementById('book-author-search').value = '';
    document.getElementById('book-publisher-search').value = '';
    document.getElementById('book-year').value = '';
    document.getElementById('book-month').value = '';
    document.getElementById('selected-author').classList.remove('active');
    document.getElementById('selected-publisher').classList.remove('active');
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