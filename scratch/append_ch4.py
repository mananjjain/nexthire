content = '''
# ==========================================
# CHAPTER 4: SYSTEM ANALYSIS
# ==========================================
add_h1("4. System Analysis")

add_h2("4.1 Requirements Specification")
add_p("The software requirements engineering phase establishes both the behavioral (functional) capabilities and operational quality attributes (non-functional) required of the NextHire recruitment platform.")

add_h3("Functional Requirements (FR):")
fr_table = [
    ["Req ID", "Requirement Title", "User Role", "Operational Specification", "Expected Outcome"],
    ["FR-01", "User Registration", "All Users", "Submit name, email, phone, role ('student'/'recruiter'), and password", "User created with emailVerified: false; 6-digit OTP emailed"],
    ["FR-02", "Email OTP Verification", "All Users", "Enter 6-digit cryptographic verification code sent via Nodemailer", "emailVerified set to true; verification token deleted; login unlocked"],
    ["FR-03", "Secure Authentication", "All Users", "Submit verified email and password credentials", "Stateless JWT generated and stored in secure httpOnly cookie"],
    ["FR-04", "Profile & Resume Management", "Candidate", "Edit personal info, headline, skill tags, and upload PDF resume", "Resume streamed to Cloudinary; secure HTTPS URL saved to profile"],
    ["FR-05", "Job Posting Creation", "Recruiter", "Fill job title, requirements, salary, location, jobType, and workMode", "Job saved to MongoDB, indexed, and displayed on public board"],
    ["FR-06", "Job Search & Multi-Filter", "Candidate", "Query by title keyword, filter by work mode, category, and salary tier", "Real-time filtered list of active jobs rendered with sub-200ms latency"],
    ["FR-07", "Job Application Submission", "Candidate", "Submit 1-click application attaching profile resume", "Application recorded with status 'pending'; duplicate entries prevented"],
    ["FR-08", "ATS Applicant Review", "Recruiter", "View all applicants per job, filter by status, and inspect resumes", "One-click 'View PDF' opens Cloudinary document in browser tab"],
    ["FR-09", "Application Status Decision", "Recruiter", "Update applicant status to 'accepted' (shortlisted) or 'rejected'", "Status persisted; in-app Notification created for candidate"],
    ["FR-10", "Google Meet Integration", "Recruiter", "Trigger video interview scheduling with date, time, and topic", "Google Calendar API v3 generates unique conference link (meet.google.com)"],
    ["FR-11", "Interview Invitation Dispatch", "System", "Automatically generate email invite upon interview creation", "Nodemailer dispatches email with meeting URL and calendar attachment"],
    ["FR-12", "Candidate Interview Calendar", "Candidate", "View upcoming video interviews and click to join meeting room", "Direct redirect to authenticated Google Meet room"]
]
add_table_data(fr_table)

add_h3("Non-Functional Requirements (NFR):")
nfr_table = [
    ["Req ID", "Attribute", "Quality Target", "Enforcement Mechanism"],
    ["NFR-01", "Performance & Latency", "API responses < 300ms; Client initial load < 2.0s", "MongoDB indexing, Vite tree-shaking, lightweight Express middleware"],
    ["NFR-02", "Scalability", "Support 10,000+ registered users and 1,000 concurrent requests", "Stateless JWT sessions, MongoDB connection pooling, asynchronous I/O"],
    ["NFR-03", "Data Security", "Zero exposure of sensitive credentials or unhashed passwords", "bcryptjs with 10 salt rounds, httpOnly cookies, helmet HTTP security headers"],
    ["NFR-04", "Availability & Uptime", "99.9% application and asset availability", "Cloudinary global CDN edge network, MongoDB Atlas high-availability clusters"],
    ["NFR-05", "Usability & Ergonomics", "Intuitive navigation requiring zero training; mobile responsive", "Vanilla CSS3 design system, WCAG AA color contrast, responsive Flexbox/Grid"],
    ["NFR-06", "Data Integrity", "Zero orphaned applications or duplicate submissions", "Mongoose compound unique indexes ({ job: 1, applicant: 1 }) and schema validation"],
    ["NFR-07", "Maintainability", "Modular code architecture with high cohesion and low coupling", "Strict Model-View-Controller and Route-Controller-Service separation"],
    ["NFR-08", "Portability", "Cross-platform compatibility across modern browsers and OS", "Standard HTML5/ES6+ compliance, Docker-ready Node.js runtime environment"]
]
add_table_data(nfr_table)

add_h3("System Modules Architecture:")
add_p("The NextHire application decomposes into five distinct, highly cohesive functional modules:")
modules_breakdown = [
    ["Module Name", "Primary Subsystems & Responsibilities", "Associated Controllers & Services"],
    ["1. Authentication & Security", "User registration, password hashing, email OTP verification, login, JWT cookie session management, logout, and auth state guards.", "user.controller.js, emailService.js, auth.routes.js"],
    ["2. Candidate Management", "Candidate profile builder, skill badge tagging, Cloudinary resume upload, application tracker, saved jobs list.", "candidate.controller.js, cloudinary.js, candidate.routes.js"],
    ["3. Recruiter ATS Management", "Company profile builder, job posting lifecycle, applicant pipeline review, resume inspector, and candidate decisioning.", "recruiter.controller.js, company.controller.js, recruiter.routes.js"],
    ["4. Job Discovery & Board", "Public job listings, keyword search query engine, multi-faceted filtering (category, work mode, location, salary).", "job.controller.js, job.routes.js, job-public.routes.js"],
    ["5. Interview & Notifications", "Google Meet API v3 conference link generation, interview scheduling, Nodemailer calendar invites, in-app notification pings.", "googleMeetService.js, recruiter.controller.js (createInterview), notification.model.js"]
]
add_table_data(modules_breakdown)

# 4.2 USE CASE DIAGRAM
add_h2("4.2 UML Use Case Diagram")
add_p("The Use Case Diagram defines the interactions between the primary external actors (Candidate/Student, Recruiter/Employer, and External Cloud Services) and the NextHire system boundary.")
add_image_figure("use_case_diagram.png", "Figure 4.1: NextHire - UML Use Case Diagram", width_inches=6.2)

uc_spec = [
    ["Use Case ID & Title", "Primary Actor", "Pre-Conditions", "Main Success Flow", "Post-Conditions"],
    ["UC-01: Register & Verify", "Candidate / Recruiter", "User possesses valid email address", "User fills sign-up form -> System sends 6-digit OTP -> User enters OTP -> Account activated", "User account marked emailVerified: true; login unlocked"],
    ["UC-02: Manage Resume", "Candidate", "Authenticated as student with verified email", "User selects PDF resume -> Multer buffers file -> Streamed to Cloudinary -> Profile updated", "Cloudinary secure URL saved; available for all applications"],
    ["UC-03: Post Job Opening", "Recruiter", "Authenticated as recruiter with company profile", "Recruiter enters job details, requirements, salary -> Submits form -> Stored in MongoDB", "Job immediately visible on public and candidate boards"],
    ["UC-04: Apply for Job", "Candidate", "Authenticated candidate with uploaded resume", "Candidate browses jobs -> Clicks Apply -> System checks duplicate -> Saves application record", "Application created with status 'pending'; recruiter notified"],
    ["UC-05: Review Pipeline", "Recruiter", "Recruiter has active job postings with applicants", "Recruiter opens ATS dashboard -> Inspects applicants -> Views PDF resume -> Shortlists candidate", "Application status updated to 'accepted'"],
    ["UC-06: Schedule Interview", "Recruiter & System", "Candidate shortlisted for interview round", "Recruiter picks date/time -> System calls Google Calendar API -> Google Meet link generated -> Emailed to candidate", "Interview record persisted; video conference link delivered"]
]
add_table_data(uc_spec)

# 4.3 ACTIVITY DIAGRAM
add_h2("4.3 UML Activity Diagram")
add_p("The Activity Diagram traces the end-to-end recruitment lifecycle across three concurrent operational swimlanes: Candidate Lane, Platform Lane, and Recruiter Lane.")
add_image_figure("activity_diagram.png", "Figure 4.2: NextHire - UML Activity Diagram (Application & Interview Workflow)", width_inches=6.0)
add_p("As illustrated in Figure 4.2, the workflow initiates when a Candidate discovers an opportunity and submits an application with an attached Cloudinary resume. The NextHire platform validates the payload, guards against duplicate submissions, and persists the record. The Recruiter reviews the candidate profile: if rejected, the status is updated and the workflow terminates; if shortlisted, the Recruiter schedules a video interview, prompting the Platform to query the Google Meet API and dispatch Nodemailer calendar invitations. Both stakeholders participate in the video conference, concluding with the final hiring decision.")

# 4.4 CLASS DIAGRAM
add_h2("4.4 UML Class Diagram")
add_p("The Class Diagram illustrates the structural domain models, schema attributes, methods, visibility modifiers, and associations governing the NextHire architecture.")
add_image_figure("class_diagram.png", "Figure 4.3: NextHire - UML Class Diagram (Domain Model & Associations)", width_inches=6.2)

class_assoc_data = [
    ["Source Model", "Target Model", "Relationship Type", "Multiplicity", "Description & Foreign Key Mapping"],
    ["User", "Candidate", "One-to-One Association", "1 : 1", "Candidate extends User via foreign key Candidate.userId -> User._id"],
    ["User", "Recruiter", "One-to-One Association", "1 : 1", "Recruiter extends User via foreign key Recruiter.userId -> User._id"],
    ["Company", "Recruiter", "One-to-Many Association", "1 : N", "Multiple recruiters can represent one registered hiring organization"],
    ["Recruiter", "Job", "One-to-Many Association", "1 : N", "A recruiter posts and manages multiple job vacancies (Job.created_by)"],
    ["Candidate", "Application", "One-to-Many Association", "1 : N", "A candidate submits applications across multiple job postings"],
    ["Job", "Application", "One-to-Many Association", "1 : N", "A single job opening aggregates multiple applicant submissions"],
    ["Application", "Interview", "One-to-Zero..One", "1 : 0..1", "A shortlisted application can trigger at most one active interview round"]
]
add_table_data(class_assoc_data)

# 4.5 SYSTEM FLOWCHART
add_h2("4.5 System Flowchart")
add_p("The System Flowchart depicts the algorithmic control flow and decision branching of the NextHire portal, from landing, registration, verification gates, role dispatch, to core application actions.")
add_image_figure("system_flowchart.png", "Figure 4.4: NextHire - System Flowchart", width_inches=6.0)
add_p("Figure 4.4 highlights the strict security gate: newly registered accounts attempting login without completing the 6-digit email OTP verification are intercepted with HTTP 403 Forbidden and redirected to the verification screen. Once verified, role-based routing directs candidates to the Job Discovery and Application Tracker modules, while recruiters are routed to the ATS Dashboard and Video Interview Management modules.")

# 4.6 FUNCTIONAL DECOMPOSITION DIAGRAM
add_h2("4.6 Functional Decomposition Diagram (FDD)")
add_p("The Functional Decomposition Diagram provides a top-down hierarchical breakdown of the NextHire system into 5 primary functional subsystems and 20+ granular sub-functions.")
add_image_figure("functional_decomposition.png", "Figure 4.5: NextHire - Functional Decomposition Diagram (FDD)", width_inches=6.2)

# 4.7 DATA FLOW DIAGRAMS
add_h2("4.7 Data Flow Diagrams (DFDs)")

add_h3("Context Level DFD (Level 0):")
add_p("The Context Level DFD (Figure 4.6) establishes the macro boundary of NextHire, showing data flow inputs and outputs exchanged between external entities (Candidate, Recruiter, Cloudinary, Google Meet API, Nodemailer SMTP) and the central system process 0.0.")
add_image_figure("dfd_level_0.png", "Figure 4.6: NextHire - Context Level Data Flow Diagram (DFD Level 0)", width_inches=6.0)

add_h3("First Level DFD (Level 1):")
add_p("The Level 1 DFD (Figure 4.7) decomposes process 0.0 into 5 core processes (1.0 User Auth & Verify, 2.0 Manage Profiles, 3.0 Post & Search Jobs, 4.0 Application Processing, 5.0 Interview Scheduling) and 5 primary data stores (D1 Users, D2 Profiles, D3 Jobs, D4 Applications, D5 Interviews).")
add_image_figure("dfd_level_1.png", "Figure 4.7: NextHire - First Level Data Flow Diagram (DFD Level 1)", width_inches=6.2)

add_h3("Second Level DFD (Level 2 - Application & Interview):")
add_p("The Level 2 DFD (Figure 4.8) isolates the critical path of application review and interview scheduling, detailing processes 4.1 Validate Input, 4.2 Save & Notify, 4.3 Recruiter Review, 5.1 Schedule Slot & Meet Link, and 5.2 Nodemailer Invite Dispatch.")
add_image_figure("dfd_level_2.png", "Figure 4.8: NextHire - Second Level Data Flow Diagram (DFD Level 2)", width_inches=6.0)

print("Chapter 4 completed.")
'''

with open(r"c:\Users\manan\Desktop\project\scratch\build_comprehensive_documentation.py", "a", encoding="utf-8") as f:
    f.write(content)
print("Appended Chapter 4 successfully.")
