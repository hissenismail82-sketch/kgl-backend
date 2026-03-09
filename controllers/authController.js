const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.renderLoginPage =  (req, res) => {
    res.sendFile(path.join(__dirname, "..", "..", "views/login.html"));
}

// REGISTER (Only for initial setup or manager creation)
exports.register = async (req, res) => {
    try {
        const { name, role, branch, email, contact, password } = req.body;
        const normalizedEmail = (email || contact || "").trim().toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).json({ message: "Email is required" });
        }

        if (!/^.{5}$/.test(String(password || ""))) {
            return res.status(400).json({ message: "Password must be exactly 5 characters" });
        }

        const exactEmailRegex = new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i");
        const existingUser = await User.findOne({
            $or: [{ email: exactEmailRegex }, { contact: exactEmailRegex }]
        });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            role,
            branch,
            email: normalizedEmail,
            contact: normalizedEmail,
            password: hashedPassword
        });

        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { email, contact, password } = req.body;
        const normalizedEmail = (email || contact || "").trim().toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).json({ message: "Email is required" });
        }

        if (!/^.{5}$/.test(String(password || ""))) {
            return res.status(400).json({ message: "Password must be exactly 5 characters" });
        }

        const exactEmailRegex = new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i");
        const user = await User.findOne({
            $or: [{ email: exactEmailRegex }, { contact: exactEmailRegex }]
        });
        if (!user) return res.status(400).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({ token, role: user.role });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
