const AppDataSource = require("../database");
const Wallet = require("../models/Wallet");
const Ledger = require("../models/Ledger");

const transferFunds = async (fromAddress, toAddress, amount) => {
  return await AppDataSource.transaction(async (manager) => {
    
    // 1. Find and lock wallets
    const sender = await manager.findOne(Wallet, {
      where: { address: fromAddress },
      lock: { mode: "pessimistic_write" }
    });
    const receiver = await manager.findOne(Wallet, {
      where: { address: toAddress }
    });

    if (!sender || !receiver) throw new Error("Wallet not found");
    if (parseFloat(sender.balance) < amount) throw new Error("Insufficient funds");

    // 2. Update Balances
    sender.balance = (parseFloat(sender.balance) - amount).toString();
    receiver.balance = (parseFloat(receiver.balance) + amount).toString();

    // 3. Create Ledger Entries (The Paper Trail)
    const senderEntry = {
      wallet: sender,
      amount: (amount * -1).toString(), 
      toAddress: toAddress, // <--- ADD THIS: Saves recipient to the sender's history
      type: "TRANSFER",
      description: `Sent to ${toAddress}`
    };

    const receiverEntry = {
      wallet: receiver,
      amount: amount.toString(), 
      toAddress: fromAddress, // <--- ADD THIS: Saves sender to the receiver's history
      type: "TRANSFER",
      description: `Received from ${fromAddress}`
    };

    // 4. Save Everything Together
    // Note: We use the Ledger schema object directly for safety
    await manager.save(Wallet, [sender, receiver]);
    await manager.save(Ledger, [senderEntry, receiverEntry]);

    return { 
        success: true, 
        message: "Transfer recorded in ledger",
        newBalance: sender.balance 
    };
  });
};

module.exports = { transferFunds };