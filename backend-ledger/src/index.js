const express = require("express");
const cors = require('cors'); 
const AppDataSource = require("./database"); 
// FIX 1: Import the schema object directly (No curly braces because it's the default export)
const Wallet = require("./models/Wallet"); 
const { handleTransfer, getHistory } = require("./controllers/walletController");
const { getNonce, verifySignature } = require("./controllers/authController");
const verifyToken = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// Initialize DB then setup routes and listen
AppDataSource.initialize()
  .then(() => {
    console.log("✅ Neon DB Connected Successfully");

    // FIX 2: Use the Wallet schema object to get the repository
    const walletRepo = AppDataSource.getRepository(Wallet);

    // Define your routes INSIDE the .then() block
    app.post("/api/transfer", verifyToken, handleTransfer);
    app.get("/api/history/:address", getHistory);
    app.get("/api/auth/nonce/:address", getNonce);
    app.post("/api/auth/verify", verifySignature);

    // Balance Route
    app.get("/api/balance/:address", async (req, res) => {
      try {
        const { address } = req.params;
        
        // Find the wallet by the address string
        const wallet = await walletRepo.findOne({ 
          where: { address: address } 
        });

        if (!wallet) {
          return res.status(404).json({ error: "Wallet not found in database" });
        }

        res.json({ balance: wallet.balance });
      } catch (error) {
        console.error("Balance Route Error:", error);
        res.status(500).json({ error: "Server error fetching balance" });
      }
    });

    app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
  })
  .catch((err) => {
    console.error("❌ Database connection error:", err);
  });