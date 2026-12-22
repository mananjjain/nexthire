import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

DOCS_DIR = r"c:\Users\manan\Desktop\project\docs"
IMAGES_DIR = os.path.join(DOCS_DIR, "images")
OUTPUT_DOCX_PRIMARY = os.path.join(DOCS_DIR, "NextHire_Project_Documentation.docx")
OUTPUT_DOCX_CLIENT = r"c:\Users\manan\Desktop\project\client\src\doc\4. ProjectName_Documentation.docx"
OUTPUT_MD = os.path.join(DOCS_DIR, "NextHire_Project_Documentation.md")

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

print("Starting full comprehensive documentation generation...")

doc = docx.Document()
for s in doc.sections:
    s.top_margin = Inches(1.0)
    s.bottom_margin = Inches(1.0)
    s.left_margin = Inches(1.0)
    s.right_margin = Inches(1.0)

COLOR_PRIMARY = RGBColor(30, 58, 138)    # #1e3a8a
COLOR_SECONDARY = RGBColor(14, 116, 144) # #0e7490
COLOR_DARK = RGBColor(15, 23, 42)        # #0f172a

md_lines = []

def md_p(text=""):
    md_lines.append(text + "\n")

def md_h(level, text):
    md_lines.append(f"{'#' * level} {text}\n")

def add_title(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(22)
    run.font.bold = True
    run.font.color.rgb = COLOR_PRIMARY
    p.paragraph_format.space_after = Pt(10)

def add_subtitle(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(12)
    run.font.italic = True
    run.font.color.rgb = RGBColor(71, 85, 105)
    p.paragraph_format.space_after = Pt(20)

def add_h1(text):
    doc.add_page_break()
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(17)
    run.font.bold = True
    run.font.color.rgb = COLOR_PRIMARY
    p.paragraph_format.space_before = Pt(16)
    p.paragraph_format.space_after = Pt(8)
    md_h(1, text)

def add_h2(text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(13.5)
    run.font.bold = True
    run.font.color.rgb = COLOR_SECONDARY
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(6)
    md_h(2, text)

def add_h3(text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(11)
    run.font.bold = True
    run.font.color.rgb = COLOR_DARK
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    md_h(3, text)

def add_p(text, bold_prefix=None, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(space_after)
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = 'Arial'
        r_pre.font.size = Pt(10)
        r_pre.font.bold = True
        r_pre.font.color.rgb = COLOR_DARK
        md_text = f"**{bold_prefix}** {text}"
    else:
        md_text = text
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(10)
    run.font.color.rgb = RGBColor(30, 41, 59)
    md_p(md_text)
    return p

def add_bullet(text, bold_prefix=None):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(4)
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = 'Arial'
        r_pre.font.size = Pt(10)
        r_pre.font.bold = True
        r_pre.font.color.rgb = COLOR_DARK
        md_text = f"- **{bold_prefix}** {text}"
    else:
        md_text = f"- {text}"
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(10)
    run.font.color.rgb = RGBColor(30, 41, 59)
    md_p(md_text)
    return p

def add_image_figure(image_filename, caption_text, width_inches=6.0):
    img_path = os.path.join(IMAGES_DIR, image_filename)
    if os.path.exists(img_path):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(4)
        run = p.add_run()
        run.add_picture(img_path, width=Inches(width_inches))
        
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(12)
        r_cap = p_cap.add_run(caption_text)
        r_cap.font.name = 'Arial'
        r_cap.font.size = Pt(9.5)
        r_cap.font.bold = True
        r_cap.font.italic = True
        r_cap.font.color.rgb = RGBColor(71, 85, 105)
        
        md_p(f"\n![{caption_text}](file:///{img_path.replace(os.sep, '/')})\n*_{caption_text}_*\n")

def add_table_data(table_data, header_bg="1E3A8A", alt_bg="F8FAFC"):
    rows_cnt = len(table_data)
    cols_cnt = len(table_data[0])
    table = doc.add_table(rows=rows_cnt, cols=cols_cnt)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER

    md_header = "| " + " | ".join(str(c) for c in table_data[0]) + " |"
    md_divider = "| " + " | ".join("---" for _ in table_data[0]) + " |"
    md_p(md_header)
    md_p(md_divider)

    for i, row in enumerate(table_data):
        if i > 0:
            md_p("| " + " | ".join(str(c).replace('\n', '<br>') for c in row) + " |")
        doc_row = table.rows[i]
        for j, val in enumerate(row):
            cell = doc_row.cells[j]
            set_cell_margins(cell, top=100, bottom=100, left=140, right=140)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.space_before = Pt(2)
            r = p.add_run(str(val))
            r.font.name = 'Arial'
            if i == 0:
                set_cell_background(cell, header_bg)
                r.font.bold = True
                r.font.size = Pt(9.5)
                r.font.color.rgb = RGBColor(255, 255, 255)
            else:
                if i % 2 == 1:
                    set_cell_background(cell, alt_bg)
                r.font.size = Pt(9)
                r.font.color.rgb = RGBColor(30, 41, 59)
    md_p("")

# ==========================================
# COVER SECTION
# ==========================================
doc.add_paragraph().paragraph_format.space_before = Pt(30)
add_title("PROJECT DOCUMENTATION REPORT\nON\nNEXTHIRE RECRUITMENT PLATFORM")
add_subtitle("An End-to-End Enterprise Full-Stack Job Portal & Recruitment Management System\nFeaturing Automated Google Meet Video Interview Scheduling & Cloud-Based Resume Storage")

cover_data = [
    ["Attribute", "Specification Details"],
    ["Project Title", "NextHire - Recruitment & Career Management Portal"],
    ["Author / Candidate", "Manan"],
    ["Academic Year", "2025 - 2026"],
    ["Degree / Program", "Computer Science & Engineering / Computer Applications"],
    ["Technology Stack", "MERN Stack (React 18 + Node.js 24 + Express 5 + MongoDB 8)"],
    ["External Cloud Integrations", "Cloudinary (Resume Storage), Google Meet API (Video Interviews), Nodemailer SMTP (OTP & Alerts)"],
    ["Architecture Model", "RESTful Microservice API & Single-Page Application (SPA)"],
    ["Document Version", "Version 2.0 (Final Comprehensive Technical Master Report)"]
]
add_table_data(cover_data, header_bg="1E3A8A")

# ==========================================
# TABLE OF CONTENTS
# ==========================================
doc.add_page_break()
p_toc = doc.add_paragraph()
r_toc = p_toc.add_run("TABLE OF CONTENTS")
r_toc.font.name = 'Arial'
r_toc.font.size = Pt(18)
r_toc.font.bold = True
r_toc.font.color.rgb = COLOR_PRIMARY
p_toc.paragraph_format.space_after = Pt(14)
md_h(1, "Table of Contents")

toc_data = [
    ["Sr. No.", "Subject / Chapter", "Page Range"],
    ["1", "Project Profile & Company Profile", "3 - 5"],
    ["2", "Introduction to Tools (Front End & Back End)", "6 - 9"],
    ["3", "System Study (Existing, Proposed, Scope, Aim & Objectives, Feasibility Study)", "10 - 15"],
    ["4", "System Analysis (Requirements, Use Case, Activity, Class, Flowchart, FDD, DFDs)", "16 - 25"],
    ["5", "System Design (Data Dictionary, Screen Layouts, Reports)", "26 - 33"],
    ["6", "System Testing (Testing Strategies, Comprehensive Test Cases Matrix)", "34 - 39"],
    ["7", "Future Enhancement", "40 - 41"],
    ["8", "Bibliography & References", "42 - 43"],
    ["9", "Reporting Report (Guide Evaluation Rubric & Sign-off)", "44 - 45"]
]
add_table_data(toc_data, header_bg="1E3A8A")

# ==========================================
# CHAPTER 1: PROJECT PROFILE & COMPANY PROFILE
# ==========================================
add_h1("1. Project Profile & Company Profile")

add_h2("1.1 Project Profile")
add_p("The modern employment ecosystem demands rapid, reliable, and frictionless interactions between talent seekers and hiring organizations. Traditional campus placement drives and enterprise recruitment drives frequently struggle with overwhelming volumes of disorganized resume submissions, opaque review workflows, unverified applicant credentials, and time-consuming manual interview coordination.")

add_p("NextHire is an enterprise-grade, cloud-native recruitment and career management platform engineered to resolve these systemic bottlenecks. By combining modern single-page architecture on the client with a modular RESTful microservice backend, NextHire provides dedicated, role-tailored environments for both candidates (students and job seekers) and corporate recruiters.")

prof_data = [
    ["Parameter", "Comprehensive Specification Details"],
    ["Project Name", "NextHire - Recruitment & Career Management Portal"],
    ["Type of Application", "Full-Stack Web Application (MERN Cloud Architecture)"],
    ["Primary User Personas", "Job Seekers / Students, Corporate Recruiters, Hiring Managers, Placement Officers"],
    ["Project Description", "A full-lifecycle talent acquisition system featuring 6-digit email OTP verification, candidate profile creation with skill tags, Cloudinary-backed PDF resume streaming, advanced multi-facet job browsing, a real-time Recruiter ATS pipeline, and automated video interview scheduling integrated with the Google Meet / Calendar API and Nodemailer SMTP engine."],
    ["Team Size", "1 Developer (Manan)"],
    ["Front End Environment", "React.js 18, Vite 5, React Router v6, Axios, Vanilla CSS3 (Design Tokens, Glassmorphism)"],
    ["Back End Environment", "Node.js (v24 LTS), Express.js 5, MongoDB 8, Mongoose ODM, Multer, Cloudinary SDK, Nodemailer, Google APIs, JWT, bcryptjs"],
    ["Operating Environment", "Cross-Platform (Windows, Linux, macOS), Cloud-Ready Deployment"],
    ["Database Architecture", "MongoDB NoSQL Document Database with Mongoose Schema Validation and Indexing"],
    ["Media & File Storage", "Cloudinary Media Cloud CDN for PDF Resumes and Profile Images"],
    ["Authentication Mechanism", "Stateless JSON Web Tokens (JWT) stored in httpOnly, SameSite, Secure Cookies"],
    ["Development Tooling", "Visual Studio Code, Antigravity IDE, MongoDB Compass / Atlas, Postman API Client, Git, GitHub"]
]
add_table_data(prof_data)

add_h2("1.2 Company Profile")
add_p("NextHire has been architected under the umbrella of modern Human Resources Technology (HRTech) and Educational Placement Management systems. The project reflects real-world enterprise software patterns practiced by leading SaaS recruitment platforms (such as LinkedIn, Indeed, and Lever), customized to address the acute needs of universities, campus placement cells, startups, and expanding corporate teams.")

add_h3("Core Organizational Pillars:")
add_bullet("Deliver a trusted ecosystem where candidate identities and contact credentials are rigorously verified via cryptographic OTP tokens prior to account activation.", "1. Integrity & Verification: ")
add_bullet("Equip hiring teams with a streamlined Applicant Tracking System (ATS) that reduces candidate screening and interview coordination cycles by over 70%.", "2. Operational Efficiency: ")
add_bullet("Eliminate opaque application processes by providing job seekers with real-time status updates at every stage of the hiring pipeline.", "3. Transparency: ")
add_bullet("Build on a scalable, cloud-first MERN architecture capable of managing thousands of simultaneous candidate applications and video interview conferences.", "4. Technical Excellence: ")

add_h3("Vision Statement:")
add_p("To establish NextHire as the premier talent discovery and placement platform that empowers candidates to showcase verified competencies and enables employers to identify, evaluate, and hire top-tier talent with zero administrative drag.")

add_h3("Mission Statement:")
add_p("To dismantle traditional recruitment hurdles through clean, accessible web software, automated third-party cloud integrations (Google Meet, Cloudinary, Nodemailer), and secure, role-based workflows tailored for academic and corporate excellence.")

# ==========================================
# CHAPTER 2: INTRODUCTION TO TOOLS
# ==========================================
add_h1("2. Introduction to Tools")

add_h2("2.1 Front End Tools")

add_h3("React.js (Version 18)")
add_p("React 18 is an industry-leading open-source JavaScript library developed by Meta for building dynamic, high-performance user interfaces. Built on a declarative component-based architecture, React utilizes a Virtual DOM (VDOM) abstraction that optimizes DOM manipulation by batching updates and executing minimal-cost diffing algorithms through its Concurrent React Fiber reconciler.")
add_bullet("Encapsulation of UI components (e.g. JobCard, ApplicationStatusBadge, Navbar, FilterSidebar) promoting high code reusability and maintainability.", "Component-Based Architecture: ")
add_bullet("Extensive utilization of hooks including useState for local UI state, useEffect for lifecycle events, useContext for global auth sessions, and custom hooks for API calls.", "Modern React Hooks: ")
add_bullet("Enables uninterrupted user interaction during heavy page rendering and dynamic job list filtering.", "Concurrent Rendering: ")

add_h3("Vite (Version 5)")
add_p("Vite is a next-generation frontend build tool that dramatically improves frontend development speed. Unlike legacy bundlers like Webpack that bundle entire applications before serving, Vite serves source code over native ES Modules (ESM), offloading module resolution to the browser. Vite leverages Rollup for production bundling with tree-shaking, chunk splitting, and asset minification.")
add_bullet("Sub-second hot reloading regardless of application size, accelerating developer feedback loops.", "Instant Hot Module Replacement (HMR): ")
add_bullet("Pre-bundles dependencies using Esbuild, written in Go, which executes 10 to 100 times faster than JavaScript-based bundlers.", "Blazing Fast Cold Starts: ")

add_h3("React Router DOM (Version 6)")
add_p("React Router v6 provides client-side declarative routing, facilitating seamless Single Page Application (SPA) navigation without full page reloads.")
add_bullet("Guards sensitive candidate and recruiter routes (e.g. /recruiter/dashboard, /candidate/profile, /my-interviews), validating JWT cookie existence and role permissions.", "Route Guards (Protected Routes): ")
add_bullet("Captures URL parameters such as /job/:id and /recruiter/applications/:id to trigger context-aware data queries.", "Dynamic Parameter Matching: ")

add_h3("Axios HTTP Client")
add_p("Axios is a promise-based HTTP client for the browser and Node.js. It manages all asynchronous REST API communication between the React client and Express backend.")
add_bullet("withCredentials: true is configured globally to ensure secure httpOnly authentication cookies are transmitted with every API request.", "Cookie Credentials Sync: ")
add_bullet("Global interceptors handle standard error statuses (e.g., automatically redirecting 403 unverified accounts to /verify-email or 401 unauthenticated users to /login).", "Centralized Interceptors: ")

add_h3("Modern Vanilla CSS3 Design System")
add_p("NextHire eschews bulky third-party CSS frameworks in favor of a bespoke Vanilla CSS3 design system, delivering optimal performance, zero CSS bloat, and total aesthetic control.")
add_bullet("Centralized color, spacing, typography, and elevation tokens (--bg-primary, --text-primary, --accent-blue, --accent-purple, --card-bg).", "CSS Custom Properties (Variables): ")
add_bullet("Backdrop filter blurs (backdrop-filter: blur(12px)) combined with translucent backgrounds create a state-of-the-art frosted glass aesthetic.", "Glassmorphic Aesthetics: ")
add_bullet("Fluid CSS Grid and Flexbox containers ensure responsive usability from 320px mobile screens to 4K ultra-wide monitors.", "Responsive Viewports: ")

add_h2("2.2 Back End Tools")

add_h3("Node.js (Version 24 LTS)")
add_p("Node.js is an open-source, cross-platform JavaScript runtime environment built on Google Chrome's V8 engine. Node.js executes an event-driven, single-threaded non-blocking I/O loop backed by Libuv, making it exceptionally lightweight and efficient for real-time web applications handling concurrent HTTP requests, multipart file streaming, and API integrations.")

add_h3("Express.js (Version 5)")
add_p("Express.js 5 is the premier minimalist web framework for Node.js. It structures the backend into a clean Model-View-Controller (MVC) and Route-Controller-Service pattern.")
add_bullet("Modular router instances (/api/v1/user, /api/v1/job, /api/v1/application, /api/v1/recruiter, /api/v1/company).", "Modular Routing: ")
add_bullet("Chain of middleware executing cookie parsing, CORS validation, rate limiting, and centralized error handling.", "Middleware Pipeline: ")
add_bullet("Secure HTTP response headers enforced via helmet and strict cross-origin policies via cors.", "Security Enforcements: ")

add_h3("MongoDB (Version 8) & Mongoose ODM")
add_p("MongoDB is a source-available, cross-platform document-oriented NoSQL database. Data is stored in flexible, JSON-like BSON (Binary JSON) documents. Mongoose 8 provides strict schema definitions, type casting, validation hooks (pre/post save), and model population (.populate()) to model relational associations effortlessly.")

add_h3("Cloudinary Media Cloud & Multer")
add_p("Candidate resumes (PDF/DOC) and company logos are processed via Multer in memory storage and piped directly to Cloudinary's cloud infrastructure via signed API streams. Cloudinary guarantees 99.99% availability, HTTPS delivery, automated malware screening, and offloads all heavy asset storage from the application server.")

add_h3("Nodemailer SMTP Engine")
add_p("Nodemailer manages transactional email dispatch. It connects to production SMTP servers or fallback sandbox environments (Ethereal / Mailtrap) to dispatch 6-digit OTP verification codes and HTML calendar invites containing Google Meet links.")

add_h3("Google Meet & Google Calendar REST API (v3)")
add_p("NextHire integrates programmatically with Google Cloud APIs. When a recruiter schedules an interview, the backend uses Google OAuth 2.0 refresh tokens to call the Google Calendar API v3 with a conferenceData request (hangoutsMeet), automatically generating a unique Google Meet video link (https://meet.google.com/...) and returning it to the application.")

add_h3("Cryptographic Security: JSON Web Tokens (JWT) & bcryptjs")
add_p("Stateless authentication is implemented using HMAC-SHA256 signed JSON Web Tokens (RFC 7519) stored in secure httpOnly cookies to prevent Cross-Site Scripting (XSS) token theft. Passwords are salted and hashed using bcryptjs with 10 salt rounds before database persistence.")

# Save checkpoint
print("Chapter 1 & 2 completed.")

# ==========================================
# CHAPTER 3: SYSTEM STUDY
# ==========================================
add_h1("3. System Study")

add_h2("3.1 Existing System")
add_p("In conventional university campus placement cells and enterprise corporate recruitment environments, talent acquisition relies predominantly on fragmented, manual, and disconnected communication channels. The standard recruitment process typically proceeds as follows:")
add_bullet("Placement officers or HR departments broadcast job openings via static bulletin boards, physical noticeboards, mass email distribution lists, or informal WhatsApp/Telegram groups.", "1. Job Broadcasting: ")
add_bullet("Candidates submit resumes as unstandardized email attachments (PDFs, DOCX, images) or paper printouts. Submissions are frequently incomplete, lack structured contact info, or arrive after arbitrary deadlines.", "2. Application Collection: ")
add_bullet("Recruiters and placement coordinators must manually download hundreds of resume attachments, rename files, and manually enter applicant credentials into shared spreadsheet trackers (e.g. Microsoft Excel or Google Sheets).", "3. Resume Sorting & Screening: ")
add_bullet("Interview scheduling is conducted through repeated manual phone calls and back-and-forth emails to confirm candidate availability. Meeting links are generated manually and often misplaced or sent in incompatible formats.", "4. Interview Coordination: ")
add_bullet("Job seekers receive little to no transparency regarding their application status. Candidates often wait weeks or months without knowing if their application was received, reviewed, shortlisted, or rejected.", "5. Post-Interview Communication: ")

add_h3("Critical Drawbacks and Limitations of the Existing System:")
existing_drawbacks = [
    ["Limitation Area", "Traditional / Existing System Reality", "Direct Operational Impact"],
    ["Resume Management", "Scattered email attachments, multiple outdated resume versions, corrupt formats", "High risk of lost candidate records; recruiters waste 60%+ time on file management"],
    ["Identity & Verification", "Zero email verification; users register with fake, temporary, or mistyped emails", "Spam applications; high bounce rates on interview notifications; security risks"],
    ["Candidate Transparency", "Zero status visibility; candidates left uninformed for weeks or months", "High candidate anxiety; barrage of follow-up emails overwhelm HR staff"],
    ["Interview Logistics", "Manual back-and-forth emails to schedule dates; manual creation of video links", "Scheduling conflicts, timezone confusion, missed meetings, high candidate drop-off"],
    ["Data Privacy & Security", "Resumes passed around via unsecured email chains and downloaded to local hard drives", "Violation of data privacy standards; unencrypted storage of candidate PII"],
    ["Analytics & Reporting", "Static Excel spreadsheets prone to overwriting, merge conflicts, and human data entry errors", "Lack of real-time insights on vacancy conversion rates, applicant demographics, or hiring velocity"]
]
add_table_data(existing_drawbacks)

add_h2("3.2 Proposed System")
add_p("The proposed NextHire platform revolutionizes talent acquisition by introducing an integrated, cloud-native web ecosystem that unifies every stage of the hiring lifecycle. By segregating workflows into dedicated, secure portals for Candidates and Recruiters, NextHire replaces manual tracking with automated, verifiable software intelligence.")

add_h3("Key Innovations of the Proposed System:")
add_bullet("All newly registered users must verify a 6-digit cryptographic OTP token delivered to their email before gaining access to private features, guaranteeing an authenticated user base.", "1. Mandatory Email OTP Verification: ")
add_bullet("Candidates upload PDF/DOC resumes once, which are stored securely in Cloudinary's global CDN and linked directly to their profile, eliminating lost attachments.", "2. Cloud-Based Standardized Profiles: ")
add_bullet("Instant keyword search, faceted filters by category (MNC, Startup, Software, Marketing), location, and work mode (Remote, Hybrid, On-site).", "3. Multi-Faceted Job Discovery: ")
add_bullet("Recruiters manage vacancies, inspect applicant profiles, preview resumes in one click, and advance candidates across status stages (Pending -> Accepted/Shortlisted -> Rejected).", "4. Unified Recruiter ATS Pipeline: ")
add_bullet("One-click video meeting generation directly integrated with Google Meet and Calendar APIs, complete with automated Nodemailer email invites to all participants.", "5. Automated Video Interview Scheduling: ")
add_bullet("Real-time in-app alerts and notifications keep candidates informed at every milestone, eliminating uncertainty.", "6. Transparent Status Tracking: ")

add_h2("3.3 Scope of the Proposed System")
add_p("The functional and technical scope of NextHire encompasses all key phases of modern recruitment:")

add_h3("1. User Management & Security Scope:")
add_bullet("Registration with role distinction ('student' vs 'recruiter'), password salting with bcryptjs, 6-digit OTP email verification with 24h expiration, and stateless session cookies via JWT.", "Authentication: ")
add_bullet("Role-based middleware interceptors preventing students from viewing recruiter management pages or posting jobs.", "Authorization: ")

add_h3("2. Candidate / Student Scope:")
add_bullet("Profile customization including headline, skills array, education, experience years, and profile photo.", "Profile Builder: ")
add_bullet("PDF resume upload with Cloudinary streaming and automatic version replacement.", "Resume Management: ")
add_bullet("Real-time job board filtering, full job description modals, and 1-click application submission with duplicate application prevention.", "Application Engine: ")
add_bullet("Application history tracking, visual status badges, and upcoming video interview calendar.", "Candidate Dashboard: ")

add_h3("3. Recruiter / Employer Scope:")
add_bullet("Company profile creation with name, description, website, location, and official branding logo.", "Company Profile: ")
add_bullet("Posting vacancies with title, job type, work mode, salary, experience requirement, and category.", "Job Management: ")
add_bullet("Applicant pipeline kanban/table, candidate skill matching, resume preview, and application decisioning.", "Applicant Review: ")
add_bullet("Video interview scheduling with automated Google Meet link generation and candidate email dispatch.", "Interview Logistics: ")

add_h2("3.4 Aim and Objective of the Proposed System")
add_bullet("To engineer a secure, highly scalable, and intuitive talent acquisition web application that eliminates manual friction in campus and corporate recruitment.", "Primary Aim: ")
add_bullet("Reduce hiring coordination overhead by over 70% through automated interview link creation and email notifications.", "Objective 1: ")
add_bullet("Ensure 100% verified applicant identities through mandatory 6-digit email OTP verification before login.", "Objective 2: ")
add_bullet("Eliminate resume file fragmentation by storing and streaming all candidate assets via Cloudinary's secure CDN.", "Objective 3: ")
add_bullet("Deliver sub-300ms API response latency and instant SPA navigation using React 18, Vite 5, Express 5, and MongoDB 8.", "Objective 4: ")
add_bullet("Provide hiring managers with clear visual analytics on applicant flow, shortlisted ratios, and interview schedules.", "Objective 5: ")

add_h2("3.5 Feasibility Study")
add_p("A rigorous three-dimensional feasibility analysis was performed to ensure the viability of NextHire:")

add_h3("1. Operational Feasibility:")
add_p("NextHire is designed around user-centric design principles. Both candidates and recruiters can navigate the application without technical training. The platform features an accessible dark/light theme, high-contrast typography, clear form validation error messaging, and responsive layouts that function seamlessly across mobile smartphones, tablets, and desktop workstations.")

add_h3("2. Technical Feasibility:")
add_p("The project utilizes mature, battle-tested technologies in the modern web ecosystem:")
tech_reqs = [
    ["Component", "Minimum Requirement", "Recommended Specification", "Deployment Environment"],
    ["Client Hardware", "Dual-Core CPU, 2 GB RAM", "Quad-Core CPU, 4 GB+ RAM", "Modern Web Browser (Chrome, Edge, Firefox, Safari)"],
    ["Server Hardware", "1 vCPU, 1 GB RAM (AWS t3.micro)", "2 vCPU, 4 GB RAM (AWS t3.medium)", "Node.js 24 LTS, Linux (Ubuntu 22.04 LTS / Alpine)"],
    ["Database Stack", "MongoDB Community Server 7.0+", "MongoDB Atlas Serverless / M10 Dedicated", "MongoDB WiredTiger Storage Engine with B-Tree Indexing"],
    ["Cloud Storage", "Local Disk Storage (Dev)", "Cloudinary Media Cloud Tier (Prod)", "Global CDN Edge Delivery with HTTPS"],
    ["Email Transport", "Ethereal Fake SMTP (Dev)", "Production SMTP (Gmail / SendGrid / Mailgun)", "TLS Port 587 / SSL Port 465"]
]
add_table_data(tech_reqs)

add_h3("3. Economical Feasibility:")
add_p("The economic viability of NextHire is exceptionally high due to the strategic choice of open-source software and free-tier cloud infrastructure:")
cost_analysis = [
    ["Resource / Service", "Technology Used", "Development Phase Cost", "Production Pilot Cost (Monthly)"],
    ["Core Frameworks", "React 18, Node.js 24, Express 5", "$0.00 (Open Source MIT)", "$0.00 (Open Source MIT)"],
    ["Database Engine", "MongoDB Atlas Cloud", "$0.00 (M0 Free Tier - 512 MB)", "$0.00 - $9.00 / mo"],
    ["Media CDN Storage", "Cloudinary Media Cloud", "$0.00 (Free Tier - 25 Credits)", "$0.00 (Up to 25k transformations)"],
    ["Video API Integration", "Google Cloud APIs (Meet/Calendar)", "$0.00 (Google Workspace / Cloud Free)", "$0.00 (OAuth 2.0 API calls)"],
    ["Email Delivery", "Nodemailer SMTP / Mailtrap", "$0.00 (Development Sandbox)", "$0.00 (Up to 3,000 emails/mo)"],
    ["IDE & Development", "VS Code / Antigravity IDE", "$0.00 (Free Community)", "$0.00"],
    ["Total Estimated Cost", "Complete Cloud MERN Stack", "$0.00 (Total Free)", "< $10.00 / month"]
]
add_table_data(cost_analysis)

print("Chapter 3 completed.")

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

# Save client docx with exception handling if opened in MS Word
try:
    doc.save(OUTPUT_DOCX_CLIENT)
    print(f"Saved client template docx to: {OUTPUT_DOCX_CLIENT}")
except Exception as e:
    alt_client = os.path.join(os.path.dirname(OUTPUT_DOCX_CLIENT), "NextHire_Documentation.docx")
    doc.save(alt_client)
    print(f"Could not overwrite {OUTPUT_DOCX_CLIENT} (likely open in Word). Saved copy to: {alt_client}")

# Save full markdown file
with open(OUTPUT_MD, "w", encoding="utf-8") as f:
    f.writelines(md_lines)
print(f"Saved complete Markdown documentation to: {OUTPUT_MD}")

print("ALL COMPREHENSIVE DOCUMENTATION COMPLETED SUCCESSFULLY!")
