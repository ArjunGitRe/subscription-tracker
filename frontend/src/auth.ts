import { ApiClient, saveToken, removeToken, isAuthenticated } from './api.js';

// Login Handler
const loginForm = document.getElementById('loginForm') as HTMLFormElement;
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = (document.getElementById('email') as HTMLInputElement).value;
        const password = (document.getElementById('password') as HTMLInputElement).value;
        const errorMessage = document.getElementById('errorMessage') as HTMLDivElement;

        const response = await ApiClient.post('/auth/login', { email, password });

        if (response.error) {
            errorMessage.textContent = response.error;
            errorMessage.classList.add('show');
        } else if (response.data) {
            saveToken(response.data.token);
            window.location.href = 'dashboard.html';
        }
    });
}

// Register Handler
const registerForm = document.getElementById('registerForm') as HTMLFormElement;
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = (document.getElementById('email') as HTMLInputElement).value;
        const password = (document.getElementById('password') as HTMLInputElement).value;
        const confirmPassword = (document.getElementById('confirmPassword') as HTMLInputElement).value;
        const firstName = (document.getElementById('firstName') as HTMLInputElement).value;
        const lastName = (document.getElementById('lastName') as HTMLInputElement).value;
        const errorMessage = document.getElementById('errorMessage') as HTMLDivElement;

        if (password !== confirmPassword) {
            errorMessage.textContent = 'Passwords do not match';
            errorMessage.classList.add('show');
            return;
        }

        const response = await ApiClient.post('/auth/register', {
            email,
            password,
            firstName,
            lastName,
        });

        if (response.error) {
            errorMessage.textContent = response.error;
            errorMessage.classList.add('show');
        } else if (response.data) {
            saveToken(response.data.token);
            window.location.href = 'dashboard.html';
        }
    });
}

// Logout Handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        removeToken();
        window.location.href = 'login.html';
    });
}

// Check authentication on protected pages
if (window.location.pathname.includes('dashboard') ||
    window.location.pathname.includes('subscriptions') ||
    window.location.pathname.includes('analytics')) {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
    }
}
