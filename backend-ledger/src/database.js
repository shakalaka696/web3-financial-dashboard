// src/database.js
const { DataSource } = require("typeorm");
require("dotenv").config();
const WalletSchema = require("./models/Wallet"); // This is your EntitySchema
const LedgerSchema = require("./models/Ledger"); 

const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
  synchronize: true,
  logging: true,
  entities: [WalletSchema, LedgerSchema], // Register the schemas here
});

module.exports = AppDataSource;

