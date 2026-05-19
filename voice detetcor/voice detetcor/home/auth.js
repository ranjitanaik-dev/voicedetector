// Authentication functionality
document.addEventListener('DOMContentLoaded', function () {
    // Tab switching
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    // Check URL parameter for initial form
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');

    if (mode === 'signup') {
        showSignupForm();
    }

    loginTab.addEventListener('click', showLoginForm);
    signupTab.addEventListener('click', showSignupForm);

    function showLoginForm() {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
    }

    function showSignupForm() {
        signupTab.classList.add('active');
        loginTab.classList.remove('active');
        signupForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    }

    // Password toggle functionality
    const toggleButtons = document.querySelectorAll('.toggle-password');
    toggleButtons.forEach(button => {
        button.addEventListener('click', function () {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);

            if (input.type === 'password') {
                input.type = 'text';
                this.innerHTML = `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                `;
            } else {
                input.type = 'password';
                this.innerHTML = `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                `;
            }
        });
    });

    // Login form submission
    const loginFormElement = document.getElementById('loginFormElement');
    loginFormElement.addEventListener('submit', function (e) {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Validate inputs
        if (!validateEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            showError('Password must be at least 6 characters');
            return;
        }

        // Check if user exists in localStorage
        const users = JSON.parse(localStorage.getItem('voiceguard_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Store current user
            localStorage.setItem('voiceguard_current_user', JSON.stringify({
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                rememberMe: rememberMe
            }));

            showSuccess('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = './index.html';
            }, 1000);
        } else {
            showError('Invalid email or password');
        }
    });

    // Signup form submission
    const signupFormElement = document.getElementById('signupFormElement');
    signupFormElement.addEventListener('submit', function (e) {
        e.preventDefault();

        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const phone = document.getElementById('phoneNumber').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;

        // Validate inputs
        if (!firstName || !lastName) {
            showError('Please enter your full name');
            return;
        }

        if (!validateEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }

        if (!phone) {
            showError('Please enter your phone number');
            return;
        }

        if (password.length < 6) {
            showError('Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            showError('Passwords do not match');
            return;
        }

        if (!agreeTerms) {
            showError('Please agree to the Terms & Conditions');
            return;
        }

        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('voiceguard_users') || '[]');
        if (users.find(u => u.email === email)) {
            showError('An account with this email already exists');
            return;
        }

        // Create new user
        const newUser = {
            firstName,
            lastName,
            email,
            phone,
            password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('voiceguard_users', JSON.stringify(users));

        // Auto-login
        localStorage.setItem('voiceguard_current_user', JSON.stringify({
            email: newUser.email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            rememberMe: true
        }));

        showSuccess('Account created successfully! Redirecting...');
        setTimeout(() => {
            window.location.href = './index.html';
        }, 1000);
    });

    // Social login buttons - Real OAuth implementation
    const socialButtons = document.querySelectorAll('.social-btn');
    socialButtons.forEach(button => {
        button.addEventListener('click', function () {
            const isGoogle = this.classList.contains('google-btn');
            const provider = isGoogle ? 'google' : 'microsoft';
            // Point to the backend server running on port 3000
            const authUrl = `http://localhost:3000/auth/${provider}`;
            window.location.href = authUrl;
        });
    });

    // Check for login success from OAuth redirect
    if (urlParams.get('login') === 'success') {
        fetch('http://localhost:3000/auth/user', { credentials: 'include' })
            .then(response => response.json())
            .then(data => {
                if (data.authenticated && data.user) {
                    localStorage.setItem('voiceguard_current_user', JSON.stringify({
                        email: data.user.email,
                        firstName: data.user.firstName,
                        lastName: data.user.lastName,
                        provider: data.user.provider,
                        photo: data.user.photo
                    }));
                    showSuccess(`Welcome ${data.user.firstName}! Logged in with ${data.user.provider}`);
                    setTimeout(() => { window.location.href = './index.html'; }, 1500);
                }
            })
            .catch(error => console.error('Error fetching user data:', error));
    }

    // Check for OAuth errors
    if (urlParams.get('error')) {
        const error = urlParams.get('error');
        if (error === 'google_auth_failed') {
            showError('Google authentication failed. Please try again.');
        } else if (error === 'microsoft_auth_failed') {
            showError('Microsoft authentication failed. Please try again.');
        }
    }

    // Helper functions
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showError(message) {
        alert('❌ ' + message);
    }

    function showSuccess(message) {
        alert('✅ ' + message);
    }

    function showInfo(message) {
        alert('ℹ️ ' + message);
    }
});
