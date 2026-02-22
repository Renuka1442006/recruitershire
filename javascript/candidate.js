 let currentRecruiter = null;
        let currentHiringLink = null;
        let allCandidates = [];
        let candidatesForDisplay = [];
        let currentFilter = 'all';
        let currentCandidate = null;
        let hiringLinkMcqs = [];

        async function init() {
            const token = getToken();
            if (!token) {
                window.location.href = 'auth.html';
                return;
            }

            try {
                const recruiter = await authAPI.getMe();
                currentRecruiter = recruiter.recruiter;

                const urlParams = new URLSearchParams(window.location.search);
                const linkId = urlParams.get('linkId');

                if (!linkId) {
                    window.location.href = 'dashboard.html';
                    return;
                }

                await loadHiringLink(linkId);
                await loadCandidates();
            } catch (error) {
                console.error('Failed to initialize:', error);
                window.location.href = 'auth.html';
            }
        }

        async function loadHiringLink(linkId) {
            try {
                const response = await hiringLinksAPI.getById(linkId);
                currentHiringLink = response.hiringLink;
                hiringLinkMcqs = response.hiringLink.mcqs;
                document.getElementById('pageTitle').textContent = `Candidates - ${currentHiringLink.jobRole}`;
            } catch (error) {
                console.error('Failed to load hiring link:', error);
                window.location.href = 'dashboard.html';
            }
        }

        async function loadCandidates() {
            try {
                const response = await candidatesAPI.getByHiringLink(currentHiringLink._id);
                allCandidates = response;
                filterAndDisplayCandidates();
            } catch (error) {
                console.error('Failed to load candidates:', error);
            }
        }

        function filterAndDisplayCandidates() {
            const candidatesList = document.getElementById('candidatesList');
            let candidatesToShow = allCandidates;

            if (currentFilter === 'shortlisted') {
                candidatesToShow = candidatesToShow.filter(c => !c.knockedOut);
            } else if (currentFilter === 'knockout') {
                candidatesToShow = candidatesToShow.filter(c => c.knockedOut);
            }

            if (candidatesToShow.length === 0) {
                candidatesList.innerHTML = '<p class="empty-state">No candidates found in this filter.</p>';
                return;
            }

            candidatesList.innerHTML = candidatesToShow.map(candidate => `
                <div class="candidate-card" onclick="viewCandidate('${candidate._id}')">
                    <div class="candidate-header">
                        <h3>${candidate.name}</h3>
                        <span class="status-badge ${candidate.knockedOut ? 'status-knockout' : 'status-shortlisted'}">
                            ${candidate.knockedOut ? '❌ Knocked Out' : '✓ Shortlisted'}
                        </span>
                    </div>
                    <div class="candidate-meta">
                        <p><strong>Email:</strong> ${candidate.email}</p>
                        <p><strong>Experience:</strong> ${candidate.experience} years</p>
                        <p><strong>Applied:</strong> ${new Date(candidate.appliedAt).toLocaleDateString()}</p>
                        ${candidate.resumeUploaded ? '<p><strong>Resume:</strong> ✓ Uploaded</p>' : ''}
                    </div>
                    <div class="candidate-score">
                        <span class="score-badge">${candidate.correctAnswers}/${candidate.totalQuestions} MCQs Correct</span>
                    </div>
                </div>
            `).join('');
        }

        function filterCandidates(filter) {
            currentFilter = filter;
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            if (event && event.target) {
                event.target.classList.add('active');
            }
            filterAndDisplayCandidates();
        }

        async function viewCandidate(candidateId) {
            try {
                const response = await candidatesAPI.getById(candidateId);
                currentCandidate = response.candidate;
                const hiringLink = response.hiringLink;

                // Populate modal
                document.getElementById('modalCandidateName').textContent = currentCandidate.name;
                document.getElementById('modalCandidateEmail').textContent = currentCandidate.email;
                document.getElementById('modalCandidatePhone').textContent = currentCandidate.phone;
                document.getElementById('modalCandidateExp').textContent = currentCandidate.experience;
                document.getElementById('modalCandidateDate').textContent = new Date(currentCandidate.appliedAt).toLocaleDateString();

                const statusSpan = document.getElementById('modalCandidateStatus');
                if (currentCandidate.knockedOut) {
                    statusSpan.textContent = '❌ Knocked Out';
                    statusSpan.className = 'status-badge status-knockout';
                } else {
                    statusSpan.textContent = '✓ Shortlisted';
                    statusSpan.className = 'status-badge status-shortlisted';
                }

                // Assessment Score
                const scoreSection = document.getElementById('assessmentSection');
                const scoreCircle = document.getElementById('scoreCircle');
                const scoreText = document.getElementById('scoreText');
                const percentage = Math.round((currentCandidate.correctAnswers / currentCandidate.totalQuestions) * 100);

                scoreCircle.innerHTML = `<div class="score-percent">${percentage}%</div>`;
                scoreText.innerHTML = `${currentCandidate.correctAnswers} out of ${currentCandidate.totalQuestions} questions answered correctly`;
                scoreSection.style.display = 'block';

                // Answers
                const answersContent = document.getElementById('answersContent');
                let answersHTML = '';
                hiringLink.mcqs.forEach((mcq, index) => {
                    const selectedOption = mcq.options[mcq.correctAnswerIndex];
                    answersHTML += `
                        <div class="qa-item">
                            <h4>Q${index + 1}: ${mcq.question}</h4>
                            <p><strong>Correct Answer:</strong> ${selectedOption}</p>
                        </div>
                    `;
                });
                answersContent.innerHTML = answersHTML;

                // Resume Section
                const resumeSection = document.getElementById('resumeSection');
                if (currentCandidate.resumeUploaded) {
                    resumeSection.style.display = 'block';
                    document.getElementById('resumeFileName').textContent = currentCandidate.resumeFileName;
                } else {
                    resumeSection.style.display = 'none';
                }

                // Additional Info
                const additionalSection = document.getElementById('additionalSection');
                if (currentCandidate.linkedinProfile || currentCandidate.portfolioLink || currentCandidate.additionalNotes) {
                    additionalSection.style.display = 'block';
                    let additionalHTML = '';

                    if (currentCandidate.linkedinProfile) {
                        additionalHTML += `<p><strong>LinkedIn:</strong> <a href="${currentCandidate.linkedinProfile}" target="_blank">${currentCandidate.linkedinProfile}</a></p>`;
                    }
                    if (currentCandidate.portfolioLink) {
                        additionalHTML += `<p><strong>Portfolio:</strong> <a href="${currentCandidate.portfolioLink}" target="_blank">${currentCandidate.portfolioLink}</a></p>`;
                    }
                    if (currentCandidate.additionalNotes) {
                        additionalHTML += `<p><strong>Notes:</strong> ${currentCandidate.additionalNotes}</p>`;
                    }

                    document.getElementById('additionalContent').innerHTML = additionalHTML;
                } else {
                    additionalSection.style.display = 'none';
                }

                document.getElementById('candidateModal').style.display = 'block';
            } catch (error) {
                alert(error.message || 'Failed to load candidate details');
            }
        }

        function closeCandidateModal() {
            document.getElementById('candidateModal').style.display = 'none';
        }

        async function downloadResume() {
            if (!currentCandidate || !currentCandidate.resumePath) {
                alert('Resume not available');
                return;
            }

            try {
                const blob = await candidatesAPI.downloadResume(currentCandidate._id);
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = currentCandidate.resumeFileName || 'resume.pdf';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } catch (error) {
                alert(error.message || 'Failed to download resume');
            }
        }

        function logout() {
            clearToken();
            localStorage.removeItem('currentRecruiter');
            window.location.href = 'index.html';
        }

        window.onclick = function(event) {
            const modal = document.getElementById('candidateModal');
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        }

        document.addEventListener('DOMContentLoaded', init);