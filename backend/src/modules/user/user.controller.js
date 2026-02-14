const service = require("./user.service");

exports.bootstrapSuperAdmin = async (req, res) => {
  if (await service.superAdminExists()) {
    return res.status(403).json({ message: "Already exists" });
  }
  const admin = await service.createSuperAdmin(req.body);
  res.json(admin);
};

exports.createUser = async (req, res) => {
  if (!["COMPANY_ADMIN", "SUPER_ADMIN"].includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const user = await service.createCompanyUser(req.user.company_id, req.body);
  res.json(user);
};

exports.listUsers = async (req, res) => {
  const users = await service.listCompanyUsers(req.user.company_id);
  res.json(users);
};
