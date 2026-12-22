import { Job } from "../models/job.model.js";

export const getAllJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate("company", "name location website")
      .populate("created_by", "firstName lastName email role")
      .populate("applications", "applicant status createdAt");
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (err) { next(err); }
};

export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("company", "name location website")
      .populate("created_by", "firstName lastName email role")
      .populate("applications", "applicant status createdAt");
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, data: job });
  } catch (err) { next(err); }
};

export const createJob = async (req, res, next) => {
  try {
    const {
      title, description, requirements, salary, experienceLevel,
      location, jobType, position, company, created_by, applications,
    } = req.body;

    const job = await Job.create({
      title,
      description,
      requirements: requirements || [],
      salary,
      experienceLevel,
      location,
      jobType,
      position,
      company,
      created_by,
      applications: applications || [],
    });

    const populated = await Job.findById(job._id)
      .populate("company", "name location website")
      .populate("created_by", "firstName lastName email role")
      .populate("applications", "applicant status createdAt");

    res.status(201).json({ success: true, message: "Job created", data: populated });
  } catch (err) { next(err); }
};

export const updateJob = async (req, res, next) => {
  try {
    const existing = await Job.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "Job not found" });

    const {
      title, description, requirements, salary, experienceLevel,
      location, jobType, position, company, created_by, applications,
    } = req.body;

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        title: title !== undefined ? title : existing.title,
        description: description !== undefined ? description : existing.description,
        requirements: requirements !== undefined ? requirements : existing.requirements,
        salary: salary !== undefined ? salary : existing.salary,
        experienceLevel: experienceLevel !== undefined ? experienceLevel : existing.experienceLevel,
        location: location !== undefined ? location : existing.location,
        jobType: jobType !== undefined ? jobType : existing.jobType,
        position: position !== undefined ? position : existing.position,
        company: company !== undefined ? company : existing.company,
        created_by: created_by !== undefined ? created_by : existing.created_by,
        applications: applications !== undefined ? applications : existing.applications,
      },
      { new: true, runValidators: true }
    )
      .populate("company", "name location website")
      .populate("created_by", "firstName lastName email role")
      .populate("applications", "applicant status createdAt");

    res.status(200).json({ success: true, message: "Job updated", data: job });
  } catch (err) { next(err); }
};

export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, message: "Job deleted", data: { _id: job._id, title: job.title, company: job.company, location: job.location } });
  } catch (err) { next(err); }
};
