export const requireVerifiedEmail = (req, res, next) => {
  if (!req.user?.emailVerified) {
    return res.status(403).json({
      success: false,
      emailVerified: false,
      message: "Please verify your email before accessing this resource.",
    });
  }
  next();
};