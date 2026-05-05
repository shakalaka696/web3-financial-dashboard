const { ethers } = require("ethers");
const jwt = require("jsonwebtoken");
const AppDataSource = require("../database");
const Wallet = require("../models/Wallet");

const getNonce = async (req, res) => {
  const { address } = req.params;
  const walletRepo = AppDataSource.getRepository("Wallet");

  try {
    let user = await walletRepo.findOneBy({ address });
    
    // If it's a new user, we create their wallet record now
    if (!user) {
      user = walletRepo.create({ address, balance: "0" });
    }

    // Generate a random nonce
    user.nonce = Math.floor(Math.random() * 1000000).toString();
    await walletRepo.save(user);

    res.json({ message: `Sign this message to log in: ${user.nonce}`, nonce: user.nonce });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const verifySignature = async (req, res) => {
  const { address, signature } = req.body;
  const walletRepo = AppDataSource.getRepository("Wallet");

  try {
    const user = await walletRepo.findOneBy({ address });
    if (!user || !user.nonce) return res.status(400).json({ error: "Nonce not found. Please request a nonce first." });

    // Cryptographic Magic: Recover the address that signed this nonce
    const message = `Sign this message to log in: ${user.nonce}`;
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({ error: "Invalid signature" });
    }

    // Success! Clear the nonce and issue a JWT
    user.nonce = null;
    await walletRepo.save(user);

    const token = jwt.sign({ address }, process.env.JWT_SECRET || "supersecret", { expiresIn: "1d" });
    res.json({ token, message: "Logged in successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getNonce, verifySignature };