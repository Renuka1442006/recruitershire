 let currentCandidate = null;

        function initDashboard() {
            const token = getToken();
            const userType = localStorage.getItem('userType');
            
            // Check if user is logged in as candidate
            if (!token || userType !== 'candidate') {
                window.location.href = 'candidate-auth.html';
                return;
            }

            try {
                const candidateData = localStorage.getItem('currentCandidate');
                if (candidateData) {
                    currentCandidate = JSON.parse(candidateData);
                    document.getElementById('candidateName').textContent = `Welcome, ${currentCandidate.name}`;
                    loadProfile();
                } else {
                    document.getElementById('candidateName').textContent = 'Candidate Dashboard';
                }
                
                loadApplications();
                loadAvailableJobs();
            } catch (error) {
                console.error('Failed to load dashboard:', error);
            }
        }

        function loadProfile() {
            if (currentCandidate) {
                document.getElementById('profileName').value = currentCandidate.name || '';
                document.getElementById('profileEmail').value = currentCandidate.email || '';
                document.getElementById('profilePhone').value = currentCandidate.phone || '';
                document.getElementById('profileExperience').value = currentCandidate.experience || '';
            }
        }

        async function loadApplications() {
            try {
                const applicationsList = document.getElementById('applicationsList');
                
                // For demo, show sample applications from localStorage
                const applications = JSON.parse(localStorage.getItem('candidateApplications') || '[]');
                
                if (applications.length === 0) {
                    applicationsList.innerHTML = '<p class="empty-state">No applications yet. <a href="#" onclick="showSection(\'available-jobs\')">Browse available jobs</a></p>';
                    return;
                }

                applicationsList.innerHTML = applications.map(app => `
                    <div class="application-card">
                        <h3>${app.jobRole}</h3>
                        <p><strong>Company:</strong> ${app.company || 'Unknown'}</p>
                        <p><strong>Applied:</strong> ${new Date(app.appliedDate).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> <span class="status-badge status-${app.status}">${app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span></p>
                        <p><strong>Score:</strong> ${app.score || 'Pending Review'}%</p>
                    </div>
                `).join('');
            } catch (error) {
                console.error('Failed to load applications:', error);
            }
        }

        async function loadAvailableJobs() {
            try {
                // For demo, show some sample jobs
                const hiringLinks = JSON.parse(localStorage.getItem('hiringLinks') || '[]');
                const jobsList = document.getElementById('jobsList');
                
                if (hiringLinks.length === 0) {
                    jobsList.innerHTML = '<p class="empty-state">No jobs available at the moment.</p>';
                    return;
                }

                jobsList.innerHTML = hiringLinks.map((job, index) => `
                    <div class="job-card">
                        <h3>${job.jobRole}</h3>
                        <p><strong>Company:</strong> ${job.company || 'Unknown'}</p>
                        <p>${job.jobDescription ? job.jobDescription.substring(0, 100) + '...' : 'No description'}</p>
                        <button class="btn btn-secondary" onclick="applyNow('${job.slug || index}')">Apply Now</button>
                    </div>
                `).join('');
            } catch (error) {
                console.error('Failed to load jobs:', error);
            }
        }

        function applyNow(jobSlug) {
            window.location.href = `apply.html?slug=${jobSlug}`;
        }

        function showSection(sectionId) {
            // Hide all sections
            document.querySelectorAll('.content-section').forEach(section => {
                section.classList.remove('visible');
            });

            // Remove active from all menu items
            document.querySelectorAll('.menu-item').forEach(item => {
                item.classList.remove('active');
            });

            // Show selected section
            document.getElementById(sectionId).classList.add('visible');

            // Add active to clicked menu item
            if (event && event.target) {
                event.target.closest('.menu-item').classList.add('active');
            }
        }

        function logout() {
            clearToken();
            localStorage.removeItem('currentCandidate');
            localStorage.removeItem('userType');
            window.location.href = 'index.html';
        }

        document.addEventListener('DOMContentLoaded', () => {
            initDashboard();
        });