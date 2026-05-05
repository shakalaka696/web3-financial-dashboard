const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Ledger",
  tableName: "ledger_entries",
  columns: {
    id: { primary: true, type: "uuid", generated: "uuid" },
    amount: { type: "decimal", precision: 20, scale: 8 },
    toAddress: { type: "varchar", nullable: true }, // <--- ADD THIS LINE
    type: { type: "varchar" }, 
    description: { type: "varchar" },
    createdAt: { type: "timestamp", createDate: true },
  },
  relations: {
    wallet: {
      target: "Wallet",
      type: "many-to-one",
      joinColumn: true,
      onDelete: "CASCADE",
    },
  },
});