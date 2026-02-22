# dmless - Recruitment Platform

A professional recruitment platform built with HTML, CSS, and JavaScript for efficient hiring with intelligent MCQ screening.

## Features

✅ **Recruiter Authentication** - Sign up and login for recruiters  
✅ **Hiring Link Creation** - Create custom hiring links with job role and JD  
✅ **MCQ Screening** - 5 MCQ questions with knockout logic (one wrong answer = knockout)  
✅ **Candidate Applications** - Candidates apply through unique hiring links  
✅ **Resume Upload** - Shortlisted candidates can upload resumes  
✅ **Dashboard Analytics** - View candidate stats and performance metrics  
✅ **Candidate Management** - Filter and view all candidates with detailed info  

## Project Structure

```
dmless/
├── index.html              # Landing page
├── auth.html              # Sign up / Login page
├── dashboard.html         # Recruiter dashboard
├── apply.html            # Candidate application page
├── resume-upload.html    # Resume upload page
├── candidates.html       # Candidate management view
├── styles.css            # Global styling
├── README.md             # This file
```

## Getting Started

### For Recruiters:

1. **Start** - Open `index.html` in your browser
2. **Sign Up** - Click "Get Started" to create a recruiter account
3. **Create Hiring Link** - Go to dashboard and create a new hiring link with:
   - Job role and description
   - 5 screening MCQs with correct answers
4. **Share** - Copy the unique hiring link and share on LinkedIn, Instagram, or other channels
5. **Monitor** - View applications, knockouts, and shortlisted candidates in the dashboard

### For Candidates:

1. **Apply** - Click on the hiring link shared by recruiters
2. **Submit Info** - Fill in your personal details
3. **Take Assessment** - Answer 5 MCQ questions (wrong answer = automatic knockout)
4. **Upload Resume** - If you pass screening, upload your resume

## Key Functionality

### MCQ Knockout Logic
- Candidates must answer all MCQs correctly
- One wrong answer automatically knocks out the candidate
- Candidates who pass all MCQs are shortlisted

### Dashboard Analytics
- **Total Candidates Applied** - Overall application count
- **Knocked Out Candidates** - Candidates who failed screening
- **Shortlisted Candidates** - Candidates who passed screening
- **Active Hiring Links** - Number of active hiring links

### Candidate Data Tracking
For each candidate, recruiters can view:
- Personal information
- MCQ performance score
- Assessment answers and correct responses
- Uploaded resume (if available)
- LinkedIn profile and portfolio links

## Data Storage

All data is stored locally in browser's localStorage:
- Recruiter accounts
- Hiring links and configurations
- Candidate applications and assessment results
- Resume files (as base64)

## Browser Compatibility

- Chrome/Edge (Latest)
- Firefox (Latest)
- Safari (Latest)
- Mobile browsers (responsive design)

## File Upload Limits

- Maximum file size: 5MB
- Accepted formats: PDF, DOC, DOCX

## Tips for Best Results

1. **Create Clear MCQs** - Write questions that effectively screen candidates
2. **Test Your Link** - Use the hiring link yourself to ensure it works properly
3. **Monitor Regularly** - Check your dashboard frequently for new applications
4. **Detailed JD** - Provide comprehensive job descriptions to attract right candidates
5. **Set Correct Answers** - Carefully select the correct answer for each MCQ

## Customization

### Colors
Edit the CSS variables in `styles.css`:
```css
:root {
    --primary-color: #4CAF50;
    --secondary-color: #2196F3;
    --danger-color: #f44336;
    /* ... other colors */
}
```

### Add More MCQs
Modify the maximum question limit in `dashboard.html`:
```javascript
if (mcqCount <= 5) { // Change 5 to your desired number
```

## Notes

- This is a frontend-only demonstration
- For production use, integrate with a backend server
- Implement proper authentication and security measures
- Use a database instead of localStorage for data persistence
- Add email notifications for candidate applications
- Implement payment/subscription system if needed

## Support

For issues or suggestions, please refer to the documentation or contact support.

---

Built with ❤️ for modern recruitment  
dmless © 2026
