const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Wallet",
  tableName: "wallets",
  columns: {
    id: { primary: true, type: "uuid", generated: "uuid" },
    address: { type: "varchar", unique: true }, // User's public key
    balance: { type: "decimal", precision: 20, scale: 8, default: 0 },
    // Add this to the columns object in your Wallet.js
  nonce: { type: "varchar", nullable: true },
  },
  checks: [
    { expression: '"balance" >= 0' } // Database-level safety
  ]
});