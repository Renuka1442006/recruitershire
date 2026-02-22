 function navigateSignup() {
            window.location.href = 'role-selection.html';
        }

        document.querySelectorAll('.btn-login').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'role-selection.html';
            });
        });

        document.querySelectorAll('.btn-signup').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'role-selection.html';
            });
        });