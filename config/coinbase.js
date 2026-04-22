const { Client } = require("coinbase-commerce-node");

const initCoinbase = () => {
  const apiKey = process.env.COINBASE_API_KEY;

  if (!apiKey) {
    throw new Error("❌ Missing Coinbase API Key in .env");
  }

  Client.init(apiKey);
  console.log("✅ Coinbase client initialized");
};

module.exports = { initCoinbase };
