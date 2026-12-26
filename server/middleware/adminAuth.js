
const adminAuth = (req, res, next) => {
  if (req.userRole !== "admin") {
    return res.status(403).json({
      message: "Admin access required",
      error: true,
      success: false,
    });
  }

  next();
};

export default adminAuth;
