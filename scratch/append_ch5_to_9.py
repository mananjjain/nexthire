content = '''
# ==========================================
# CHAPTER 5: SYSTEM DESIGN
# ==========================================
add_h1("5. System Design")

add_h2("5.1 Comprehensive Data Dictionary")
add_p("The Data Dictionary provides an exhaustive structural specification of all MongoDB NoSQL collections, field definitions, BSON data types, nullability, constraints, default values, and operational descriptions.")

# 1. User Collection
add_h3("Table 5.1: Users Collection (`users`)")
add_p("Stores base user credentials, roles, email verification status, and profile metadata.")
user_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique 12-byte BSON identifier for the user record."],
    ["firstName", "String", "Required", "None", "None", "Trimmed string representing user first name."],
    ["lastName", "String", "Required", "None", "None", "Trimmed string representing user last name."],
    ["email", "String", "Required", "Unique Index", "None", "Valid RFC 5322 email string, unique across system, lowercase."],
    ["emailVerified", "Boolean", "Required", "Indexed", "false", "Boolean flag indicating whether 6-digit OTP code was verified."],
    ["phoneNumber", "Number", "Required", "None", "None", "10-digit numeric phone contact."],
    ["experience", "Number", "Optional", "None", "0", "Total years of relevant industry experience (minimum 0)."],
    ["password", "String", "Required", "None", "None", "Cryptographic salted bcrypt hash string (60 characters)."],
    ["role", "String", "Required", "Indexed", "None", "Enum constraint: ['student', 'recruiter', 'admin']."],
    ["profile.bio", "String", "Optional", "None", "None", "Professional biographical summary text."],
    ["profile.skills", "Array<String>", "Optional", "None", "[]", "List of technical skill badges (e.g. React, Node.js, Python)."],
    ["profile.resume", "String", "Optional", "None", "None", "HTTPS URL pointing to candidate resume asset in Cloudinary."],
    ["profile.resumeOriginalName", "String", "Optional", "None", "None", "Original filename of uploaded resume document."],
    ["profile.company", "ObjectId", "Optional", "Ref -> Company", "null", "Foreign key linking recruiter to their registered company."],
    ["profile.profilePhoto", "String", "Optional", "None", "empty", "Cloudinary URL for candidate/recruiter avatar."],
    ["applications", "Array<ObjectId>", "Optional", "Ref -> Application", "[]", "Array of application IDs submitted by this candidate."],
    ["createdAt", "Date", "Required", "None", "Date.now()", "Timestamp indicating user registration time."],
    ["updatedAt", "Date", "Required", "None", "Date.now()", "Timestamp indicating last profile modification time."]
]
add_table_data(user_fields_full)

# 2. Candidate Collection
add_h3("Table 5.2: Candidates Collection (`candidates`)")
add_p("Dedicated profile record for students and job seekers.")
cand_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique identifier for candidate record."],
    ["userId", "ObjectId", "Required", "Ref -> User, Unique", "None", "Foreign key referencing the base User account."],
    ["firstName", "String", "Required", "None", "None", "Candidate first name synced from user."],
    ["lastName", "String", "Required", "None", "None", "Candidate last name synced from user."],
    ["email", "String", "Required", "Unique Index", "None", "Contact email address."],
    ["phone", "Number", "Required", "None", "None", "Contact phone number."],
    ["skills", "Array<String>", "Optional", "None", "[]", "Verified candidate skills array."],
    ["experience", "Number", "Optional", "None", "0", "Years of experience."],
    ["education", "String", "Optional", "None", "None", "Educational background, degree, or university name."],
    ["resume", "String", "Optional", "None", "None", "Direct Cloudinary URL to resume PDF file."],
    ["resumeOriginalName", "String", "Optional", "None", "None", "Uploaded file name."],
    ["applications", "Array<ObjectId>", "Optional", "Ref -> Application", "[]", "List of submitted application IDs."],
    ["savedJobs", "Array<ObjectId>", "Optional", "Ref -> Job", "[]", "Bookmarked job posting IDs."],
    ["status", "String", "Required", "Indexed", "'active'", "Enum constraint: ['active', 'hired', 'pending']."],
    ["profilePhoto", "String", "Optional", "None", "empty", "Avatar image URL."]
]
add_table_data(cand_fields_full)

# 3. Recruiter Collection
add_h3("Table 5.3: Recruiters Collection (`recruiters`)")
add_p("Profiles for enterprise hiring managers and company recruiters.")
rec_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique identifier for recruiter record."],
    ["userId", "ObjectId", "Required", "Ref -> User, Unique", "None", "Foreign key referencing the base User account."],
    ["firstName", "String", "Required", "None", "None", "Recruiter first name."],
    ["lastName", "String", "Required", "None", "None", "Recruiter last name."],
    ["email", "String", "Required", "Unique Index", "None", "Official company email."],
    ["phone", "Number", "Required", "None", "None", "Contact phone number."],
    ["company", "ObjectId", "Required", "Ref -> Company", "None", "Foreign key linking recruiter to hiring organization."],
    ["postedJobs", "Array<ObjectId>", "Optional", "Ref -> Job", "[]", "List of jobs published by this recruiter."],
    ["designation", "String", "Optional", "None", "None", "Job role/title (e.g. Senior Technical Recruiter)."],
    ["location", "String", "Optional", "None", "None", "Office location or operating region."]
]
add_table_data(rec_fields_full)

# 4. Company Collection
add_h3("Table 5.4: Companies Collection (`companies`)")
add_p("Stores hiring enterprise organization information and branding.")
comp_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique identifier for company record."],
    ["name", "String", "Required", "Unique Index", "None", "Official registered enterprise name."],
    ["description", "String", "Optional", "None", "None", "Company overview, mission, and culture details."],
    ["website", "String", "Optional", "None", "None", "Company website URL."],
    ["location", "String", "Optional", "None", "None", "Headquarters office location."],
    ["logo", "String", "Optional", "None", "None", "Cloudinary URL for company logo graphic."],
    ["userId", "ObjectId", "Required", "Ref -> User", "None", "Owner user ID who registered the company."]
]
add_table_data(comp_fields_full)

# 5. Job Collection
add_h3("Table 5.5: Jobs Collection (`jobs`)")
add_p("Stores vacancy details posted by recruiters.")
job_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique identifier for job vacancy."],
    ["title", "String", "Required", "Indexed (Text)", "None", "Role title (e.g. Full Stack Engineer)."],
    ["description", "String", "Required", "Indexed (Text)", "None", "Detailed job description and responsibilities."],
    ["requirements", "Array<String>", "Required", "None", "[]", "Prerequisite skills, frameworks, and criteria."],
    ["salary", "Number", "Required", "Indexed", "None", "Numerical compensation figure (annual/monthly)."],
    ["experienceLevel", "Number", "Required", "Indexed", "None", "Required minimum years of experience."],
    ["location", "String", "Required", "Indexed", "None", "City name, region, or 'Remote'."],
    ["jobType", "String", "Required", "Indexed", "None", "Employment type: Full-time, Part-time, Internship."],
    ["workMode", "String", "Required", "Indexed", "'On-site'", "Enum constraint: ['Remote', 'Hybrid', 'On-site']."],
    ["category", "String", "Required", "Indexed", "'Software'", "Enum: ['MNC', 'Startup', 'Marketing', 'Software', 'Analytics']."],
    ["position", "Number", "Required", "None", "1", "Number of open positions available."],
    ["company", "ObjectId", "Required", "Ref -> Company", "None", "Foreign key to Company document."],
    ["created_by", "ObjectId", "Required", "Ref -> User", "None", "Foreign key to posting Recruiter User."],
    ["applications", "Array<ObjectId>", "Optional", "Ref -> Application", "[]", "Array of received application IDs."]
]
add_table_data(job_fields_full)

# 6. Application Collection
add_h3("Table 5.6: Applications Collection (`applications`)")
add_p("Records candidate submissions to specific job vacancies.")
app_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique identifier for job application."],
    ["job", "ObjectId", "Required", "Ref -> Job, Compound", "None", "Foreign key referencing applied Job vacancy."],
    ["applicant", "ObjectId", "Required", "Ref -> User, Compound", "None", "Foreign key referencing applying candidate."],
    ["status", "String", "Required", "Indexed", "'pending'", "Enum constraint: ['pending', 'accepted', 'rejected']."],
    ["createdAt", "Date", "Required", "None", "Date.now()", "Timestamp when application was submitted."]
]
add_table_data(app_fields_full)

# 7. Interview Collection
add_h3("Table 5.7: Interviews Collection (`interviews`)")
add_p("Stores scheduled video and in-person interviews.")
int_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique identifier for interview appointment."],
    ["application", "ObjectId", "Required", "Ref -> Application", "None", "Associated candidate application record."],
    ["recruiter", "ObjectId", "Required", "Ref -> User", "None", "Foreign key referencing hosting Recruiter."],
    ["candidate", "ObjectId", "Required", "Ref -> User", "None", "Foreign key referencing interviewee Candidate."],
    ["job", "ObjectId", "Required", "Ref -> Job", "None", "Foreign key referencing associated Job."],
    ["scheduledAt", "Date", "Required", "Indexed", "None", "Scheduled interview date and start time timestamp."],
    ["type", "String", "Required", "None", "'online'", "Enum constraint: ['online', 'offline']."],
    ["meetingLink", "String", "Optional", "None", "empty", "Generated Google Meet conference URL."],
    ["location", "String", "Optional", "None", "empty", "Physical office address (for offline interviews)."],
    ["interviewer", "String", "Optional", "None", "empty", "Name or designation of interviewer."],
    ["notes", "String", "Optional", "None", "empty", "Internal assessment notes for hiring team."],
    ["status", "String", "Required", "Indexed", "'scheduled'", "Enum: ['scheduled', 'completed', 'cancelled', 'declined']."]
]
add_table_data(int_fields_full)

# 8. Notification Collection
add_h3("Table 5.8: Notifications Collection (`notifications`)")
add_p("In-app real-time activity and status alerts.")
notif_fields_full = [
    ["Field Name", "BSON Type", "Null / Req", "Key / Index", "Default", "Validation Rules & Description"],
    ["_id", "ObjectId", "Required", "Primary Key", "Auto", "Unique notification alert ID."],
    ["user", "ObjectId", "Required", "Ref -> User, Indexed", "None", "Recipient user account ID."],
    ["type", "String", "Required", "None", "None", "Notification type: ['application_status', 'interview_scheduled']."],
    ["title", "String", "Required", "None", "None", "Short title banner of the alert."],
    ["message", "String", "Required", "None", "None", "Full readable alert text content."],
    ["read", "Boolean", "Required", "None", "false", "Read/unread indicator flag."],
    ["createdAt", "Date", "Required", "None", "Date.now()", "Timestamp when notification was generated."]
]
add_table_data(notif_fields_full)

# 5.2 SCREEN LAYOUTS
add_h2("5.2 Screen Layouts & Wireframes")
add_p("The Screen Layouts section visualizes the user interface design, visual hierarchy, aesthetic theme tokens, and structural layout across both candidate and recruiter portals:")

add_h3("5.2.1 Composite Wireframes Overview")
add_p("Figure 5.1 provides a multi-panel architectural wireframe covering four essential application states: the Public Job Board, Candidate Dashboard, Recruiter ATS Dashboard, and the Google Meet Interview Scheduler modal.")
add_image_figure("screen_layouts_overview.png", "Figure 5.1: NextHire - Composite Screen Layouts & Wireframes Overview", width_inches=6.2)

add_h3("5.2.2 Candidate / Client-Side Portal Live Interface")
add_p("Figure 5.2 displays the high-fidelity user interface of the Candidate Portal. Built with deep slate and electric cyan design tokens, the interface incorporates an intuitive search bar with location and salary tier selectors ($120k+, $150k+). Job cards feature company branding logos, salary range badges, technology stack tags (Remote, React, Node.js, AWS), and 1-click 'Apply Now' buttons. The right sidebar provides live, real-time application tracking with color-coded status badges ('Interview Scheduled', 'Shortlisted', 'Application Submitted').")
add_image_figure("client_side_ui.jpg", "Figure 5.2: NextHire - Candidate / Client-Side Job Portal & Application Tracker", width_inches=6.2)

add_h3("5.2.3 Recruiter / Employer-Side Portal Live Interface")
add_p("Figure 5.3 displays the Recruiter ATS Dashboard. Designed for high operational velocity, the top row aggregates key recruitment KPIs (Active Job Postings: 8, Total Applicants: 142, Scheduled Interviews: 18, and Total Hires: 6). The Applicant Review Pipeline table presents candidate profiles with direct 'View PDF' resume inspection links, algorithmic qualification match scores (e.g. 95% Match), review statuses, and an integrated 'Schedule Google Meet' button to trigger automated video interview creation.")
add_image_figure("recruiter_side_ui.jpg", "Figure 5.3: NextHire - Recruiter / Employer ATS Dashboard & Candidate Pipeline", width_inches=6.2)

# 5.3 REPORTS
add_h2("5.3 System Reports")
add_p("NextHire generates three essential operational reports that drive hiring velocity and provide transparent auditing:")

add_h3("Report 1: Candidate Application Status Report")
add_p("Provides job seekers with a consolidated view of all historical applications, review stages, and interview dates.")
app_report_data = [
    ["Application ID", "Job Title", "Company Name", "Date Applied", "Current Status", "Interview Status"],
    ["APP-8491", "Senior Full Stack Engineer", "Google Cloud", "2026-10-18", "Accepted / Shortlisted", "Scheduled (Oct 28, 02:00 PM)"],
    ["APP-8420", "Frontend React Developer", "Spotify", "2026-10-15", "Accepted / Shortlisted", "Pending Schedule"],
    ["APP-8399", "Cloud DevOps Engineer", "Amazon AWS", "2026-10-10", "Under Review", "N/A"],
    ["APP-8210", "Backend Node.js Engineer", "Uber", "2026-10-04", "Position Filled", "Archived"]
]
add_table_data(app_report_data)

add_h3("Report 2: Recruiter Pipeline & Conversion Metrics Report")
add_p("Summarizes recruiter job postings, candidate volumes, and screening conversion rates.")
pipe_report_data = [
    ["Job Title", "Post Date", "Total Applicants", "Shortlisted", "Interviewed", "Hired", "Conversion Rate"],
    ["Senior Full Stack Engineer", "2026-10-01", "64", "12", "6", "2", "3.1%"],
    ["Frontend React Developer", "2026-10-05", "48", "9", "4", "1", "2.1%"],
    ["DevOps Cloud Architect", "2026-10-12", "30", "5", "3", "1", "3.3%"]
]
add_table_data(pipe_report_data)

add_h3("Report 3: Video Interview Schedule & Attendance Log Report")
add_p("Details upcoming Google Meet video sessions, conference links, and evaluation notes.")
int_report_data = [
    ["Interview ID", "Candidate Name", "Role", "Date & Time", "Google Meet Conference URL", "Status"],
    ["INT-901", "Emily Chen", "Senior Full Stack", "2026-10-25 14:00 IST", "https://meet.google.com/xyz-qwer-abc", "Confirmed"],
    ["INT-902", "Michael Brown", "Frontend React", "2026-10-26 15:30 IST", "https://meet.google.com/abc-uiop-xyz", "Confirmed"],
    ["INT-903", "Sarah Lee", "UI/UX Designer", "2026-10-28 11:00 IST", "https://meet.google.com/qwe-rtyu-iop", "Pending Confirmation"]
]
add_table_data(int_report_data)

# ==========================================
# CHAPTER 6: SYSTEM TESTING
# ==========================================
add_h1("6. System Testing")

add_h2("6.1 Testing Strategies")
add_p("A multi-layered quality assurance methodology was adopted to validate the stability, security, and performance of NextHire across both frontend and backend tiers:")
add_bullet("Validates isolated controller logic, password hashing algorithms, OTP generation mathematics, and Mongoose schema validation constraints.", "1. Unit Testing: ")
add_bullet("Tests data transactions across Express routes, MongoDB database operations, Cloudinary multipart uploads, and Nodemailer SMTP dispatches.", "2. Integration Testing: ")
add_bullet("Exercises the complete recruitment workflow end-to-end: Candidate Sign-up -> OTP Email Verification -> Job Search -> Application Submission -> Recruiter Review -> Google Meet Scheduling.", "3. System Testing: ")
add_bullet("Tests vulnerability vectors including expired JWT tokens, tamper-evident cookie alterations, unverified email access attempts, and NoSQL injection payloads.", "4. Security Testing: ")
add_bullet("Conducts testing across diverse browser engines (Chromium, Gecko, WebKit) and viewport resolutions (320px to 2560px) to verify usability.", "5. User Acceptance Testing (UAT): ")

add_h2("6.2 Comprehensive Test Cases Matrix")
test_matrix_data = [
    ["Test ID", "Module", "Test Scenario", "Input Conditions", "Expected Result", "Actual Result", "Status"],
    ["TC-01", "Auth", "Register user with valid data", "Valid name, email, phone, role, password", "User created with emailVerified: false; 6-digit OTP emailed", "User record created, OTP email dispatched", "PASS"],
    ["TC-02", "Auth", "Register with duplicate email", "Email already registered in system", "HTTP 400: Email already exists", "400 Bad Request returned with clear error", "PASS"],
    ["TC-03", "Auth", "Login with unverified email", "Valid credentials for unverified account", "HTTP 403 Forbidden: Verification required", "403 received, redirected to verify page", "PASS"],
    ["TC-04", "Auth", "Verify valid 6-digit OTP", "Correct OTP code within 24 hours", "HTTP 200: Email verified, token cleared", "200 received, account activated", "PASS"],
    ["TC-05", "Auth", "Submit invalid / expired OTP", "Incorrect OTP number or expired token", "HTTP 400: Invalid or expired verification code", "400 Bad Request returned", "PASS"],
    ["TC-06", "Candidate", "Upload PDF resume (2MB)", "Valid PDF file via multipart form", "Uploaded to Cloudinary; HTTPS link saved to profile", "Cloudinary URL stored in candidate document", "PASS"],
    ["TC-07", "Job Board", "Search jobs by keyword & filter", "Query: 'React', category: 'Software'", "Returns only active jobs matching criteria in <200ms", "Filtered list rendered instantly", "PASS"],
    ["TC-08", "Application", "Submit 1-click job application", "Candidate applies to active job posting", "Application created in DB, recruiter notified", "Application recorded with status 'pending'", "PASS"],
    ["TC-09", "Application", "Prevent duplicate application", "Candidate applies twice to same job", "HTTP 400: Already applied for this job", "Duplicate prevented by unique compound index", "PASS"],
    ["TC-10", "Recruiter", "Post new job vacancy", "Recruiter submits complete job form", "Job saved in DB, visible on public board", "Job published immediately", "PASS"],
    ["TC-11", "Recruiter", "Update application status", "Recruiter changes status to 'accepted'", "Status updated; notification sent to candidate", "Status changed, candidate receives in-app alert", "PASS"],
    ["TC-12", "Interview", "Schedule video interview (Google Meet)", "Recruiter selects applicant, date & time", "Google Meet link generated via API; email invite sent", "Meet link generated and Nodemailer email sent", "PASS"],
    ["TC-13", "Security", "Access recruiter route as candidate", "Candidate JWT cookie accesses /api/v1/recruiter", "HTTP 403 Forbidden: Recruiter access required", "403 Forbidden returned by role middleware", "PASS"],
    ["TC-14", "Security", "Expired JWT session", "Request sent with expired JWT cookie", "HTTP 401 Unauthorized: Session expired", "401 received, user redirected to login", "PASS"]
]
add_table_data(test_matrix_data)

# ==========================================
# CHAPTER 7: FUTURE ENHANCEMENT
# ==========================================
add_h1("7. Future Enhancement")
add_p("The modular architecture of NextHire provides a robust foundation for progressive expansion. The following strategic enhancements are slated for subsequent development phases:")

add_h3("1. AI-Powered Resume Scoring & ATS Match Engine:")
add_p("Integrate Natural Language Processing (NLP) models and vector embeddings (OpenAI / Google Gemini API) to automatically parse candidate resume PDFs, extract structured competencies, and compute cosine similarity match scores against job requirement descriptions, ranking applicants objectively.")

add_h3("2. Real-Time Chat & Candidate Messaging (WebSockets):")
add_p("Implement bi-directional real-time communication using Socket.io to allow recruiters and shortlisted candidates to exchange direct messages, share portfolio links, and resolve pre-interview inquiries without leaving the platform.")

add_h3("3. In-Browser Technical Assessments & Proctored Coding:")
add_p("Embed a Monaco-based code editor and Dockerized sandboxed code execution runner directly into the interview portal, allowing recruiters to administer live coding challenges in JavaScript, Python, Java, and C++ with automated test runner feedback.")

add_h3("4. Cross-Platform Mobile Application (React Native):")
add_p("Develop companion iOS and Android mobile applications using React Native, enabling job seekers to receive instant push notifications for interview invites and allowing recruiters to review candidate applications on mobile devices.")

add_h3("5. Multi-Tenant Enterprise Workspaces:")
add_p("Support enterprise multi-tenancy allowing large corporations to create department hierarchies (e.g. Engineering, Sales, Marketing), configure custom approval workflows, and assign granular recruiter permissions.")

# ==========================================
# CHAPTER 8: BIBLIOGRAPHY & REFERENCES
# ==========================================
add_h1("8. Bibliography & References")

add_h2("8.1 Textbooks and Technical Literature")
add_bullet("Chodorow, Kristina. 'MongoDB: The Definitive Guide - Powerful and Scalable Data Storage', 3rd Edition, O'Reilly Media, 2020.", "[1] ")
add_bullet("Banks, Alex & Porcello, Eve. 'Learning React: Modern Patterns for Developing React Applications', 2nd Edition, O'Reilly Media, 2020.", "[2] ")
add_bullet("Haverbeke, Marijn. 'Eloquent JavaScript: A Modern Introduction to Programming', 3rd Edition, No Starch Press, 2018.", "[3] ")
add_bullet("Martin, Robert C. 'Clean Architecture: A Craftsman's Guide to Software Structure and Design', Prentice Hall, 2017.", "[4] ")
add_bullet("Pressman, Roger S. & Maxim, Bruce R. 'Software Engineering: A Practitioner's Approach', 9th Edition, McGraw-Hill, 2020.", "[5] ")

add_h2("8.2 Online Documentation and API References")
add_bullet("React 18 Official Documentation: https://react.dev", "[6] ")
add_bullet("Vite Next-Generation Frontend Tooling: https://vitejs.dev", "[7] ")
add_bullet("Express.js 5 Application Framework Guide: https://expressjs.com", "[8] ")
add_bullet("Mongoose ODM Reference Guide: https://mongoosejs.com", "[9] ")
add_bullet("Cloudinary Media Upload & Streaming API: https://cloudinary.com/documentation", "[10] ")
add_bullet("Google Calendar & Google Meet REST API v3: https://developers.google.com/calendar/api", "[11] ")
add_bullet("JSON Web Token (JWT) Standard Specification (RFC 7519): https://datatracker.ietf.org/doc/html/rfc7519", "[12] ")
add_bullet("MDN Web Docs - Modern Web APIs & CSS Grid: https://developer.mozilla.org", "[13] ")

# ==========================================
# CHAPTER 9: REPORTING REPORT
# ==========================================
add_h1("9. Reporting Report")

add_h2("9.1 Project Execution Summary")
add_p("The NextHire recruitment platform was designed, engineered, tested, and documented in strict compliance with the Software Development Life Cycle (SDLC). All milestones—from initial requirements analysis to final system validation—were accomplished successfully, fulfilling all project aims and objectives.")

add_h2("9.2 Milestone Completion Checklist")
milestones_data = [
    ["Project Milestone", "Key Deliverables & Objectives", "Status", "Completion Date"],
    ["Phase 1: Inception & Feasibility", "Problem statement, feasibility study, tool evaluation", "Completed (100%)", "Week 1 - 2"],
    ["Phase 2: System Analysis", "UML Diagrams (Use Case, Activity, Class, FDD, Flowchart, DFDs)", "Completed (100%)", "Week 3 - 4"],
    ["Phase 3: Backend & Database", "Mongoose schemas, Express 5 REST API, JWT auth, Nodemailer", "Completed (100%)", "Week 5 - 7"],
    ["Phase 4: Frontend Development", "React 18, Vite 5, responsive CSS3 design system, route guards", "Completed (100%)", "Week 8 - 10"],
    ["Phase 5: Cloud Integrations", "Cloudinary resume streaming, Google Meet API integration", "Completed (100%)", "Week 11 - 12"],
    ["Phase 6: Testing & QA", "Unit testing, integration testing, security & UAT validation", "Completed (100%)", "Week 13 - 14"],
    ["Phase 7: Project Documentation", "Comprehensive Word Report (.docx) and Markdown documentation", "Completed (100%)", "Week 15"]
]
add_table_data(milestones_data)

add_h2("9.3 Internal Guide Evaluation Rubric")
add_p("Below is the formal project evaluation rubric to be signed off by the internal project guide and department committee:")

eval_rubric_data = [
    ["Evaluation Criteria", "Max Marks", "Marks Awarded", "Faculty Remarks"],
    ["1. Problem Formulation & System Study", "15", "____", "___________________________________"],
    ["2. Architectural Design & UML Modeling", "20", "____", "___________________________________"],
    ["3. Backend API & Database Implementation", "25", "____", "___________________________________"],
    ["4. Frontend UI/UX & Responsive Design", "20", "____", "___________________________________"],
    ["5. Cloud Integrations (Meet & Cloudinary)", "10", "____", "___________________________________"],
    ["6. System Testing & Final Documentation", "10", "____", "___________________________________"],
    ["Total Score", "100", "____", "___________________________________"]
]
add_table_data(eval_rubric_data)

doc.add_paragraph().paragraph_format.space_before = Pt(30)
sig_p = doc.add_paragraph()
sig_p.paragraph_format.line_spacing = 1.6
sig_p.add_run("_______________________________\t\t\t_______________________________\n")
sig_p.add_run("Internal Guide Signature\t\t\t\tHead of Department Signature\n")
sig_p.add_run("Name: ________________________\t\t\t\tName: ________________________\n")
sig_p.add_run("Date: ________________________\t\t\t\tDate: ________________________\n")

# Save primary docx
doc.save(OUTPUT_DOCX_PRIMARY)
print(f"Saved primary docx to: {OUTPUT_DOCX_PRIMARY}")

# Save client docx
doc.save(OUTPUT_DOCX_CLIENT)
print(f"Saved client template docx to: {OUTPUT_DOCX_CLIENT}")

# Save full markdown file
with open(OUTPUT_MD, "w", encoding="utf-8") as f:
    f.writelines(md_lines)
print(f"Saved complete Markdown documentation to: {OUTPUT_MD}")

print("ALL COMPREHENSIVE DOCUMENTATION COMPLETED SUCCESSFULLY!")
'''

with open(r"c:\Users\manan\Desktop\project\scratch\build_comprehensive_documentation.py", "a", encoding="utf-8") as f:
    f.write(content)
print("Appended Chapters 5 through 9 successfully.")
