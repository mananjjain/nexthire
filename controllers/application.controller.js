import { Application } from "../models/application.model.js";

export const getAllApplications = async (req, res, next) => {
  try {
    const applications = await Application.find()
      .populate("job", "title salary location company")
      .populate("applicant", "firstName lastName email phoneNumber role");
    res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (err) { next(err); }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("job", "title salary location company")
      .populate("applicant", "firstName lastName email phoneNumber role");
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.status(200).json({ success: true, data: application });
  } catch (err) { next(err); }
};

export const createApplication = async (req, res, next) => {
  try {
    const { job, applicant, status } = req.body;

    const application = await Application.create({
      job,
      applicant,
      status: status || "pending",
    });

    const populated = await Application.findById(application._id)
      .populate("job", "title salary location company")
      .populate("applicant", "firstName lastName email phoneNumber role");

    res.status(201).json({ success: true, message: "Application created", data: populated });
  } catch (err) { next(err); }
};

export const updateApplication = async (req, res, next) => {
  try {
    const existing = await Application.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "Application not found" });

    const { job, applicant, status } = req.body;

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        job: job !== undefined ? job : existing.job,
        applicant: applicant !== undefined ? applicant : existing.applicant,
        status: status !== undefined ? status : existing.status,
      },
      { new: true, runValidators: true }
    )
      .populate("job", "title salary location company")
      .populate("applicant", "firstName lastName email phoneNumber role");

    res.status(200).json({ success: true, message: "Application updated", data: application });
  } catch (err) { next(err); }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.status(200).json({ success: true, message: "Application deleted", data: { _id: application._id, job: application.job, applicant: application.applicant, status: application.status } });
  } catch (err) { next(err); }
};
