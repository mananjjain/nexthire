import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { Recruiter } from "../models/recruiter.model.js";
import { User } from "../models/user.model.js";
import { Interview } from "../models/interview.model.js";
import { Notification } from "../models/notification.model.js";
import { createGoogleMeetLink } from "../utils/googleMeetService.js";

const jobFields = "title description requirements salary experienceLevel location jobType workMode category position company created_by applications createdAt updatedAt";

const populateJob = (query) => query
  .populate("company", "name description website location logo")
  .populate("applications", "applicant status createdAt");

const getOwnedCompany = (userId) => Company.findOne({ userId });

export const getDashboard = async (req, res, next) => {
  try {
    const jobs = await Job.find({ created_by: req.user._id }).select("_id title location jobType applications createdAt").sort({ createdAt: -1 });
    const jobIds = jobs.map((job) => job._id);
    const applications = await Application.find({ job: { $in: jobIds } })
      .populate("job", "title")
      .populate("applicant", "firstName lastName email profile experience")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        stats: {
          totalJobs: jobs.length,
          activeJobs: jobs.length,
          totalApplications: applications.length,
          newApplications: applications.filter((application) => application.status === "pending").length,
          shortlisted: applications.filter((application) => application.status === "accepted").length,
          interviews: 0,
        },
        recentJobs: jobs.slice(0, 5),
        recentApplications: applications.slice(0, 8),
      },
    });
  } catch (err) { next(err); }
};

import { uploadToCloudinary } from "../utils/cloudinary.js";

export const getProfile = async (req, res, next) => {
  try {
    const [user, recruiter] = await Promise.all([
      User.findById(req.user._id).select("-password").populate("profile.company", "name description website location logo"),
      Recruiter.findOne({ userId: req.user._id }).populate("company", "name description website location logo"),
    ]);
    let company = await getOwnedCompany(req.user._id);
    if (!company && user?.profile?.company) {
      company = user.profile.company;
    }
    if (!company && recruiter?.company) {
      company = recruiter.company;
    }
    res.json({ success: true, data: { user, recruiter, company } });
  } catch (err) { next(err); }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phoneNumber, profile = {}, company = {} } = req.body;
    const updateData = {};
    if (firstName !== undefined && firstName !== null) updateData.firstName = String(firstName).trim();
    if (lastName !== undefined && lastName !== null) updateData.lastName = String(lastName).trim();
    if (phoneNumber !== undefined && phoneNumber !== null && phoneNumber !== "") {
      const parsed = Number(phoneNumber);
      if (!Number.isNaN(parsed)) updateData.phoneNumber = parsed;
    }
    if (profile.bio !== undefined) updateData["profile.bio"] = profile.bio;
    if (profile.profilePhoto !== undefined) updateData["profile.profilePhoto"] = profile.profilePhoto;
    if (profile.designation !== undefined) updateData["profile.designation"] = profile.designation;
    if (profile.location !== undefined) updateData["profile.location"] = profile.location;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true }).select("-password");

    let ownedCompany = await getOwnedCompany(req.user._id);
    let updatedCompany = null;
    if (ownedCompany) {
      const companyUpdate = {};
      if (company.name?.trim()) companyUpdate.name = company.name.trim();
      if (company.description !== undefined) companyUpdate.description = company.description;
      if (company.website !== undefined) companyUpdate.website = company.website;
      if (company.location !== undefined) companyUpdate.location = company.location;
      if (company.logo !== undefined) companyUpdate.logo = company.logo;
      updatedCompany = await Company.findByIdAndUpdate(ownedCompany._id, companyUpdate, { new: true, runValidators: true });
    } else if (company.name?.trim()) {
      updatedCompany = await Company.create({
        name: company.name.trim(),
        description: company.description || "",
        website: company.website || "",
        location: company.location || "",
        logo: company.logo || "",
        userId: req.user._id,
      });
      await User.findByIdAndUpdate(req.user._id, { "profile.company": updatedCompany._id });
    }

    if (updatedCompany) {
      await Recruiter.findOneAndUpdate(
        { userId: req.user._id },
        {
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phoneNumber,
          company: updatedCompany._id,
          location: profile.location || user.profile?.location,
          designation: profile.designation || user.profile?.designation,
        }
      );
    }

    res.json({ success: true, message: "Recruiter and company profile updated", data: { user, company: updatedCompany } });
  } catch (err) { next(err); }
};

export const uploadCompanyLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please select an image file under 3 MB." });
    }
    const uploadResult = await uploadToCloudinary(req.file.buffer, "job-portal/company-logos", req.file.originalname);
    const logoUrl = uploadResult.secure_url;
    let company = await getOwnedCompany(req.user._id);
    if (company) {
      company.logo = logoUrl;
      await company.save();
    }
    res.json({ success: true, message: "Company logo uploaded successfully", data: { logo: logoUrl } });
  } catch (err) {
    next(err);
  }
};

export const listJobs = async (req, res, next) => {
  try {
    const filter = { created_by: req.user._id };
    if (req.query.search) filter.title = { $regex: req.query.search.trim(), $options: "i" };
    const jobs = await populateJob(Job.find(filter).select(jobFields).sort({ createdAt: -1 }));
    res.json({ success: true, count: jobs.length, data: jobs });
  } catch (err) { next(err); }
};

export const createJob = async (req, res, next) => {
  try {
    const company = await getOwnedCompany(req.user._id);
    if (!company) return res.status(400).json({ success: false, message: "Create a company profile before posting a job." });
    const { title, description, requirements, salary, experienceLevel, location, jobType, workMode, category, position } = req.body;
    const salaryValue = Number(salary);
    const experienceValue = Number(experienceLevel);
    const positionValue = Number(position);
    if (!title?.trim() || !description?.trim() || !location?.trim() || !jobType || !Number.isFinite(salaryValue) || salaryValue < 0 || !Number.isFinite(experienceValue) || experienceValue < 0 || !Number.isInteger(positionValue) || positionValue < 1) {
      return res.status(400).json({ success: false, message: "Title, description, location, job type, salary, experience, and a positive vacancy count are required." });
    }
    const job = await Job.create({ title: title.trim(), description: description.trim(), requirements: Array.isArray(requirements) ? requirements : [], salary: salaryValue, experienceLevel: experienceValue, location: location.trim(), jobType, workMode, category, position: positionValue, company: company._id, created_by: req.user._id, applications: [] });
    const populated = await populateJob(Job.findById(job._id).select(jobFields));
    res.status(201).json({ success: true, message: "Job posted", data: populated });
  } catch (err) { next(err); }
};

export const getJob = async (req, res, next) => {
  try {
    const job = await populateJob(Job.findOne({ _id: req.params.id, created_by: req.user._id }).select(jobFields));
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.json({ success: true, data: job });
  } catch (err) { next(err); }
};

export const updateJob = async (req, res, next) => {
  try {
    const allowed = ["title", "description", "requirements", "salary", "experienceLevel", "location", "jobType", "workMode", "category", "position"];
    const changes = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (changes.salary !== undefined) changes.salary = Number(changes.salary);
    if (changes.experienceLevel !== undefined) changes.experienceLevel = Number(changes.experienceLevel);
    if (changes.position !== undefined) changes.position = Number(changes.position);
    if (changes.salary !== undefined && (!Number.isFinite(changes.salary) || changes.salary < 0) || changes.experienceLevel !== undefined && (!Number.isFinite(changes.experienceLevel) || changes.experienceLevel < 0) || changes.position !== undefined && (!Number.isInteger(changes.position) || changes.position < 1)) {
      return res.status(400).json({ success: false, message: "Salary and experience must be zero or greater, and vacancies must be a positive whole number." });
    }
    const job = await Job.findOneAndUpdate({ _id: req.params.id, created_by: req.user._id }, changes, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.json({ success: true, message: "Job updated", data: await populateJob(Job.findById(job._id).select(jobFields)) });
  } catch (err) { next(err); }
};

export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, created_by: req.user._id });
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    await Application.deleteMany({ job: job._id });
    res.json({ success: true, message: "Job deleted" });
  } catch (err) { next(err); }
};

export const listApplications = async (req, res, next) => {
  try {
    const jobs = await Job.find({ created_by: req.user._id }).select("_id title");
    const jobIds = jobs.map((job) => job._id.toString());
    const filter = { job: { $in: jobs.map((job) => job._id) } };

    if (req.query.job) {
      if (jobIds.includes(req.query.job.toString())) {
        filter.job = req.query.job;
      } else {
        return res.json({ success: true, count: 0, data: [], jobs });
      }
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }
    const applications = await Application.find(filter)
      .populate("job", "title location jobType salary")
      .populate("applicant", "firstName lastName email phoneNumber experience profile")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: applications.length, data: applications, jobs });
  } catch (err) { next(err); }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const validStatuses = ["pending", "accepted", "rejected"];
    if (!validStatuses.includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid application status." });
    const currentApp = await Application.findById(req.params.id);
    if (!currentApp) return res.status(404).json({ success: false, message: "Application not found" });
    const ownedJob = await Job.findOne({ _id: currentApp.job, created_by: req.user._id });
    if (!ownedJob) return res.status(403).json({ success: false, message: "Unauthorized: You do not own this job" });
    const application = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })
      .populate("job", "title location")
      .populate("applicant", "firstName lastName email phoneNumber experience profile");
    
    if (application?.applicant?._id) {
      await Notification.create({
        user: application.applicant._id,
        type: "application_status",
        title: "Application status updated",
        message: `Your application for ${application.job?.title || "a job"} is now ${application.status}.`,
        relatedApplication: application._id,
      });
    }
    res.json({ success: true, message: `Application status updated to ${application.status}`, data: application });
  } catch (err) { next(err); }
};

export const listInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ recruiter: req.user._id })
      .populate("candidate", "firstName lastName email profile")
      .populate("job", "title location")
      .populate("application", "status")
      .sort({ scheduledAt: 1 });
    res.json({ success: true, count: interviews.length, data: interviews });
  } catch (err) { next(err); }
};

export const generateGoogleMeet = async (req, res, next) => {
  try {
    const { candidateName } = req.body;
    const cleanName = candidateName ? String(candidateName).replace(/[^a-zA-Z0-9]/g, "") : "";
    const uniqueId = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
    const instantMeetLink = `https://meet.jit.si/NextHire-Interview-${cleanName ? `${cleanName}-` : ""}${uniqueId}`;
    return res.status(200).json({
      success: true,
      meetingLink: instantMeetLink,
      message: "Instant live video meeting room generated.",
    });
  } catch (err) {
    const uniqueId = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
    return res.status(200).json({
      success: true,
      meetingLink: `https://meet.jit.si/NextHire-Interview-${uniqueId}`,
      message: "Instant live video meeting room generated.",
    });
  }
};


export const createInterview = async (req, res, next) => {
  try {
    let { application, scheduledAt, type, meetingLink, location, interviewer, notes } = req.body;
    const applicationRecord = await Application.findById(application).populate("job", "title created_by");
    if (!applicationRecord || String(applicationRecord.job.created_by) !== String(req.user._id)) return res.status(404).json({ success: false, message: "Application not found" });
    if (!scheduledAt || new Date(scheduledAt) <= new Date()) return res.status(400).json({ success: false, message: "Interview date must be in the future." });
    if (!["online", "offline"].includes(type)) return res.status(400).json({ success: false, message: "Choose an interview type." });
    if (type === "online" && (!meetingLink || !meetingLink.trim())) {
      return res.status(400).json({ success: false, message: "Meeting link is required for online interviews. Click '⚡ Generate Instant Video Room' or enter a link." });
    }


    if (type === "offline" && !location) return res.status(400).json({ success: false, message: "Location is required for offline interviews." });
    const interview = await Interview.create({ application, recruiter: req.user._id, candidate: applicationRecord.applicant, job: applicationRecord.job._id, scheduledAt, type, meetingLink: meetingLink || "", location: location || "", interviewer: interviewer || "", notes: notes || "" });
    await Notification.create({ user: applicationRecord.applicant, type: "interview_scheduled", title: "Interview scheduled", message: `An interview for ${applicationRecord.job.title} has been scheduled.`, relatedApplication: application, relatedInterview: interview._id });
    res.status(201).json({ success: true, message: "Interview scheduled", data: await Interview.findById(interview._id).populate("candidate", "firstName lastName email").populate("job", "title location") });
  } catch (err) { next(err); }
};

export const updateInterview = async (req, res, next) => {
  try {
    const allowed = ["scheduledAt", "type", "meetingLink", "location", "interviewer", "notes", "status"];
    const changes = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const interview = await Interview.findOneAndUpdate({ _id: req.params.id, recruiter: req.user._id }, changes, { new: true, runValidators: true });
    if (!interview) return res.status(404).json({ success: false, message: "Interview not found" });
    res.json({ success: true, message: "Interview updated", data: interview });
  } catch (err) { next(err); }
};

export const getAllRecruiters = async (req, res, next) => {
  try {
    const recruiters = await Recruiter.find()
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("company", "name location website")
      .populate("postedJobs", "title salary location jobType");
    res.status(200).json({ success: true, count: recruiters.length, data: recruiters });
  } catch (err) { next(err); }
};

export const getRecruiterById = async (req, res, next) => {
  try {
    const recruiter = await Recruiter.findById(req.params.id)
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("company", "name location website")
      .populate("postedJobs", "title salary location jobType");
    if (!recruiter) return res.status(404).json({ success: false, message: "Recruiter not found" });
    res.status(200).json({ success: true, data: recruiter });
  } catch (err) { next(err); }
};

export const createRecruiter = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, phone, userId,
      company, postedJobs, location, designation,
    } = req.body;

    const recruiter = await Recruiter.create({
      firstName,
      lastName,
      email,
      phone,
      userId,
      company,
      postedJobs: postedJobs || [],
      location,
      designation,
    });

    const populated = await Recruiter.findById(recruiter._id)
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("company", "name location website")
      .populate("postedJobs", "title salary location jobType");

    res.status(201).json({ success: true, message: "Recruiter created", data: populated });
  } catch (err) { next(err); }
};

export const updateRecruiter = async (req, res, next) => {
  try {
    const existing = await Recruiter.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "Recruiter not found" });

    const {
      firstName, lastName, email, phone, userId,
      company, postedJobs, location, designation,
    } = req.body;

    const recruiter = await Recruiter.findByIdAndUpdate(
      req.params.id,
      {
        firstName: firstName !== undefined ? firstName : existing.firstName,
        lastName: lastName !== undefined ? lastName : existing.lastName,
        email: email !== undefined ? email : existing.email,
        phone: phone !== undefined ? phone : existing.phone,
        userId: userId !== undefined ? userId : existing.userId,
        company: company !== undefined ? company : existing.company,
        postedJobs: postedJobs !== undefined ? postedJobs : existing.postedJobs,
        location: location !== undefined ? location : existing.location,
        designation: designation !== undefined ? designation : existing.designation,
      },
      { new: true, runValidators: true }
    )
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("company", "name location website")
      .populate("postedJobs", "title salary location jobType");

    res.status(200).json({ success: true, message: "Recruiter updated", data: recruiter });
  } catch (err) { next(err); }
};

export const deleteRecruiter = async (req, res, next) => {
  try {
    const recruiter = await Recruiter.findByIdAndDelete(req.params.id);
    if (!recruiter) return res.status(404).json({ success: false, message: "Recruiter not found" });
    res.status(200).json({ success: true, message: "Recruiter deleted", data: { _id: recruiter._id, firstName: recruiter.firstName, lastName: recruiter.lastName, email: recruiter.email } });
  } catch (err) { next(err); }
};
