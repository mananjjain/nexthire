import { Router } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User } from "../models/user.model.js";
import { EmailVerificationToken } from "../models/emailVerificationToken.model.js";
import { Candidate } from "../models/candidate.model.js";
import { Recruiter } from "../models/recruiter.model.js";
import { Company } from "../models/company.model.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { isAuthenticated } from "../utils/authMiddleware.js";
import multer from "multer";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { sendVerificationEmail } from "../services/emailService.js";
import { requireVerifiedEmail } from "../utils/verifiedEmailMiddleware.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  },
});

const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  return userObj;
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.SECRET_KEY, {
    expiresIn: "7d",
  });
};

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const resendRequests = new Map();
const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

const hashVerificationToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const issueVerificationToken = async (user) => {
  const code = crypto.randomInt(100000, 1000000).toString();
  await EmailVerificationToken.deleteMany({ userId: user._id });
  await EmailVerificationToken.create({
    userId: user._id,
    tokenHash: hashVerificationToken(code),
    expiresAt: new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS),
  });
  await sendVerificationEmail({
    email: user.email,
    name: `${user.firstName} ${user.lastName}`.trim(),
    code,
  });
};

router.post("/register", upload.single("resume"), async (req, res, next) => {
  try {
    const normalize = (value) => (typeof value === "string" ? value.trim() : "");
    const rawProfile = typeof req.body.profile === "string"
      ? JSON.parse(req.body.profile)
      : (req.body.profile || {});

    const firstName = normalize(req.body.firstName);
    const lastName = normalize(req.body.lastName);
    const email = normalize(req.body.email).toLowerCase();
    const phoneNumber = normalize(req.body.phoneNumber);
    const experience = Number(req.body.experience || 0);
    const password = normalize(req.body.password);
    const role = normalize(req.body.role);
    const profile = rawProfile || {};

    if (!firstName || !lastName || !email || !phoneNumber || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: firstName, lastName, email, phoneNumber, password, role",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (Number.isNaN(Number(phoneNumber)) || Number(phoneNumber) <= 0 || String(phoneNumber).replace(/\D/g, "").length < 10) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain at least 10 digits.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const effectiveRole = role === "student" ? "candidate" : role;

    if (!["candidate", "recruiter", "admin"].includes(effectiveRole)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either 'candidate', 'recruiter', or 'admin'",
      });
    }

    if (effectiveRole === "recruiter") {
      const companyName = normalize(profile.companyName);
      const designation = normalize(profile.designation);
      const location = normalize(profile.location);

      if (!companyName || !designation || !location) {
        return res.status(400).json({
          success: false,
          message: "Company name, designation, and location are required for recruiters.",
        });
      }
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    let resume = profile.resume;
    let resumeOriginalName = profile.resumeOriginalName;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer, "job-portal/resumes", req.file.originalname);
      resume = uploadResult.secure_url;
      resumeOriginalName = req.file.originalname;
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      firstName,
      lastName,
      email,
      phoneNumber: Number(phoneNumber),
      experience: Number.isFinite(experience) ? Math.max(0, experience) : 0,
      password: hashedPassword,
      role: effectiveRole,
      profile: {
        bio: normalize(profile?.bio),
        skills: Array.isArray(profile?.skills) ? profile.skills.map((skill) => normalize(skill)).filter(Boolean) : [],
        resume,
        resumeOriginalName,
        company: undefined,
        profilePhoto: normalize(profile?.profilePhoto),
        designation: normalize(profile?.designation),
        location: normalize(profile?.location),
      },
      applications: [],
    });

    if (effectiveRole === "candidate") {
      await Candidate.create({
        firstName,
        lastName,
        email,
        phone: phoneNumber,
        userId: user._id,
        skills: profile?.skills || [],
        resume,
        resumeOriginalName,
        applications: [],
        savedJobs: [],
        profilePhoto: profile?.profilePhoto ?? "",
      });
    }

    if (role === "recruiter" && profile?.companyName) {
      let company = await Company.findOne({ name: profile.companyName.trim() });
      if (!company) {
        company = await Company.create({
          name: profile.companyName.trim(),
          userId: user._id,
        });
      }
      await User.findByIdAndUpdate(user._id, { "profile.company": company._id });
      await Recruiter.findOneAndUpdate(
        { userId: user._id },
        {
          firstName,
          lastName,
          email,
          phone: Number(phoneNumber),
          userId: user._id,
          company: company._id,
          location: normalize(profile.location),
          designation: normalize(profile.designation),
          postedJobs: [],
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const populated = await User.findById(user._id)
      .populate("profile.company", "name location")
      .populate("applications", "job status createdAt");

    await issueVerificationToken(user);

    res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email address.",
      emailVerified: false,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password.trim() : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email })
      .populate("profile.company", "name location")
      .populate("applications", "job status createdAt");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        emailVerified: false,
        message: "Please verify your email before logging in.",
      });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/verify-email", async (req, res, next) => {
  try {
    const token = typeof req.query.token === "string" ? req.query.token : "";
    if (!token) {
      return res.status(400).json({ success: false, message: "Invalid verification link." });
    }

    const verification = await EmailVerificationToken.findOne({
      tokenHash: hashVerificationToken(token),
    });
    if (!verification) {
      return res.status(400).json({ success: false, message: "Invalid verification link." });
    }
    if (verification.expiresAt.getTime() <= Date.now()) {
      await verification.deleteOne();
      return res.status(400).json({ success: false, message: "Verification link has expired." });
    }

    const user = await User.findById(verification.userId);
    if (!user) {
      await verification.deleteOne();
      return res.status(400).json({ success: false, message: "Invalid verification link." });
    }
    if (user.emailVerified) {
      await verification.deleteOne();
      return res.status(200).json({ success: true, message: "Email is already verified." });
    }

    user.emailVerified = true;
    await user.save();
    await verification.deleteOne();
    return res.status(200).json({ success: true, message: "Email verified successfully." });
  } catch (err) {
    next(err);
  }
});

router.post("/verify-email", async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
    if (!email || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ success: false, message: "Email and a valid six-digit verification code are required." });
    }

    const user = await User.findOne({ email });
    const verification = user
      ? await EmailVerificationToken.findOne({ userId: user._id, tokenHash: hashVerificationToken(code) })
      : null;
    if (!verification) {
      return res.status(400).json({ success: false, message: "Invalid verification code." });
    }
    if (verification.expiresAt.getTime() <= Date.now()) {
      await verification.deleteOne();
      return res.status(400).json({ success: false, message: "Verification code has expired." });
    }
    if (user.emailVerified) {
      await verification.deleteOne();
      return res.status(200).json({ success: true, message: "Email is already verified." });
    }

    user.emailVerified = true;
    await user.save();
    await verification.deleteOne();
    return res.status(200).json({ success: true, message: "Email verified successfully." });
  } catch (err) {
    next(err);
  }
});

router.post("/resend-verification", async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const genericResponse = {
      success: true,
      message: "If an unverified account exists for this email, a verification email has been sent.",
    };
    if (!email) return res.status(200).json(genericResponse);

    const lastRequest = resendRequests.get(email) || 0;
    if (Date.now() - lastRequest < RESEND_COOLDOWN_MS) {
      return res.status(429).json({ success: false, message: "Please wait 60 seconds before requesting another email." });
    }
    resendRequests.set(email, Date.now());

    const user = await User.findOne({ email });
    if (!user || user.emailVerified) return res.status(200).json(genericResponse);

    await issueVerificationToken(user);
    return res.status(200).json(genericResponse);
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

router.get("/me", isAuthenticated, requireVerifiedEmail, (req, res) => {
  res.status(200).json({
    success: true,
    data: sanitizeUser(req.user),
  });
});

export default router;
