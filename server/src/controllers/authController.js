import passport from "passport";
import User from "../models/User.js";
import Staff from "../models/Staff.js";
import generateToken from "../utils/generateToken.js";
import { createAuditLog } from "../utils/audit.js";

const sendUserResponse = (res, user, statusCode = 200) => {
  res.status(statusCode).json({
    token: generateToken(user),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

export const signup = async (req, res) => {
  const { name, email, password, phone, role = "User", department, counterNumber } = req.body;

  const allowedSignupRoles = ["User", "Staff"];
  if (!allowedSignupRoles.includes(role)) {
    return res.status(400).json({ message: "Only User and Staff signup is open" });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ message: "Email already registered" });

  const user = await User.create({ name, email, password, phone, role });

  if (role === "Staff") {
    await Staff.create({
      user: user._id,
      department: department || "General",
      counterNumber: counterNumber || 1
    });
  }

  await createAuditLog(user, "SIGNUP", `${role} account created`);
  sendUserResponse(res, user, 201);
};

export const login = async (req, res) => {
  const { email, password, expectedRole } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (expectedRole && user.role !== expectedRole) {
    return res.status(403).json({ message: `Please use the ${user.role} login page` });
  }

  await createAuditLog(user, "LOGIN", `${user.role} logged in`);
  sendUserResponse(res, user);
};

export const createAdminOrManager = async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  if (!["Admin", "Manager"].includes(role)) {
    return res.status(400).json({ message: "Role must be Admin or Manager" });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ message: "Email already registered" });

  const user = await User.create({ name, email, password, phone, role });
  await createAuditLog(req.user, "CREATE_ROLE_USER", `Created ${role}: ${email}`);
  res.status(201).json({ message: `${role} created`, user });
};

export const googleLogin = passport.authenticate("google", {
  scope: ["profile", "email"],
  session: false
});

export const googleCallback = (req, res, next) => {
  passport.authenticate("google", { session: false }, (error, user) => {
    if (error || !user) {
      return res.redirect(`${process.env.CLIENT_URL}/login?error=google_login_failed`);
    }
    const token = generateToken(user);
    res.redirect(`${process.env.CLIENT_URL}/oauth-success?token=${token}`);
  })(req, res, next);
};
