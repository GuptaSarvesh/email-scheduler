const jwt = require("jsonwebtoken");
const authService = require("./auth.service");

exports.register = async (req, res) => {
  try {
    const user = await authService.register(req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const user = await authService.login(req.body);

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        company_name: user.company_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};
