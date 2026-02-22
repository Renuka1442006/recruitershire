function toggleForms() {
            const signupForm = document.getElementById('signup-form');
            const signinForm = document.getElementById('signin-form');
            
            signupForm.classList.toggle('visible');
            signinForm.classList.toggle('visible');
        }

        async function handleSignup() {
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
                const response = await authAPI.signup(name, email, company, password);
                
                if (response.success) {
                    setToken(response.token);
                    localStorage.setItem('currentRecruiter', JSON.stringify(response.recruiter));
                    alert('Account created successfully!');
                    window.location.href = 'dashboard.html';
                }
            } catch (error) {
                alert(error.message || 'Signup failed');
            }
        }

        async function handleSignin() {
            const email = document.getElementById('signin-email').value.trim();
            const password = document.getElementById('signin-password').value;
            
            if (!email || !password) {
                alert('Please fill all fields');
                return;
            }

            try {
                const response = await authAPI.login(email, password);
                
                if (response.success) {
                    setToken(response.token);
                    localStorage.setItem('currentRecruiter', JSON.stringify(response.recruiter));
                    window.location.href = 'dashboard.html';
                }
            } catch (error) {
                alert(error.message || 'Login failed');
            }
        }

        // Check query parameter to decide which form to show
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('mode') === 'login') {
            toggleForms();
        }