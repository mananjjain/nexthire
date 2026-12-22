import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, ArrowStyle

output_dir = r"c:\Users\manan\Desktop\project\docs\images"
os.makedirs(output_dir, exist_ok=True)

plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['DejaVu Sans', 'Arial', 'Helvetica']

def save_fig(fig, filename):
    filepath = os.path.join(output_dir, filename)
    fig.savefig(filepath, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print(f"Generated: {filepath}")

# Helper for drawing clean rounded boxes
def draw_box(ax, x, y, w, h, title, subtitle=None, fc='#f1f5f9', ec='#334155', lw=1.5, title_fs=10, sub_fs=8, text_color='#0f172a'):
    box = FancyBboxPatch((x - w/2, y - h/2), w, h, boxstyle="round,pad=0.1", ec=ec, fc=fc, lw=lw)
    ax.add_patch(box)
    if subtitle:
        ax.text(x, y + h*0.18, title, ha='center', va='center', fontsize=title_fs, fontweight='bold', color=text_color)
        ax.text(x, y - h*0.2, subtitle, ha='center', va='center', fontsize=sub_fs, color='#475569')
    else:
        ax.text(x, y, title, ha='center', va='center', fontsize=title_fs, fontweight='bold', color=text_color)
    return box

# Helper for drawing clean arrows
def draw_arrow(ax, x1, y1, x2, y2, label=None, color='#334155', lw=1.5, label_pos=0.5, label_offset=(0, 0.15)):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle="->", color=color, lw=lw, shrinkA=3, shrinkB=3))
    if label:
        lx = x1 + (x2 - x1) * label_pos + label_offset[0]
        ly = y1 + (y2 - y1) * label_pos + label_offset[1]
        ax.text(lx, ly, label, ha='center', va='center', fontsize=8, fontweight='semibold', color=color,
                bbox=dict(boxstyle="round,pad=0.2", fc='white', ec='none', alpha=0.9))

# ==========================================
# 1. USE CASE DIAGRAM
# ==========================================
def create_use_case_diagram():
    fig, ax = plt.subplots(figsize=(13, 9))
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 10)
    ax.axis('off')

    system_box = FancyBboxPatch((3.5, 0.4), 6.5, 9.2, boxstyle="round,pad=0.2",
                                ec="#2563eb", fc="#f8fafc", lw=2, linestyle='--')
    ax.add_patch(system_box)
    ax.text(6.75, 9.2, "NextHire Recruitment Platform", ha='center', va='center',
            fontsize=13, fontweight='bold', color='#1e3a8a')

    def draw_actor(x, y, name, color='#1e293b'):
        circle = plt.Circle((x, y + 0.5), 0.22, color=color, ec='#0f172a', lw=1.5, fill=False)
        ax.add_patch(circle)
        ax.plot([x, x], [y + 0.28, y - 0.2], color=color, lw=2)
        ax.plot([x - 0.3, x + 0.3], [y + 0.1, y + 0.1], color=color, lw=2)
        ax.plot([x, x - 0.25], [y - 0.2, y - 0.6], color=color, lw=2)
        ax.plot([x, x + 0.25], [y - 0.2, y - 0.6], color=color, lw=2)
        ax.text(x, y - 0.85, name, ha='center', va='top', fontsize=10, fontweight='bold', color=color)

    draw_actor(1.5, 6.8, "Candidate /\nJob Seeker", color='#0284c7')
    draw_actor(1.5, 2.3, "External Services\n(Google Meet / SMTP)", color='#475569')
    draw_actor(11.5, 5.8, "Recruiter /\nEmployer", color='#7c3aed')

    use_cases = [
        (6.75, 8.4, "Register & Verify Email (OTP)", "#dbeafe", "#1d4ed8"),
        (6.75, 7.3, "Manage Profile & Cloudinary Resume", "#dbeafe", "#1d4ed8"),
        (6.75, 6.2, "Search, Filter & Browse Jobs", "#dbeafe", "#1d4ed8"),
        (6.75, 5.1, "Submit Job Application", "#dbeafe", "#1d4ed8"),
        (6.75, 4.0, "Track Application Status", "#dbeafe", "#1d4ed8"),
        (6.75, 2.9, "Post & Manage Job Openings", "#ede9fe", "#6d28d9"),
        (6.75, 1.8, "Review Applicants & Pipeline", "#ede9fe", "#6d28d9"),
        (6.75, 0.7, "Schedule Video Interview", "#fef3c7", "#b45309")
    ]

    for x, y, label, bg, border in use_cases:
        ellipse = patches.Ellipse((x, y), 3.5, 0.7, ec=border, fc=bg, lw=1.5)
        ax.add_patch(ellipse)
        ax.text(x, y, label, ha='center', va='center', fontsize=9, fontweight='semibold', color='#0f172a')

    for ty in [8.4, 7.3, 6.2, 5.1, 4.0, 0.7]:
        ax.plot([1.8, 5.0], [6.8, ty], color='#0284c7', lw=1.2, alpha=0.7)
    for ty in [8.4, 7.3, 2.9, 1.8, 0.7]:
        ax.plot([11.2, 8.5], [5.8, ty], color='#7c3aed', lw=1.2, alpha=0.7)

    ax.plot([1.8, 5.0], [2.3, 8.4], color='#475569', lw=1.2, linestyle=':', alpha=0.8)
    ax.plot([1.8, 5.0], [2.3, 0.7], color='#475569', lw=1.2, linestyle=':', alpha=0.8)

    ax.set_title("Figure 4.1: NextHire - UML Use Case Diagram", fontsize=14, fontweight='bold', pad=15)
    save_fig(fig, "use_case_diagram.png")

# ==========================================
# 2. ACTIVITY DIAGRAM
# ==========================================
def create_activity_diagram():
    fig, ax = plt.subplots(figsize=(12, 11))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 12)
    ax.axis('off')

    # Swimlanes
    ax.axvline(4.0, color='#cbd5e1', lw=1.5, linestyle='--')
    ax.axvline(8.0, color='#cbd5e1', lw=1.5, linestyle='--')
    ax.text(2.0, 11.6, "Candidate Lane", ha='center', va='center', fontsize=12, fontweight='bold', color='#0284c7')
    ax.text(6.0, 11.6, "NextHire Platform Lane", ha='center', va='center', fontsize=12, fontweight='bold', color='#0f172a')
    ax.text(10.0, 11.6, "Recruiter Lane", ha='center', va='center', fontsize=12, fontweight='bold', color='#7c3aed')

    # Start Node
    start_c = plt.Circle((2.0, 10.8), 0.2, color='#15803d')
    ax.add_patch(start_c)

    # Candidate actions
    draw_box(ax, 2.0, 9.8, 2.8, 0.7, "Browse Jobs & Apply", "Attach Cloudinary Resume", fc='#e0f2fe', ec='#0284c7')
    draw_arrow(ax, 2.0, 10.6, 2.0, 10.15)

    # Move to system
    draw_arrow(ax, 3.4, 9.8, 4.6, 9.8, label="Submit Application")
    draw_box(ax, 6.0, 9.8, 2.8, 0.7, "Validate & Store", "Record Application in DB", fc='#f1f5f9', ec='#475569')

    # Recruiter notification
    draw_arrow(ax, 7.4, 9.8, 8.6, 9.8, label="Notify Recruiter")
    draw_box(ax, 10.0, 9.8, 2.8, 0.7, "Review Application", "Inspect Profile & Resume", fc='#f3e8ff', ec='#7c3aed')

    # Decision diamond in recruiter lane
    draw_arrow(ax, 10.0, 9.45, 10.0, 8.6)
    diamond = patches.Polygon([[10.0, 8.6], [10.8, 8.1], [10.0, 7.6], [9.2, 8.1]],
                              ec='#7c3aed', fc='#faf5ff', lw=1.5)
    ax.add_patch(diamond)
    ax.text(10.0, 8.1, "Candidate\nSuitable?", ha='center', va='center', fontsize=8, fontweight='bold')

    # No branch -> Reject
    draw_arrow(ax, 10.8, 8.1, 11.4, 8.1, label="No")
    draw_box(ax, 10.7, 7.1, 2.2, 0.6, "Mark Rejected", fc='#fee2e2', ec='#b91c1c')
    ax.plot([11.4, 11.4, 10.7], [8.1, 7.5, 7.5], color='#b91c1c', lw=1.2)

    # Yes branch -> Shortlist & Schedule
    draw_arrow(ax, 10.0, 7.6, 10.0, 6.7, label="Yes")
    draw_box(ax, 10.0, 6.4, 2.8, 0.7, "Schedule Interview", "Set Date, Time & Topic", fc='#f3e8ff', ec='#7c3aed')

    # Move to system for Google Meet & Email
    draw_arrow(ax, 8.6, 6.4, 7.4, 6.4, label="Trigger API")
    draw_box(ax, 6.0, 6.4, 2.8, 0.7, "Generate Meet Link", "Google API + Send Email", fc='#fef3c7', ec='#b45309')

    # Notify candidate & recruiter
    draw_arrow(ax, 4.6, 6.4, 3.4, 6.4, label="Send Invite")
    draw_box(ax, 2.0, 6.4, 2.8, 0.7, "Receive Email & Meet Link", "Add to Calendar", fc='#e0f2fe', ec='#0284c7')

    # Conduct interview
    draw_arrow(ax, 2.0, 6.05, 2.0, 4.8)
    draw_arrow(ax, 10.0, 6.05, 10.0, 4.8)
    draw_box(ax, 6.0, 4.8, 4.5, 0.8, "Conduct Video Interview via Google Meet", "Real-time Candidate Assessment", fc='#dcfce7', ec='#15803d')
    draw_arrow(ax, 3.4, 4.8, 3.75, 4.8)
    draw_arrow(ax, 8.6, 4.8, 8.25, 4.8)

    # Final Decision
    draw_arrow(ax, 6.0, 4.4, 6.0, 3.5)
    draw_box(ax, 6.0, 3.1, 3.2, 0.7, "Submit Final Decision", "Offered / Hired / Archived", fc='#f1f5f9', ec='#334155')

    # End Node
    draw_arrow(ax, 6.0, 2.75, 6.0, 1.8)
    end_outer = plt.Circle((6.0, 1.6), 0.25, color='#0f172a', fill=False, lw=1.5)
    end_inner = plt.Circle((6.0, 1.6), 0.16, color='#0f172a', fill=True)
    ax.add_patch(end_outer)
    ax.add_patch(end_inner)
    ax.text(6.0, 1.1, "Recruitment Workflow Completed", ha='center', va='center', fontsize=9, fontweight='bold', color='#0f172a')

    ax.set_title("Figure 4.2: NextHire - UML Activity Diagram (Application & Interview Workflow)", fontsize=13, fontweight='bold', pad=15)
    save_fig(fig, "activity_diagram.png")

# ==========================================
# 3. CLASS DIAGRAM
# ==========================================
def create_class_diagram():
    fig, ax = plt.subplots(figsize=(14, 11))
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 11)
    ax.axis('off')

    def draw_uml_class(x, y, w, h, name, attributes, methods, header_bg='#2563eb'):
        box = FancyBboxPatch((x, y), w, h, boxstyle="square,pad=0", ec='#1e293b', fc='white', lw=1.2)
        ax.add_patch(box)
        header_h = 0.55
        h_box = patches.Rectangle((x, y + h - header_h), w, header_h, ec='#1e293b', fc=header_bg, lw=1.2)
        ax.add_patch(h_box)
        ax.text(x + w/2, y + h - header_h/2, name, ha='center', va='center', fontsize=9.5, fontweight='bold', color='white')
        
        # Attributes
        attr_y = y + h - header_h - 0.2
        for attr in attributes:
            ax.text(x + 0.15, attr_y, attr, ha='left', va='center', fontsize=7.5, color='#1e293b', family='monospace')
            attr_y -= 0.22
            
        # Divider line
        div_y = y + len(methods) * 0.24 + 0.1
        ax.plot([x, x + w], [div_y, div_y], color='#94a3b8', lw=0.8)
        
        # Methods
        meth_y = div_y - 0.2
        for meth in methods:
            ax.text(x + 0.15, meth_y, meth, ha='left', va='center', fontsize=7.5, color='#0369a1', family='monospace')
            meth_y -= 0.22

    # User Model
    draw_uml_class(0.8, 6.8, 3.2, 3.6, "User", 
                   ["- _id: ObjectId", "- fullName: String", "- email: String", "- passwordHash: String", "- role: Enum(cand, rec)", "- isEmailVerified: Boolean", "- createdAt: Date"],
                   ["+ comparePassword()", "+ generateToken()", "+ markVerified()"], header_bg='#1e40af')

    # Candidate Model
    draw_uml_class(4.8, 7.0, 3.5, 3.4, "Candidate",
                   ["- _id: ObjectId", "- userId: Ref<User>", "- headline: String", "- skills: Array<String>", "- resumeUrl: String (Cloudinary)", "- experienceYears: Number", "- education: Array<Obj>"],
                   ["+ updateResume()", "+ addSkills()", "+ getProfileData()"], header_bg='#0284c7')

    # Recruiter Model
    draw_uml_class(9.2, 7.0, 3.5, 3.4, "Recruiter",
                   ["- _id: ObjectId", "- userId: Ref<User>", "- companyName: String", "- companyWebsite: String", "- designation: String", "- postedJobs: Array<Ref>", "- verifiedEmployer: Boolean"],
                   ["+ postNewJob()", "+ updateCompanyInfo()", "+ listCandidates()"], header_bg='#6d28d9')

    # Job Model
    draw_uml_class(9.2, 2.2, 3.5, 3.8, "Job",
                   ["- _id: ObjectId", "- recruiterId: Ref<Recruiter>", "- title: String", "- description: String", "- requirements: Array<String>", "- location: String", "- salaryRange: String", "- jobType: Enum", "- status: Enum(open, closed)"],
                   ["+ closeJob()", "+ getApplicants()", "+ incrementViews()"], header_bg='#7c3aed')

    # Application Model
    draw_uml_class(4.8, 2.2, 3.5, 3.8, "Application",
                   ["- _id: ObjectId", "- jobId: Ref<Job>", "- candidateId: Ref<Candidate>", "- status: Enum(Pending, Shortlisted, Rejected, Hired)", "- resumeSnapshot: String", "- coverLetter: String", "- appliedAt: Date"],
                   ["+ updateStatus()", "+ withdrawApp()", "+ scheduleInterview()"], header_bg='#0891b2')

    # Interview Model
    draw_uml_class(0.8, 2.2, 3.2, 3.8, "Interview",
                   ["- _id: ObjectId", "- applicationId: Ref<Application>", "- scheduledDate: Date", "- startTime: String", "- googleMeetLink: String", "- googleCalendarEventId: String", "- status: Enum(Scheduled, Completed, Cancelled)"],
                   ["+ createGoogleMeet()", "+ cancelInterview()", "+ sendInviteEmail()"], header_bg='#b45309')

    # UML Relationships
    # User to Candidate (1 to 1)
    ax.annotate('', xy=(4.8, 8.6), xytext=(4.0, 8.6), arrowprops=dict(arrowstyle="->", color='#334155', lw=1.5))
    ax.text(4.4, 8.8, "1 : 1", fontsize=8, fontweight='bold', ha='center')

    # User to Recruiter (1 to 1)
    ax.annotate('', xy=(9.2, 8.6), xytext=(4.0, 8.6), arrowprops=dict(arrowstyle="->", color='#334155', lw=1.5, linestyle=':'))
    ax.text(8.8, 8.8, "1 : 1", fontsize=8, fontweight='bold', ha='center')

    # Recruiter to Job (1 to Many)
    ax.annotate('', xy=(10.95, 6.0), xytext=(10.95, 7.0), arrowprops=dict(arrowstyle="->", color='#334155', lw=1.5))
    ax.text(11.3, 6.5, "1 : N\n(Posts)", fontsize=8, fontweight='bold', ha='left')

    # Job to Application (1 to Many)
    ax.annotate('', xy=(8.3, 4.1), xytext=(9.2, 4.1), arrowprops=dict(arrowstyle="->", color='#334155', lw=1.5))
    ax.text(8.75, 4.3, "1 : N", fontsize=8, fontweight='bold', ha='center')

    # Candidate to Application (1 to Many)
    ax.annotate('', xy=(6.55, 6.0), xytext=(6.55, 7.0), arrowprops=dict(arrowstyle="->", color='#334155', lw=1.5))
    ax.text(6.9, 6.5, "1 : N\n(Applies)", fontsize=8, fontweight='bold', ha='left')

    # Application to Interview (1 to 0..1)
    ax.annotate('', xy=(4.0, 4.1), xytext=(4.8, 4.1), arrowprops=dict(arrowstyle="->", color='#334155', lw=1.5))
    ax.text(4.4, 4.3, "1 : 0..1", fontsize=8, fontweight='bold', ha='center')

    ax.set_title("Figure 4.3: NextHire - UML Class Diagram (Domain Model & Associations)", fontsize=14, fontweight='bold', pad=15)
    save_fig(fig, "class_diagram.png")

# ==========================================
# 4. SYSTEM FLOWCHART
# ==========================================
def create_system_flowchart():
    fig, ax = plt.subplots(figsize=(13, 11))
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 11)
    ax.axis('off')

    # Start
    start = patches.Ellipse((6.5, 10.4), 2.2, 0.6, ec='#15803d', fc='#dcfce7', lw=1.5)
    ax.add_patch(start)
    ax.text(6.5, 10.4, "START", ha='center', va='center', fontsize=10, fontweight='bold', color='#15803d')

    # Registration & Login
    draw_box(ax, 6.5, 9.3, 3.4, 0.7, "User Sign Up / Login", "Select Role: Candidate or Recruiter", fc='#f1f5f9', ec='#334155')
    draw_arrow(ax, 6.5, 10.1, 6.5, 9.65)

    # Verification Decision
    draw_arrow(ax, 6.5, 8.95, 6.5, 8.1)
    diamond1 = patches.Polygon([[6.5, 8.1], [7.6, 7.5], [6.5, 6.9], [5.4, 7.5]],
                               ec='#2563eb', fc='#eff6ff', lw=1.5)
    ax.add_patch(diamond1)
    ax.text(6.5, 7.5, "Email\nVerified?", ha='center', va='center', fontsize=8.5, fontweight='bold')

    # Not verified -> OTP
    draw_arrow(ax, 5.4, 7.5, 3.2, 7.5, label="No")
    draw_box(ax, 2.2, 7.5, 2.0, 0.7, "Enter 6-Digit OTP\n(Nodemailer Token)", fc='#fee2e2', ec='#b91c1c', title_fs=8)
    draw_arrow(ax, 2.2, 7.85, 5.8, 9.3)

    # Role Decision
    draw_arrow(ax, 6.5, 6.9, 6.5, 5.9, label="Yes")
    diamond2 = patches.Polygon([[6.5, 5.9], [7.6, 5.3], [6.5, 4.7], [5.4, 5.3]],
                               ec='#7c3aed', fc='#faf5ff', lw=1.5)
    ax.add_patch(diamond2)
    ax.text(6.5, 5.3, "User Role?", ha='center', va='center', fontsize=9, fontweight='bold')

    # Left: Candidate Branch
    draw_arrow(ax, 5.4, 5.3, 3.2, 5.3, label="Candidate")
    draw_box(ax, 3.2, 4.3, 3.0, 0.65, "Browse & Filter Jobs", "Search by Role, Salary, Location", fc='#e0f2fe', ec='#0284c7')
    draw_arrow(ax, 3.2, 4.95, 3.2, 4.62)

    draw_box(ax, 3.2, 3.2, 3.0, 0.65, "Upload / Choose Resume", "Cloudinary Storage Link", fc='#e0f2fe', ec='#0284c7')
    draw_arrow(ax, 3.2, 3.97, 3.2, 3.52)

    draw_box(ax, 3.2, 2.1, 3.0, 0.65, "Submit Application", "Status: Pending Review", fc='#e0f2fe', ec='#0284c7')
    draw_arrow(ax, 3.2, 2.87, 3.2, 2.42)

    # Right: Recruiter Branch
    draw_arrow(ax, 7.6, 5.3, 9.8, 5.3, label="Recruiter")
    draw_box(ax, 9.8, 4.3, 3.0, 0.65, "Post & Manage Jobs", "Publish Vacancies to Board", fc='#f3e8ff', ec='#7c3aed')
    draw_arrow(ax, 9.8, 4.95, 9.8, 4.62)

    draw_box(ax, 9.8, 3.2, 3.0, 0.65, "Review Applicant Pipeline", "Filter Profiles & Download Resumes", fc='#f3e8ff', ec='#7c3aed')
    draw_arrow(ax, 9.8, 3.97, 9.8, 3.52)

    draw_box(ax, 9.8, 2.1, 3.0, 0.65, "Schedule Video Interview", "Auto Google Meet API Link", fc='#fef3c7', ec='#b45309')
    draw_arrow(ax, 9.8, 2.87, 9.8, 2.42)

    # Merge into Complete
    draw_arrow(ax, 3.2, 1.77, 5.3, 1.0)
    draw_arrow(ax, 9.8, 1.77, 7.7, 1.0)

    end = patches.Ellipse((6.5, 0.8), 2.2, 0.6, ec='#15803d', fc='#dcfce7', lw=1.5)
    ax.add_patch(end)
    ax.text(6.5, 0.8, "END / SUCCESS", ha='center', va='center', fontsize=10, fontweight='bold', color='#15803d')

    ax.set_title("Figure 4.4: NextHire - System Flowchart", fontsize=14, fontweight='bold', pad=15)
    save_fig(fig, "system_flowchart.png")

# ==========================================
# 5. FUNCTIONAL DECOMPOSITION DIAGRAM
# ==========================================
def create_fdd():
    fig, ax = plt.subplots(figsize=(15, 9))
    ax.set_xlim(0, 15)
    ax.set_ylim(0, 9)
    ax.axis('off')

    # Root
    draw_box(ax, 7.5, 8.1, 5.2, 0.9, "NextHire Recruitment Platform", "Core System Functional Architecture", fc='#1e3a8a', ec='#0f172a', title_fs=12, sub_fs=9, text_color='white')

    # 5 Major Modules
    modules = [
        (1.5, 5.8, "1.0 Auth & Security", ["- Registration & Login", "- Email OTP Verification", "- JWT Session Cookies", "- bcrypt Hash Encryption"], '#2563eb'),
        (4.5, 5.8, "2.0 Candidate Portal", ["- Profile & Skills Builder", "- Cloudinary Resume Sync", "- Job Search & Filtering", "- Application Tracking"], '#0284c7'),
        (7.5, 5.8, "3.0 Recruiter Portal", ["- Job Post Creation", "- Applicant Pipeline Kanban", "- Resume Viewer & Filter", "- Status Updates"], '#7c3aed'),
        (10.5, 5.8, "4.0 Interview Subsystem", ["- Date & Slot Selection", "- Google Meet API Sync", "- Calendar Event Creation", "- Real-time Meeting Access"], '#b45309'),
        (13.5, 5.8, "5.0 Notifications", ["- Nodemailer Mail Engine", "- Verification Emails", "- Interview Invite Alerts", "- Application Status Ping"], '#059669')
    ]

    # Draw trunk lines
    ax.plot([7.5, 7.5], [7.65, 7.0], color='#475569', lw=2)
    ax.plot([1.5, 13.5], [7.0, 7.0], color='#475569', lw=2)

    for x, y, title, subs, color in modules:
        ax.plot([x, x], [7.0, y + 0.55], color='#475569', lw=2)
        # Module header
        draw_box(ax, x, y, 2.6, 0.7, title, fc=color, ec='#0f172a', title_fs=9.5, text_color='white')
        
        # Sub-functions container
        sub_box = FancyBboxPatch((x - 1.3, y - 3.8), 2.6, 3.3, boxstyle="square,pad=0.1", ec='#cbd5e1', fc='#f8fafc', lw=1.2)
        ax.add_patch(sub_box)
        sy = y - 0.7
        for sub in subs:
            ax.text(x - 1.15, sy, sub, ha='left', va='center', fontsize=8, color='#334155')
            sy -= 0.65

    ax.set_title("Figure 4.5: NextHire - Functional Decomposition Diagram (FDD)", fontsize=14, fontweight='bold', pad=15)
    save_fig(fig, "functional_decomposition.png")

# ==========================================
# 6. DFD LEVEL 0 (CONTEXT LEVEL)
# ==========================================
def create_dfd_level_0():
    fig, ax = plt.subplots(figsize=(13, 9))
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 9)
    ax.axis('off')

    # Central Process 0.0
    center_circle = plt.Circle((6.5, 4.5), 1.6, ec='#2563eb', fc='#eff6ff', lw=2.5)
    ax.add_patch(center_circle)
    ax.text(6.5, 4.8, "0.0", ha='center', va='center', fontsize=12, fontweight='bold', color='#1d4ed8')
    ax.text(6.5, 4.3, "NextHire\nRecruitment\nSystem", ha='center', va='center', fontsize=11, fontweight='bold', color='#0f172a')

    # External Entities (Rectangles)
    def draw_entity(x, y, w, h, name, color='#1e293b'):
        box = patches.Rectangle((x - w/2, y - h/2), w, h, ec=color, fc='#f8fafc', lw=2)
        ax.add_patch(box)
        ax.text(x, y, name, ha='center', va='center', fontsize=10, fontweight='bold', color=color)

    draw_entity(1.8, 6.8, 2.6, 1.2, "Candidate /\nJob Seeker", color='#0284c7')
    draw_entity(1.8, 2.2, 2.6, 1.2, "Cloudinary\n(Storage)", color='#0891b2')
    draw_entity(11.2, 6.8, 2.6, 1.2, "Recruiter /\nEmployer", color='#7c3aed')
    draw_entity(11.2, 2.2, 2.6, 1.2, "Google Meet API\n& SMTP Server", color='#b45309')

    # Data flows Candidate <-> System
    draw_arrow(ax, 3.1, 7.1, 5.2, 5.5, label="Reg Data, Job Apply, Resume", color='#0284c7')
    draw_arrow(ax, 5.0, 5.0, 3.1, 6.5, label="Job Feeds, Status Alerts, Invites", color='#0284c7')

    # Data flows Recruiter <-> System
    draw_arrow(ax, 9.9, 7.1, 7.8, 5.5, label="Job Posts, Shortlists, Schedule Slots", color='#7c3aed')
    draw_arrow(ax, 8.0, 5.0, 9.9, 6.5, label="Candidate Resumes, Pipeline Metrics", color='#7c3aed')

    # Data flows Cloudinary <-> System
    draw_arrow(ax, 5.4, 3.6, 3.1, 2.5, label="Stream Resume PDF", color='#0891b2')
    draw_arrow(ax, 3.1, 2.0, 5.6, 3.2, label="Secure Asset URL", color='#0891b2')

    # Data flows Google / SMTP <-> System
    draw_arrow(ax, 7.6, 3.6, 9.9, 2.5, label="Event Time, Topic, Emails", color='#b45309')
    draw_arrow(ax, 9.9, 2.0, 7.4, 3.2, label="Generated Meet Link & Status", color='#b45309')

    ax.set_title("Figure 4.6: NextHire - Context Level Data Flow Diagram (DFD Level 0)", fontsize=14, fontweight='bold', pad=15)
    save_fig(fig, "dfd_level_0.png")

# ==========================================
# 7. DFD LEVEL 1
# ==========================================
def create_dfd_level_1():
    fig, ax = plt.subplots(figsize=(15, 10))
    ax.set_xlim(0, 15)
    ax.set_ylim(0, 10)
    ax.axis('off')

    # Processes (Circles/Rounded)
    def draw_proc(x, y, num, name):
        c = plt.Circle((x, y), 0.8, ec='#1d4ed8', fc='#eff6ff', lw=1.8)
        ax.add_patch(c)
        ax.text(x, y + 0.25, num, ha='center', va='center', fontsize=9, fontweight='bold', color='#1d4ed8')
        ax.text(x, y - 0.15, name, ha='center', va='center', fontsize=8, fontweight='bold', color='#0f172a')

    # Data Stores (Open-ended rectangles)
    def draw_store(x, y, w, h, id_code, name):
        ax.plot([x - w/2, x + w/2], [y + h/2, y + h/2], color='#334155', lw=1.5)
        ax.plot([x - w/2, x + w/2], [y - h/2, y - h/2], color='#334155', lw=1.5)
        ax.plot([x - w/2, x - w/2], [y - h/2, y + h/2], color='#334155', lw=1.5)
        ax.fill([x - w/2, x + w/2, x + w/2, x - w/2], [y - h/2, y - h/2, y + h/2, y + h/2], '#f1f5f9')
        ax.text(x - w*0.35, y, id_code, ha='center', va='center', fontsize=8, fontweight='bold', color='#0f172a')
        ax.text(x + w*0.1, y, name, ha='center', va='center', fontsize=8, fontweight='bold', color='#1e3a8a')

    # Processes
    draw_proc(2.5, 7.5, "1.0", "User Auth\n& Verify")
    draw_proc(7.5, 7.5, "2.0", "Manage\nProfiles")
    draw_proc(12.5, 7.5, "3.0", "Post &\nSearch Jobs")
    draw_proc(5.0, 3.0, "4.0", "Application\nProcessing")
    draw_proc(10.5, 3.0, "5.0", "Interview\nScheduling")

    # Data Stores
    draw_store(5.0, 9.2, 2.8, 0.6, "D1", "Users Store")
    draw_store(10.0, 9.2, 2.8, 0.6, "D2", "Profiles Store")
    draw_store(13.2, 5.0, 2.6, 0.6, "D3", "Jobs Store")
    draw_store(5.0, 1.2, 2.8, 0.6, "D4", "Applications")
    draw_store(10.5, 1.2, 2.8, 0.6, "D5", "Interviews")

    # Connections
    draw_arrow(ax, 2.5, 8.3, 4.0, 9.2, label="Credentials / Hash")
    draw_arrow(ax, 6.0, 9.2, 7.5, 8.3, label="User Ref")
    draw_arrow(ax, 7.5, 8.3, 8.6, 9.2, label="Candidate/Rec Data")
    draw_arrow(ax, 12.5, 8.3, 10.5, 9.2, label="Recruiter Info")
    draw_arrow(ax, 12.5, 6.7, 13.2, 5.3, label="Job Listing")

    draw_arrow(ax, 13.2, 4.7, 5.8, 3.0, label="Select Job")
    draw_arrow(ax, 7.5, 6.7, 5.5, 3.7, label="Candidate Resume")
    draw_arrow(ax, 5.0, 2.2, 5.0, 1.5, label="Save App")

    draw_arrow(ax, 5.0, 1.2, 9.7, 3.0, label="Shortlisted App")
    draw_arrow(ax, 10.5, 2.2, 10.5, 1.5, label="Save Interview & Meet")

    ax.set_title("Figure 4.7: NextHire - First Level Data Flow Diagram (DFD Level 1)", fontsize=14, fontweight='bold', pad=15)
    save_fig(fig, "dfd_level_1.png")

# ==========================================
# 8. DFD LEVEL 2
# ==========================================
def create_dfd_level_2():
    fig, ax = plt.subplots(figsize=(14, 9))
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 9)
    ax.axis('off')

    def draw_proc(x, y, num, name):
        c = plt.Circle((x, y), 0.75, ec='#7c3aed', fc='#faf5ff', lw=1.8)
        ax.add_patch(c)
        ax.text(x, y + 0.22, num, ha='center', va='center', fontsize=8.5, fontweight='bold', color='#7c3aed')
        ax.text(x, y - 0.18, name, ha='center', va='center', fontsize=7.5, fontweight='bold', color='#0f172a')

    # Subsystem: 4.0 Application & 5.0 Interview
    draw_proc(2.2, 6.5, "4.1", "Validate\nInput & Resume")
    draw_proc(5.8, 6.5, "4.2", "Save In DB &\nNotify Recruiter")
    draw_proc(9.5, 6.5, "4.3", "Recruiter\nShortlist Action")
    draw_proc(5.8, 2.5, "5.1", "Schedule Slot\n& Google Meet")
    draw_proc(9.5, 2.5, "5.2", "Send Nodemailer\nInvite Email")

    # Flow
    draw_arrow(ax, 0.5, 6.5, 1.45, 6.5, label="Candidate Apply")
    draw_arrow(ax, 2.95, 6.5, 5.05, 6.5, label="Verified Resume")
    draw_arrow(ax, 6.55, 6.5, 8.75, 6.5, label="Application Record")
    draw_arrow(ax, 9.5, 5.75, 6.5, 2.8, label="Shortlisted Candidate")
    draw_arrow(ax, 6.55, 2.5, 8.75, 2.5, label="Meet Link Generated")
    draw_arrow(ax, 10.25, 2.5, 12.8, 2.5, label="Dispatched Alerts to Parties")

    # Data stores
    ax.plot([4.8, 6.8], [4.6, 4.6], color='#334155', lw=1.5)
    ax.plot([4.8, 6.8], [4.1, 4.1], color='#334155', lw=1.5)
    ax.plot([4.8, 4.8], [4.1, 4.6], color='#334155', lw=1.5)
    ax.text(5.8, 4.35, "D4: Applications", ha='center', va='center', fontsize=8, fontweight='bold', color='#1e3a8a')
    draw_arrow(ax, 5.8, 5.75, 5.8, 4.6)

    ax.plot([8.5, 10.5], [4.6, 4.6], color='#334155', lw=1.5)
    ax.plot([8.5, 10.5], [4.1, 4.1], color='#334155', lw=1.5)
    ax.plot([8.5, 8.5], [4.1, 4.6], color='#334155', lw=1.5)
    ax.text(9.5, 4.35, "D5: Interviews", ha='center', va='center', fontsize=8, fontweight='bold', color='#1e3a8a')
    draw_arrow(ax, 6.5, 2.5, 8.5, 4.1)

    ax.set_title("Figure 4.8: NextHire - Second Level Data Flow Diagram (DFD Level 2 - Application & Interview)", fontsize=13, fontweight='bold', pad=15)
    save_fig(fig, "dfd_level_2.png")

# ==========================================
# 9. SCREEN LAYOUTS (UI WIREFRAMES)
# ==========================================
def create_screen_layouts():
    fig, axes = plt.subplots(2, 2, figsize=(16, 12))
    
    # 1. Landing & Job Search Page
    ax = axes[0, 0]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 8)
    ax.axis('off')
    # Browser frame
    ax.add_patch(FancyBboxPatch((0.2, 0.2), 9.6, 7.6, boxstyle="round,pad=0.1", ec='#94a3b8', fc='white', lw=1.5))
    # Navbar
    ax.add_patch(patches.Rectangle((0.2, 7.0), 9.6, 0.8, fc='#0f172a'))
    ax.text(0.6, 7.4, "NEXTHIRE", color='#38bdf8', fontsize=11, fontweight='bold')
    ax.text(6.0, 7.4, "Find Jobs   |   Companies   |   Login   |   Register", color='#cbd5e1', fontsize=8)
    # Hero & Search Bar
    ax.text(5.0, 6.3, "Discover Your Dream Tech Career", ha='center', fontsize=12, fontweight='bold', color='#0f172a')
    ax.add_patch(FancyBboxPatch((1.5, 5.2), 7.0, 0.7, boxstyle="round,pad=0.05", ec='#3b82f6', fc='#f8fafc', lw=1.2))
    ax.text(2.0, 5.55, "🔍 Job title, keywords, or company...", color='#64748b', fontsize=8)
    ax.add_patch(patches.Rectangle((7.0, 5.3), 1.4, 0.5, fc='#2563eb'))
    ax.text(7.7, 5.55, "Search Jobs", ha='center', color='white', fontsize=8, fontweight='bold')
    # Job cards
    for y, title, comp, loc, sal in [(4.0, "Senior Full Stack Engineer", "Google Cloud", "Bangalore • Hybrid", "$120k - $150k"),
                                     (2.8, "Frontend React Developer", "Stripe", "Remote • Full-time", "$90k - $110k"),
                                     (1.6, "Backend Node.js Architect", "Razorpay", "Mumbai • Onsite", "$100k - $130k")]:
        ax.add_patch(FancyBboxPatch((0.8, y - 0.45), 8.4, 0.9, boxstyle="round,pad=0.05", ec='#e2e8f0', fc='#f8fafc', lw=1))
        ax.text(1.2, y + 0.15, title, fontsize=9.5, fontweight='bold', color='#1e3a8a')
        ax.text(1.2, y - 0.15, f"{comp} • {loc} • {sal}", fontsize=8, color='#475569')
        ax.add_patch(FancyBboxPatch((7.7, y - 0.25), 1.3, 0.5, boxstyle="round,pad=0.05", ec='#2563eb', fc='#eff6ff', lw=1))
        ax.text(8.35, y, "Apply Now", ha='center', va='center', fontsize=7.5, fontweight='bold', color='#2563eb')
    ax.set_title("Layout 1: Public Job Board & Discovery Portal", fontsize=11, fontweight='bold', pad=8)

    # 2. Candidate Dashboard & Applications
    ax = axes[0, 1]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 8)
    ax.axis('off')
    ax.add_patch(FancyBboxPatch((0.2, 0.2), 9.6, 7.6, boxstyle="round,pad=0.1", ec='#94a3b8', fc='white', lw=1.5))
    ax.add_patch(patches.Rectangle((0.2, 7.0), 9.6, 0.8, fc='#0f172a'))
    ax.text(0.6, 7.4, "NEXTHIRE | Candidate Dashboard", color='#38bdf8', fontsize=10, fontweight='bold')
    # Stats row
    for x, count, label in [(1.0, "12", "Applied Jobs"), (3.8, "4", "Shortlisted"), (6.6, "2", "Interviews Set")]:
        ax.add_patch(FancyBboxPatch((x, 5.8), 2.4, 0.9, boxstyle="round,pad=0.05", ec='#cbd5e1', fc='#f1f5f9', lw=1))
        ax.text(x + 1.2, 6.4, count, ha='center', fontsize=12, fontweight='bold', color='#0284c7')
        ax.text(x + 1.2, 6.0, label, ha='center', fontsize=8, color='#475569')
    # Application tracker table
    ax.text(0.8, 5.2, "My Job Applications & Status", fontsize=10, fontweight='bold', color='#0f172a')
    for y, comp, role, date, status, color in [(4.2, "Google Cloud", "Full Stack Eng", "Oct 18", "Interview Scheduled", "#059669"),
                                               (3.2, "Microsoft", "React Developer", "Oct 15", "Application Reviewed", "#0284c7"),
                                               (2.2, "Amazon AWS", "Cloud DevOps", "Oct 10", "Pending Review", "#d97706"),
                                               (1.2, "Uber", "Backend Engineer", "Oct 04", "Position Filled", "#dc2626")]:
        ax.add_patch(patches.Rectangle((0.8, y - 0.35), 8.4, 0.7, fc='#f8fafc', ec='#e2e8f0'))
        ax.text(1.1, y, f"{comp} - {role}", fontsize=8.5, fontweight='bold', color='#1e293b')
        ax.text(5.5, y, date, fontsize=8, color='#64748b')
        ax.add_patch(FancyBboxPatch((6.8, y - 0.25), 2.2, 0.5, boxstyle="round,pad=0.05", ec=color, fc='white', lw=1))
        ax.text(7.9, y, status, ha='center', va='center', fontsize=7, fontweight='bold', color=color)
    ax.set_title("Layout 2: Candidate Dashboard & Application Tracker", fontsize=11, fontweight='bold', pad=8)

    # 3. Recruiter Dashboard & Job Postings
    ax = axes[1, 0]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 8)
    ax.axis('off')
    ax.add_patch(FancyBboxPatch((0.2, 0.2), 9.6, 7.6, boxstyle="round,pad=0.1", ec='#94a3b8', fc='white', lw=1.5))
    ax.add_patch(patches.Rectangle((0.2, 7.0), 9.6, 0.8, fc='#311042'))
    ax.text(0.6, 7.4, "NEXTHIRE | Recruiter Portal", color='#c084fc', fontsize=10, fontweight='bold')
    ax.add_patch(FancyBboxPatch((7.8, 7.15), 1.8, 0.5, boxstyle="round,pad=0.05", ec='#a855f7', fc='#7c3aed', lw=1))
    ax.text(8.7, 7.4, "+ Post New Job", ha='center', va='center', fontsize=8, fontweight='bold', color='white')
    # Metrics
    for x, num, label in [(0.8, "8", "Active Jobs"), (3.8, "94", "Total Applicants"), (6.8, "16", "Interviews Scheduled")]:
        ax.add_patch(FancyBboxPatch((x, 5.7), 2.6, 1.0, boxstyle="round,pad=0.05", ec='#e9d5ff', fc='#faf5ff', lw=1))
        ax.text(x + 1.3, 6.4, num, ha='center', fontsize=14, fontweight='bold', color='#7c3aed')
        ax.text(x + 1.3, 5.95, label, ha='center', fontsize=8, color='#475569')
    # Applicant Review Table
    ax.text(0.8, 5.0, "Recent Applicants Pipeline", fontsize=10, fontweight='bold', color='#0f172a')
    for y, name, exp, score, job in [(3.9, "John Doe", "4 Yrs Exp • React/Node", "95% Match", "Senior Full Stack"),
                                     (2.7, "Sarah Miller", "3 Yrs Exp • TypeScript", "90% Match", "Frontend Dev"),
                                     (1.5, "Alex Wang", "5 Yrs Exp • Python/Go", "88% Match", "Backend Architect")]:
        ax.add_patch(FancyBboxPatch((0.8, y - 0.45), 8.4, 0.9, boxstyle="round,pad=0.05", ec='#e2e8f0', fc='#f8fafc', lw=1))
        ax.text(1.1, y + 0.15, name, fontsize=9.5, fontweight='bold', color='#0f172a')
        ax.text(1.1, y - 0.2, f"{exp}  |  Applying for: {job}", fontsize=7.5, color='#64748b')
        ax.text(5.5, y, score, fontsize=8, fontweight='bold', color='#059669')
        ax.add_patch(FancyBboxPatch((7.6, y - 0.25), 1.4, 0.5, boxstyle="round,pad=0.05", ec='#7c3aed', fc='#7c3aed', lw=1))
        ax.text(8.3, y, "Schedule", ha='center', va='center', fontsize=7.5, fontweight='bold', color='white')
    ax.set_title("Layout 3: Recruiter ATS Dashboard & Pipeline", fontsize=11, fontweight='bold', pad=8)

    # 4. Interview Scheduler & Google Meet Integration
    ax = axes[1, 1]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 8)
    ax.axis('off')
    ax.add_patch(FancyBboxPatch((0.2, 0.2), 9.6, 7.6, boxstyle="round,pad=0.1", ec='#94a3b8', fc='white', lw=1.5))
    ax.add_patch(patches.Rectangle((0.2, 7.0), 9.6, 0.8, fc='#0f172a'))
    ax.text(0.6, 7.4, "Schedule Video Interview (Google Meet)", color='#fbbf24', fontsize=10, fontweight='bold')
    
    # Form modal mockup
    ax.add_patch(FancyBboxPatch((1.0, 0.8), 8.0, 5.8, boxstyle="round,pad=0.1", ec='#cbd5e1', fc='#f8fafc', lw=1.5))
    ax.text(1.5, 6.1, "Candidate: John Doe (Senior Full Stack Engineer)", fontsize=9.5, fontweight='bold', color='#1e293b')
    ax.text(1.5, 5.4, "Date of Interview:", fontsize=8.5, fontweight='bold', color='#475569')
    ax.add_patch(FancyBboxPatch((1.5, 4.8), 3.4, 0.5, boxstyle="round,pad=0.05", ec='#94a3b8', fc='white', lw=1))
    ax.text(1.7, 5.05, "📅 2026-10-25", fontsize=8, color='#0f172a')
    
    ax.text(5.3, 5.4, "Time Slot (IST):", fontsize=8.5, fontweight='bold', color='#475569')
    ax.add_patch(FancyBboxPatch((5.3, 4.8), 3.3, 0.5, boxstyle="round,pad=0.05", ec='#94a3b8', fc='white', lw=1))
    ax.text(5.5, 5.05, "⏰ 02:00 PM - 03:00 PM", fontsize=8, color='#0f172a')

    ax.text(1.5, 4.3, "Meeting Platform Integration:", fontsize=8.5, fontweight='bold', color='#475569')
    ax.add_patch(FancyBboxPatch((1.5, 3.2), 7.0, 0.9, boxstyle="round,pad=0.05", ec='#b45309', fc='#fef3c7', lw=1.2))
    ax.text(1.8, 3.8, "🔗 Google Meet Auto-Link Generation Enabled", fontsize=8.5, fontweight='bold', color='#92400e')
    ax.text(1.8, 3.45, "Link: https://meet.google.com/xyz-qwer-abc", fontsize=8, color='#1e40af')

    ax.text(1.5, 2.7, "Notification Dispatch:", fontsize=8.5, fontweight='bold', color='#475569')
    ax.text(1.8, 2.3, "☑ Send email invite with calendar attachment to Candidate (Nodemailer)", fontsize=7.5, color='#334155')
    ax.text(1.8, 1.95, "☑ Send confirmation copy to Recruiter email", fontsize=7.5, color='#334155')

    ax.add_patch(FancyBboxPatch((3.5, 1.1), 3.0, 0.6, boxstyle="round,pad=0.05", ec='#15803d', fc='#16a34a', lw=1))
    ax.text(5.0, 1.4, "Confirm & Dispatch Invite", ha='center', va='center', fontsize=8.5, fontweight='bold', color='white')

    ax.set_title("Layout 4: Interview Scheduler & Google Meet Integration", fontsize=11, fontweight='bold', pad=8)

    fig.suptitle("Figure 5.1: NextHire - Screen Layouts & Wireframes", fontsize=14, fontweight='bold', y=0.98)
    save_fig(fig, "screen_layouts_overview.png")

# Run all diagram generations
create_use_case_diagram()
create_activity_diagram()
create_class_diagram()
create_system_flowchart()
create_fdd()
create_dfd_level_0()
create_dfd_level_1()
create_dfd_level_2()
create_screen_layouts()

print("ALL 9 DIAGRAMS GENERATED SUCCESSFULLY!")
