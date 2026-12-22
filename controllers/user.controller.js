import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .populate("profile.company", "name location")
      .populate("applications", "job status createdAt");
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) { next(err); }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate("profile.company", "name location")
      .populate("applications", "job status createdAt");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user });
  } catch (err) { next(err); }
};

export const createUser = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, phoneNumber, experience, password, role,
      profile, applications,
    } = req.body;

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      experience: experience !== undefined ? Number(experience) : 0,
      password: hashedPassword,
      role,
      profile: {
        bio: profile?.bio,
        skills: profile?.skills || [],
        resume: profile?.resume,
        resumeOriginalName: profile?.resumeOriginalName,
        company: profile?.company,
        designation: profile?.designation,
        location: profile?.location,
        profilePhoto: profile?.profilePhoto ?? "",
      },
      applications: applications || [],
    });

    const populated = await User.findById(user._id)
      .populate("profile.company", "name location")
      .populate("applications", "job status createdAt");

    res.status(201).json({ success: true, message: "User created", data: populated });
  } catch (err) { next(err); }
};

export const updateUser = async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, phoneNumber, experience, password, role,
      profile, applications,
    } = req.body;

    const existing = await User.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: "User not found" });

    const updatedProfile = {
      bio: profile?.bio !== undefined ? profile.bio : existing.profile?.bio,
      skills: profile?.skills !== undefined ? profile.skills : existing.profile?.skills || [],
      resume: profile?.resume !== undefined ? profile.resume : existing.profile?.resume,
      resumeOriginalName: profile?.resumeOriginalName !== undefined ? profile.resumeOriginalName : existing.profile?.resumeOriginalName,
      company: profile?.company !== undefined ? profile.company : existing.profile?.company,
      designation: profile?.designation !== undefined ? profile.designation : existing.profile?.designation,
      location: profile?.location !== undefined ? profile.location : existing.profile?.location,
      profilePhoto: profile?.profilePhoto !== undefined ? profile.profilePhoto : (existing.profile?.profilePhoto ?? ""),
    };

    let newPassword = existing.password;
    if (password !== undefined) {
      newPassword = await hashPassword(password);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        firstName: firstName !== undefined ? firstName : existing.firstName,
        lastName: lastName !== undefined ? lastName : existing.lastName,
        email: email !== undefined ? email : existing.email,
        phoneNumber: phoneNumber !== undefined ? phoneNumber : existing.phoneNumber,
        experience: experience !== undefined ? Number(experience) : existing.experience,
        password: newPassword,
        role: role !== undefined ? role : existing.role,
        profile: updatedProfile,
        applications: applications !== undefined ? applications : existing.applications,
      },
      { new: true, runValidators: true }
    )
      .populate("profile.company", "name location")
      .populate("applications", "job status createdAt");

    res.status(200).json({ success: true, message: "User updated", data: user });
  } catch (err) { next(err); }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User deleted", data: { _id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email } });
  } catch (err) { next(err); }
};
