// Set user type as recruiter
        const USER_TYPE = 'recruiter';

        function toggleForms() {
            const signupForm = document.getElementById('signup-form');
            const signinForm = document.getElementById('signin-form');
            
            signupForm.classList.toggle('visible');
            signinForm.classList.toggle('visible');
        }

        async function handleRecruiterSignup() {
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const company = document.getElementById('signup-company').value.trim();
            const password = document.getElementById('signup-password').value;
            
            if (!name || !email || !company || !password) {
                alert('Please fill all fields');
                return;
            }

            if (password.length < 8) {
                alert('Password must be at least 8 characters');
                return;
            }

            try {
                // For demo purposes, create local recruiter
                const recruiter = {
                    id: Date.now(),
                    name,
                    email,
                    company,
                    userType: USER_TYPE
                };

                localStorage.setItem('auth_token', 'token_' + Date.now());
                localStorage.setItem('currentRecruiter', JSON.stringify(recruiter));
                localStorage.setItem('userType', USER_TYPE);

                alert('Account created successfully!');
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Error creating account: ' + error.message);
            }
        }

        async function handleRecruiterSignin() {
            const email = document.getElementById('signin-email').value.trim();
            const password = document.getElementById('signin-password').value;
            
            if (!email || !password) {
                alert('Please fill all fields');
                return;
            }

            try {
                // For demo purposes, create local login
                const recruiter = {
                    id: Date.now(),
                    email,
                    userType: USER_TYPE
                };

                localStorage.setItem('auth_token', 'token_' + Date.now());
                localStorage.setItem('currentRecruiter', JSON.stringify(recruiter));
                localStorage.setItem('userType', USER_TYPE);

                alert('Signed in successfully!');
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Error signing in: ' + error.message);
            }
        }

        // Check for URL parameters
        window.addEventListener('load', () => {
            const urlParams = new URLSearchParams(window.location.search);
            const mode = urlParams.get('mode');
            if (mode === 'signin' || mode === 'login') {
                toggleForms();
            }
        });