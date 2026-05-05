const Ledger = require("../models/Ledger");
const AppDataSource = require("../database");
const walletService = require("../services/walletService");

const handleTransfer = async (req, res) => {
  // 1. We ONLY take 'to' and 'amount' from the user's input
  const { to, amount } = req.body;

  // 2. We grab the 'from' address from the TOKEN (req.user) 
  // This was set by your verifyToken middleware!
  const from = req.user.address; 

  // Simple validation
  if (!from || !to || !amount || amount <= 0) {
    return res.status(400).json({ error: "Invalid transfer details" });
  }

  try {
    const result = await walletService.transferFunds(from, to, amount);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHistory = async (req, res) => {
  const { address } = req.params;
  try {
    // Explicitly using the Ledger schema object is safer
    const history = await AppDataSource.getRepository(Ledger).find({
      where: { wallet: { address: address } },
      select: ["id", "amount", "toAddress", "type", "description", "createdAt"], // Ensure toAddress is selected
      order: { createdAt: "DESC" }
    });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { handleTransfer, getHistory }; // Export both