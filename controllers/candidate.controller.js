import { Candidate } from "../models/candidate.model.js";

export const getAllCandidates = async (req, res, next) => {
  try {
    const candidates = await Candidate.find()
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("applications", "job status createdAt")
      .populate("savedJobs", "title salary location");
    res.status(200).json({ success: true, count: candidates.length, data: candidates });
  } catch (err) { next(err); }
};

export const getCandidateById = async (req, res, next) => {
  try {
    const candidate = await Candidate.findById(req.params.id)
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("applications", "job status createdAt")
      .populate("savedJobs", "title salary location");
    if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found" });
    res.status(200).json({ success: true, data: candidate });
  } catch (err) { next(err); }
};

export const createCandidate = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, phone, userId,
      skills, experience, education, resume, resumeOriginalName,
      applications, savedJobs, status, profilePhoto,
    } = req.body;

    const candidate = await Candidate.create({
      firstName,
      lastName,
      email,
      phone,
      userId,
      skills: skills || [],
      experience: experience ?? 0,
      education,
      resume,
      resumeOriginalName,
      applications: applications || [],
      savedJobs: savedJobs || [],
      status: status || "active",
      profilePhoto: profilePhoto ?? "",
    });

    const populated = await Candidate.findById(candidate._id)
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("applications", "job status createdAt")
      .populate("savedJobs", "title salary location");

    res.status(201).json({ success: true, message: "Candidate created", data: populated });
  } catch (err) { next(err); }
};

export const updateCandidate = async (req, res, next) => {
  try {
    const existing = await Candidate.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "Candidate not found" });

    const {
      firstName, lastName, email, phone, userId,
      skills, experience, education, resume, resumeOriginalName,
      applications, savedJobs, status, profilePhoto,
    } = req.body;

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      {
        firstName: firstName !== undefined ? firstName : existing.firstName,
        lastName: lastName !== undefined ? lastName : existing.lastName,
        email: email !== undefined ? email : existing.email,
        phone: phone !== undefined ? phone : existing.phone,
        userId: userId !== undefined ? userId : existing.userId,
        skills: skills !== undefined ? skills : existing.skills,
        experience: experience !== undefined ? experience : existing.experience,
        education: education !== undefined ? education : existing.education,
        resume: resume !== undefined ? resume : existing.resume,
        resumeOriginalName: resumeOriginalName !== undefined ? resumeOriginalName : existing.resumeOriginalName,
        applications: applications !== undefined ? applications : existing.applications,
        savedJobs: savedJobs !== undefined ? savedJobs : existing.savedJobs,
        status: status !== undefined ? status : existing.status,
        profilePhoto: profilePhoto !== undefined ? profilePhoto : existing.profilePhoto,
      },
      { new: true, runValidators: true }
    )
      .populate("userId", "firstName lastName email phoneNumber role")
      .populate("applications", "job status createdAt")
      .populate("savedJobs", "title salary location");

    res.status(200).json({ success: true, message: "Candidate updated", data: candidate });
  } catch (err) { next(err); }
};

export const deleteCandidate = async (req, res, next) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found" });
    res.status(200).json({ success: true, message: "Candidate deleted", data: { _id: candidate._id, firstName: candidate.firstName, lastName: candidate.lastName, email: candidate.email } });
  } catch (err) { next(err); }
};
