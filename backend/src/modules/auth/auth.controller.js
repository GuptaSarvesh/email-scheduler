const jwt = require("jsonwebtoken");
const service = require("./auth.service");

exports.register = async (req, res) => {
  try {
    const user = await service.registerCompany(req.body);
    res.json(user);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

exports.login = async (req, res) => {
  try {
    const user = await service.login(req.body);

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email, // 🔥 THIS WAS MISSING
        role: user.role,
        company_id: user.company_id,
        company_name: user.company_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({ token });
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};
