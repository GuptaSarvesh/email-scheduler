const userService = require("./user.service");

exports.getProfile = async (req, res) => {
  const user = await userService.getById(req.user.id);
  res.json(user);
};

exports.updateEmailSettings = async (req, res) => {
  const updated = await userService.updateEmailSettings(req.user.id, req.body);
  res.json(updated);
};

exports.listUsers = async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const users = await userService.listByCompany(req.user.company_name);
  res.json(users);
};

exports.createAdmin = async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Admins only" });
  }

  try {
    const admin = await userService.createAdmin(req.body);
    res.json(admin);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.bootstrapAdmin = async (req, res) => {
  const exists = await userService.adminExists();

  if (exists) {
    return res.status(403).json({
      message: "Admin already exists. Bootstrap disabled.",
    });
  }

  const { name, email, password, company_name } = req.body;

  if (!name || !email || !password || !company_name) {
    return res.status(400).json({
      message: "name, email, password and company_name are required",
    });
  }

  try {
    const admin = await userService.createAdmin({
      name,
      email,
      password,
      company_name,
    });

    res.json({
      message: "Bootstrap admin created successfully",
      admin,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
