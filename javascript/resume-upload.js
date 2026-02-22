 let selectedFile = null;
        let hiringLinkCode = null;
        let candidateEmail = null;

        function init() {
            const urlParams = new URLSearchParams(window.location.search);
            hiringLinkCode = urlParams.get('code');
            candidateEmail = urlParams.get('email');

        /*  if (!hiringLinkCode || !candidateEmail) {
                alert('Invalid resume upload link');
                window.location.href = 'index.html';
                return;
            }
            */

            setupFileUpload();
        }

        function setupFileUpload() {
            const uploadArea = document.getElementById('uploadArea');
            const resumeFile = document.getElementById('resumeFile');

            uploadArea.addEventListener('click', () => resumeFile.click());

            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#4CAF50';
                uploadArea.style.backgroundColor = '#f0f8f0';
            });

            uploadArea.addEventListener('dragleave', () => {
                uploadArea.style.borderColor = '#ddd';
                uploadArea.style.backgroundColor = '#f9f9f9';
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#ddd';
                uploadArea.style.backgroundColor = '#f9f9f9';

                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    handleFileSelect(files[0]);
                }
            });

            resumeFile.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    handleFileSelect(e.target.files[0]);
                }
            });
        }

        function handleFileSelect(file) {
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            const maxSize = 5 * 1024 * 1024; // 5MB

            if (!allowedTypes.includes(file.type)) {
                alert('Please upload a PDF or Word document');
                return;
            }

            if (file.size > maxSize) {
                alert('File size must be less than 5MB');
                return;
            }

            selectedFile = file;
            document.getElementById('uploadArea').style.display = 'none';
            document.getElementById('fileInfo').style.display = 'block';
            document.getElementById('fileName').textContent = file.name;
        }

        function removeFile() {
            selectedFile = null;
            document.getElementById('uploadArea').style.display = 'block';
            document.getElementById('fileInfo').style.display = 'none';
            document.getElementById('resumeFile').value = '';
        }

        async function submitResume() {
            if (!selectedFile) {
                alert('Please upload your resume');
                return;
            }

            try {
                const reader = new FileReader();
                reader.onload = async function(e) {
                    const resumeData = e.target.result;
                    const linkedinProfile = document.getElementById('linkedinProfile').value;
                    const portfolioLink = document.getElementById('portfolioLink').value;
                    const additionalNotes = document.getElementById('additionalNotes').value;

                    const response = await applicationsAPI.uploadResume(
                        candidateEmail,
                        hiringLinkCode,
                        linkedinProfile,
                        portfolioLink,
                        additionalNotes,
                        resumeData,
                        selectedFile.name
                    );

                    if (response.success) {
                        showSuccessMessage();
                    }
                };
                reader.readAsDataURL(selectedFile);
            } catch (error) {
                alert(error.message || 'Failed to upload resume');
            }
        }

        function skipResume() {
            window.location.href = 'index.html';
        }

        function showSuccessMessage() {
            document.querySelector('.apply-box').innerHTML = `
                <div class="success-message">
                    <div class="success-icon">✓</div>
                    <h2>Application Submitted!</h2>
                    <p>Your resume has been successfully uploaded.</p>
                    <p class="success-detail">The recruiter will review your application and get back to you soon.</p>
                    <button class="btn btn-primary" onclick="window.location.href='index.html'">Return to Home</button>
                </div>
            `;
        }

        document.addEventListener('DOMContentLoaded', init);