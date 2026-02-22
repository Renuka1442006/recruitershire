 let mcqCount = 1;
        let currentRecruiter = null;
        let hiringLinks = [];

        async function initDashboard() {
            const token = getToken();
            const userType = localStorage.getItem('userType');
            
            // Check if user is logged in as recruiter
            if (!token || userType !== 'recruiter') {
                window.location.href = 'recruiter-auth.html';
                return;
            }

            try {
                const recruiterData = localStorage.getItem('currentRecruiter');
                if (recruiterData) {
                    currentRecruiter = JSON.parse(recruiterData);
                    document.getElementById('recruiterName').textContent = `Welcome, ${currentRecruiter.name}`;
                } else {
                    document.getElementById('recruiterName').textContent = 'Recruiter Dashboard';
                }
                
                await updateDashboard();
            } catch (error) {
                console.error('Failed to load dashboard:', error);
                await updateDashboard();
            }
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

            if (sectionId === 'hiring-links') {
                loadHiringLinks();
            } else if (sectionId === 'analytics') {
                loadAnalytics();
            }
        }

        async function createHiringLink() {
            const jobRole = document.getElementById('jobRole').value.trim();
            const jobDescription = document.getElementById('jobDescription').value.trim();

            if (!jobRole || !jobDescription) {
                alert('Please fill in job role and description');
                return;
            }

            // Collect MCQs
            const mcqs = [];
            const mcqCards = document.querySelectorAll('.mcq-card');

            mcqCards.forEach((card, index) => {
                const questionText = card.querySelector('.question-text').value.trim();
                const correctAnswerRadio = card.querySelector(`input[name="correctAnswer${index + 1}"]:checked`);

                if (!questionText || !correctAnswerRadio) {
                    alert(`Please complete Question ${index + 1}`);
                    return;
                }

                const options = [];
                card.querySelectorAll('.option-text').forEach((optionInput, optIdx) => {
                    options.push(optionInput.value.trim());
                });

                mcqs.push({
                    questionNumber: index + 1,
                    question: questionText,
                    options: options,
                    correctAnswerIndex: correctAnswerRadio.value.charCodeAt(0) - 65
                });
            });

            if (mcqs.length === 0) return;

            try {
                const allowResume = document.getElementById('allowResume').checked;
                await hiringLinksAPI.create(jobRole, jobDescription, mcqs, allowResume);
                
                alert('Hiring link created successfully!');
                document.getElementById('createLinkForm').reset();
                resetMCQs();
                showSection('hiring-links');
                await loadHiringLinks();
                await updateDashboard();
            } catch (error) {
                alert(error.message || 'Failed to create hiring link');
            }
        }

        function resetMCQs() {
            mcqCount = 1;
            const container = document.getElementById('mcqContainer');
            container.innerHTML = `
                <div class="mcq-card">
                    <h4>Question 1</h4>
                    <div class="form-group">
                        <label for="question1">Question Text *</label>
                        <input type="text" class="question-text" placeholder="Enter question" required>
                    </div>
                    <div class="options-container">
                        <div class="form-group">
                            <label>
                                <input type="radio" name="correctAnswer1" value="A" required>
                                Option A
                            </label>
                            <input type="text" class="option-text" placeholder="Option A" required>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="radio" name="correctAnswer1" value="B">
                                Option B
                            </label>
                            <input type="text" class="option-text" placeholder="Option B" required>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="radio" name="correctAnswer1" value="C">
                                Option C
                            </label>
                            <input type="text" class="option-text" placeholder="Option C" required>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="radio" name="correctAnswer1" value="D">
                                Option D
                            </label>
                            <input type="text" class="option-text" placeholder="Option D" required>
                        </div>
                    </div>
                </div>
            `;
        }

        async function loadHiringLinks() {
            try {
                const response = await hiringLinksAPI.getAll();
                hiringLinks = response.hiringLinks;
                const container = document.getElementById('hiringLinksList');

                if (hiringLinks.length === 0) {
                    container.innerHTML = '<p class="empty-state">No hiring links created yet. <a href="#" onclick="showSection(\'create-link\')">Create one now</a></p>';
                    return;
                }

                container.innerHTML = hiringLinks.map(link => `
                    <div class="hiring-link-card">
                        <div class="link-header">
                            <h3>${link.jobRole}</h3>
                            <span class="status-badge status-active">Active</span>
                        </div>
                        <p class="link-description">${link.jobDescription.substring(0, 100)}...</p>
                        <div class="link-stats">
                            <span>👥 ${link.totalCandidates || 0} applicants</span>
                            <span>❌ ${link.knockedOut || 0} knocked out</span>
                            <span>✓ ${link.shortlisted || 0} shortlisted</span>
                        </div>
                        <div class="link-actions">
                            <button class="btn btn-secondary" onclick="viewLinkDetails('${link._id}')">View Details</button>
                            <button class="btn btn-secondary" onclick="viewCandidates('${link._id}')">See Candidates</button>
                        </div>
                    </div>
                `).join('');
            } catch (error) {
                alert(error.message || 'Failed to load hiring links');
            }
        }

        function viewLinkDetails(linkId) {
            const link = hiringLinks.find(l => l._id === linkId);

            if (!link) return;

            document.getElementById('modalLinkTitle').textContent = link.jobRole;
            document.getElementById('modalJobDesc').textContent = link.jobDescription;
            document.getElementById('modalLinkStatus').textContent = link.active ? 'Active' : 'Inactive';
            document.getElementById('modalCandidatesApplied').textContent = link.totalCandidates || 0;
            document.getElementById('hiringLinkURL').value = `${window.location.origin}${window.location.pathname.split('/').slice(0, -1).join('/')}/apply.html?code=${link.linkCode}`;

            document.getElementById('linkModal').style.display = 'block';
        }

        function closeLinkModal() {
            document.getElementById('linkModal').style.display = 'none';
        }

        function copyLink() {
            const linkURL = document.getElementById('hiringLinkURL');
            linkURL.select();
            document.execCommand('copy');
            alert('Link copied to clipboard!');
        }

        function viewCandidates(linkId) {
            window.location.href = `candidates.html?linkId=${linkId}`;
        }

        async function updateDashboard() {
            try {
                const response = await candidatesAPI.getAnalytics();
                const { summary } = response;

                document.getElementById('totalCandidates').textContent = summary.totalCandidates;
                document.getElementById('knockoutCount').textContent = summary.knockedOut;
                document.getElementById('shortlistedCount').textContent = summary.shortlisted;
                document.getElementById('activeLinks').textContent = summary.activeLinks;

                // Fetch recent candidates for activity
                const allLinks = await hiringLinksAPI.getAll();
                let allCandidates = [];

                for (const link of allLinks.hiringLinks) {
                    try {
                        const candidates = await candidatesAPI.getByHiringLink(link._id);
                        allCandidates.push(...candidates.map(c => ({ ...c, jobRole: link.jobRole })));
                    } catch (e) {
                        // Skip if no candidates
                    }
                }

                const recentCandidates = allCandidates.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)).slice(0, 5);

                const activityList = document.getElementById('recentActivityList');
                if (recentCandidates.length === 0) {
                    activityList.innerHTML = '<p class="empty-state">No applications yet. Create a hiring link to get started!</p>';
                } else {
                    activityList.innerHTML = recentCandidates.map(candidate => `
                        <div class="activity-item">
                            <div class="activity-info">
                                <strong>${candidate.name}</strong> applied for <strong>${candidate.jobRole}</strong>
                                <span class="activity-status ${candidate.knockedOut ? 'knockout' : 'shortlisted'}">
                                    ${candidate.knockedOut ? '❌ Knocked Out' : '✓ Shortlisted'}
                                </span>
                            </div>
                            <span class="activity-time">${new Date(candidate.appliedAt).toLocaleDateString()}</span>
                        </div>
                    `).join('');
                }
            } catch (error) {
                console.error('Failed to update dashboard:', error);
            }
        }

        async function loadAnalytics() {
            try {
                const response = await candidatesAPI.getAnalytics();
                const { summary, breakdown } = response;

                document.getElementById('analyticsTotalApps').textContent = summary.totalCandidates;
                document.getElementById('analyticsKnockoutRate').textContent = summary.knockoutRate + '%';
                document.getElementById('analyticsShortlistRate').textContent = summary.shortlistRate + '%';

                const analyticsDetails = document.getElementById('analyticsDetails');
                if (breakdown.length === 0) {
                    analyticsDetails.innerHTML = '<p class="empty-state">No data available yet</p>';
                    return;
                }

                analyticsDetails.innerHTML = '<table class="analytics-table-content">';
                analyticsDetails.innerHTML += '<tr><th>Job Role</th><th>Total Apps</th><th>Shortlisted</th><th>Knocked Out</th><th>Shortlist %</th></tr>';

                breakdown.forEach(item => {
                    analyticsDetails.innerHTML += `
                        <tr>
                            <td>${item.jobRole}</td>
                            <td>${item.totalApplied}</td>
                            <td>${item.shortlisted}</td>
                            <td>${item.knockedOut}</td>
                            <td>${item.shortlistRate}%</td>
                        </tr>
                    `;
                });

                analyticsDetails.innerHTML += '</table>';
            } catch (error) {
                console.error('Failed to load analytics:', error);
            }
        }

        function logout() {
            clearToken();
            localStorage.removeItem('currentRecruiter');
            window.location.href = 'index.html';
        }

        document.addEventListener('DOMContentLoaded', () => {
            initDashboard();
            
            const addMcqBtn = document.getElementById('addMcqBtn');
            if (addMcqBtn) {
                addMcqBtn.addEventListener('click', () => {
                    mcqCount++;
                    if (mcqCount <= 5) {
                        const container = document.getElementById('mcqContainer');
                        const newMcq = document.createElement('div');
                        newMcq.className = 'mcq-card';
                        newMcq.innerHTML = `
                            <h4>Question ${mcqCount}</h4>
                            <div class="form-group">
                                <label>Question Text *</label>
                                <input type="text" class="question-text" placeholder="Enter question" required>
                            </div>
                            <div class="options-container">
                                <div class="form-group">
                                    <label>
                                        <input type="radio" name="correctAnswer${mcqCount}" value="A" required>
                                        Option A
                                    </label>
                                    <input type="text" class="option-text" placeholder="Option A" required>
                                </div>
                                <div class="form-group">
                                    <label>
                                        <input type="radio" name="correctAnswer${mcqCount}" value="B">
                                        Option B
                                    </label>
                                    <input type="text" class="option-text" placeholder="Option B" required>
                                </div>
                                <div class="form-group">
                                    <label>
                                        <input type="radio" name="correctAnswer${mcqCount}" value="C">
                                        Option C
                                    </label>
                                    <input type="text" class="option-text" placeholder="Option C" required>
                                </div>
                                <div class="form-group">
                                    <label>
                                        <input type="radio" name="correctAnswer${mcqCount}" value="D">
                                        Option D
                                    </label>
                                    <input type="text" class="option-text" placeholder="Option D" required>
                                </div>
                            </div>
                        `;
                        container.appendChild(newMcq);
                    } else {
                        alert('Maximum 5 questions allowed');
                        mcqCount--;
                    }
                });
            }
        });

        window.onclick = function(event) {
            const modal = document.getElementById('linkModal');
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        }