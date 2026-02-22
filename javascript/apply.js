 let hiringLink = null;
        let currentQuestionIndex = 0;
        let candidateData = {};
        let answers = {};

        function getHiringLinkCode() {
            const urlParams = new URLSearchParams(window.location.search);
            return urlParams.get('code');
        }

        async function loadHiringLink() {
            const code = getHiringLinkCode();
           /* if (!code) {
                alert('No hiring link found');
                return;
            }
                */
               if (!code) {
        showSection('candidateInfoSection');
        return;
    }


            try {
                const response = await hiringLinksAPI.getByCode(code);
                if (!response.success) {
                    alert('This hiring link is invalid or expired');
                    return;
                }

                hiringLink = response.hiringLink;
                // Load MCQs separately using the getByCode endpoint 
                // Note: We need the full details, so let's fetch via public endpoint
                document.getElementById('jobRole').textContent = hiringLink.jobRole;
                document.getElementById('jobDesc').textContent = hiringLink.jobDescription;
                
                // Fetch full link details
                const linkResponse = await applicationsAPI.getByLinkCode(code);
               if (linkResponse.success) {
                    document.getElementById('totalQuestions').textContent = '5'; // Default MCQ count
                }
            } catch (error) {
                alert(error.message || 'Failed to load hiring link');
                window.location.href = 'index.html';
            }
        }

        function startApplication() {
            showSection('candidateInfoSection');
        }

        function backToJobDetails() {
            showSection('jobDetailsSection');
        }

        async function proceedToMCQ() {
            const name = document.getElementById('candidateName').value.trim();
            const email = document.getElementById('candidateEmail').value.trim();
            const phone = document.getElementById('candidatePhone').value.trim();
            const experience = document.getElementById('candidateExperience').value;

            if (!name || !email || !phone || !experience) {
                alert('Please fill all fields');
                return;
            }

            candidateData = { name, email, phone, experience: parseInt(experience) };
            
            // Fetch hiring link with MCQs
            try {
                const code = getHiringLinkCode();
                const response = await fetch(`http://localhost:5000/api/hiring-links/public/${code}`);
                const data = await response.json();
                
                if (data.success) {
                    hiringLink = data.hiringLink;
                    // Fetch full details if needed
                    const fullLink = await applicationsAPI.getByLinkCode(code);
                    
                    loadMCQs();
                    showSection('mcqSection');
                }
            } catch (error) {
                alert('Failed to load MCQs');
            }
        }

        function backToCandidateInfo() {
            showSection('candidateInfoSection');
        }

        function loadMCQs() {
            const container = document.getElementById('mcqContainer');
            const question = hiringLink.mcqs[currentQuestionIndex];
            const userAnswer = answers[currentQuestionIndex];

            // Check if this question has been answered
            const isAnswered = userAnswer !== undefined;
            const isCorrect = isAnswered && userAnswer === question.correctAnswerIndex;

            container.innerHTML = `
                <div class="mcq-question">
                    <h3>${question.question}</h3>
                    <div id="optionsContainer" class="options-list">
                        ${question.options.map((option, idx) => {
                            let className = 'option-label';
                            let disabledAttr = '';
                            let checkedAttr = userAnswer === idx ? 'checked' : '';
                            
                            if (isAnswered) {
                                if (idx === question.correctAnswerIndex) {
                                    className += ' correct-answer';
                                } else if (idx === userAnswer && !isCorrect) {
                                    className += ' incorrect-answer';
                                }
                                disabledAttr = 'disabled';
                            }
                            
                            return `
                                <label class="${className}">
                                    <input type="radio" name="answer" value="${idx}" onchange="recordAnswer(${idx})" ${checkedAttr} ${disabledAttr}>
                                    <span class="option-text">${option}</span>
                                </label>
                            `;
                        }).join('')}
                    </div>
                    ${isAnswered ? `
                        <div class="answer-feedback ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}">
                            ${isCorrect ? '✓ Correct! Proceeding to next question...' : '✗ Incorrect answer! You have been knocked out.'}
                        </div>
                    ` : ''}
                </div>
            `;

            updateMCQNavigation();
        }

        function recordAnswer(optionIndex) {
            answers[currentQuestionIndex] = optionIndex;
            const question = hiringLink.mcqs[currentQuestionIndex];
            const isCorrect = optionIndex === question.correctAnswerIndex;
            
            if (!isCorrect) {
                // Candidate answered wrong - show feedback and knockout
                loadMCQs();
                setTimeout(() => {
                    showKnockoutResult();
                }, 2000);
            } else {
                // Correct answer - show feedback and auto-proceed
                loadMCQs();
                setTimeout(() => {
                    if (currentQuestionIndex < hiringLink.mcqs.length - 1) {
                        nextQuestion();
                    } else {
                        // All answers are correct, show success
                        loadMCQs();
                    }
                }, 2000);
            }
        }

        function updateMCQNavigation() {
            const totalQuestions = hiringLink.mcqs.length;
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');
            const submitBtn = document.getElementById('submitBtn');

            document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;

            // Disable all navigation - auto-proceed on correct answer
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'none';

            // Show submit button only after all questions answered correctly
            if (currentQuestionIndex === totalQuestions - 1 && answers[currentQuestionIndex] !== undefined) {
                const question = hiringLink.mcqs[currentQuestionIndex];
                if (answers[currentQuestionIndex] === question.correctAnswerIndex) {
                    submitBtn.style.display = 'inline-block';
                }
            }
        }

        function showKnockoutResult() {
            const resultContent = document.getElementById('resultContent');
            resultContent.innerHTML = `
                <div class="result-card result-knockout">
                    <div class="result-icon">❌</div>
                    <h2>Thank You, ${candidateData.name}!</h2>
                    <p class="result-message">We appreciate your interest in the ${hiringLink.jobRole} position.</p>
                    <p class="result-detail">Unfortunately, you haven't qualified for the next round of the assessment. We encourage you to apply for other open positions in the future.</p>
                    <button class="btn btn-primary" onclick="finishApplication()">Close</button>
                </div>
            `;
            showSection('resultSection');
        }

        function nextQuestion() {
            if (currentQuestionIndex < hiringLink.mcqs.length - 1) {
                currentQuestionIndex++;
                loadMCQs();
            }
        }

        function previousQuestion() {
            // Navigation disabled with knockout logic
        }

        async function submitAssessment() {
            const totalQuestions = hiringLink.mcqs.length;

            // Check if all questions answered
            for (let i = 0; i < totalQuestions; i++) {
                if (answers[i] === undefined) {
                    alert('Please answer all questions');
                    return;
                }
            }

            // Verify all answers are correct before submitting
            let allCorrect = true;
            for (let i = 0; i < totalQuestions; i++) {
                if (answers[i] !== hiringLink.mcqs[i].correctAnswerIndex) {
                    allCorrect = false;
                    break;
                }
            }

            if (!allCorrect) {
                alert('All answers must be correct to proceed');
                return;
            }

            try {
                const code = getHiringLinkCode();
                const response = await applicationsAPI.submit(
                    code,
                    candidateData.name,
                    candidateData.email,
                    candidateData.phone,
                    candidateData.experience,
                    Object.values(answers)
                );

                if (response.success) {
                    showSuccessResult();
                }
            } catch (error) {
                alert(error.message || 'Failed to submit assessment');
            }
        }

        function showSuccessResult() {
            const resultContent = document.getElementById('resultContent');
            resultContent.innerHTML = `
                <div class="result-card result-success">
                    <div class="result-icon">✓</div>
                    <h2>Congratulations, ${candidateData.name}!</h2>
                    <p class="result-message">You've passed the initial screening!</p>
                    <p class="result-detail">Please upload your resume to complete your application for the ${hiringLink.jobRole} position.</p>
                    <button class="btn btn-primary" onclick="proceedToResumeUpload()">Upload Resume</button>
                </div>
            `;
            showSection('resultSection');
        }

        function proceedToResumeUpload() {
            window.location.href = `resume-upload.html?code=${getHiringLinkCode()}&email=${encodeURIComponent(candidateData.email)}`;
        }

        function finishApplication() {
            window.location.href = 'index.html';
        }

        function showSection(sectionId) {
            document.querySelectorAll('.apply-section').forEach(section => {
                section.classList.remove('visible');
            });
            document.getElementById(sectionId).classList.add('visible');
        }

        document.addEventListener('DOMContentLoaded', loadHiringLink);