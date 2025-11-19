import { login, register } from './api.js';

// タブ切り替え
const tabs = document.querySelectorAll('.auth-tab');
const forms = document.querySelectorAll('.auth-form');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;

        // タブのアクティブ状態を切り替え
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // フォームの表示を切り替え
        forms.forEach(form => {
            if (form.id === `${targetTab}-form`) {
                form.classList.add('active');
            } else {
                form.classList.remove('active');
            }
        });
    });
});

// ログインフォーム
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('login-error');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';

    const formData = new FormData(loginForm);
    const email = formData.get('email');
    const password = formData.get('password');

    try {
        await login(email, password);
        // ログイン成功 - 書籍一覧ページへリダイレクト
        window.location.href = 'books.html';
    } catch (error) {
        loginError.textContent = error.message;
    }
});

// 登録フォーム
const registerForm = document.getElementById('registerForm');
const registerError = document.getElementById('register-error');
const registerSuccess = document.getElementById('register-success');

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    registerError.textContent = '';
    registerSuccess.textContent = '';

    const formData = new FormData(registerForm);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');

    try {
        await register(name, email, password);
        registerSuccess.textContent = '登録が完了しました。ログインタブからログインしてください。';
        registerForm.reset();

        // 3秒後にログインタブに切り替え
        setTimeout(() => {
            document.querySelector('[data-tab="login"]').click();
        }, 2000);
    } catch (error) {
        registerError.textContent = error.message;
    }
});