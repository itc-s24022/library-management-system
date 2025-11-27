// APIのベースURL
export const API_BASE_URL = 'http://localhost:3000';

/**
 * 認証付きでfetchを実行
 */
export async function fetchWithAuth(url, options = {}) {
    const defaultOptions = {
        credentials: 'include', // Cookieを含める
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    };

    return fetch(url, { ...defaultOptions, ...options });
}

/**
 * 現在のユーザー情報を取得
 */
export async function getCurrentUser() {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/me`);
        if (response.ok) {
            const data = await response.json();
            return data.user;
        }
        return null;
    } catch (error) {
        console.error('ユーザー情報取得エラー:', error);
        return null;
    }
}

/**
 * ログイン
 */
export async function login(email, password) {
    const response = await fetchWithAuth(`${API_BASE_URL}/user/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || 'ログインに失敗しました');
    }

    return response.json();
}

/**
 * ユーザー登録
 */
export async function register(name, email, password) {
    const response = await fetchWithAuth(`${API_BASE_URL}/user/register`, {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || '登録に失敗しました');
    }

    return response.json();
}

/**
 * ログアウト
 */
export async function logout() {
    const response = await fetchWithAuth(`${API_BASE_URL}/user/logout`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error('ログアウトに失敗しました');
    }

    return response.json();
}

/**
 * ユーザー名を変更
 */
export async function updateUserName(name) {
    const response = await fetchWithAuth(`${API_BASE_URL}/user/name`, {
        method: 'PUT',
        body: JSON.stringify({ name }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || '名前の変更に失敗しました');
    }

    return response.json();
}

/**
 * 書籍を検索
 */
export async function searchBooks(keyword, page = 1) {
    const url = `${API_BASE_URL}/book/search?keyword=${encodeURIComponent(keyword)}&page=${page}`;

    const response = await fetchWithAuth(url);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '書籍検索に失敗しました');
    }

    return response.json();
}

/**
 * 書籍一覧を取得
 */
export async function getBooks(page = 1) {
    const url = page === 1
        ? `${API_BASE_URL}/book/list`
        : `${API_BASE_URL}/book/list/${page}`;

    const response = await fetchWithAuth(url);

    if (!response.ok) {
        throw new Error('書籍一覧の取得に失敗しました');
    }

    return response.json();
}

/**
 * 書籍詳細を取得
 */
export async function getBookDetail(isbn) {
    const response = await fetchWithAuth(`${API_BASE_URL}/book/detail/${isbn}`);

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '書籍詳細の取得に失敗しました');
    }

    return response.json();
}

/**
 * 書籍を貸出
 */
export async function rentalBook(isbn) {
    const response = await fetchWithAuth(`${API_BASE_URL}/book/rental`, {
        method: 'POST',
        body: JSON.stringify({ book_id: isbn }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '貸出に失敗しました');
    }

    return response.json();
}

/**
 * 書籍を返却
 */
export async function returnBook(rentalId) {
    const response = await fetchWithAuth(`${API_BASE_URL}/book/return`, {
        method: 'PUT',
        body: JSON.stringify({ id: rentalId }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '返却に失敗しました');
    }

    return response.json();
}

/**
 * 貸出履歴を取得
 */
export async function getRentalHistory() {
    const response = await fetchWithAuth(`${API_BASE_URL}/user/history`);

    if (!response.ok) {
        throw new Error('貸出履歴の取得に失敗しました');
    }

    return response.json();
}

/**
 * 著者を検索
 */
export async function searchAuthors(keyword) {
    const response = await fetchWithAuth(
        `${API_BASE_URL}/search/author?keyword=${encodeURIComponent(keyword)}`
    );

    if (!response.ok) {
        throw new Error('著者検索に失敗しました');
    }

    return response.json();
}

/**
 * 出版社を検索
 */
export async function searchPublishers(keyword) {
    const response = await fetchWithAuth(
        `${API_BASE_URL}/search/publisher?keyword=${encodeURIComponent(keyword)}`
    );

    if (!response.ok) {
        throw new Error('出版社検索に失敗しました');
    }

    return response.json();
}