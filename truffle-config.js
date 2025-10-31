module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",     // Localhost (default: none)
      port: 8545,            // Standard Ganache GUI port
      network_id: 1337,      // Must match Ganache network ID
      gas: 6721975,
      gasPrice: 20000000000,
    },
  },

  // Ensure artifacts go where frontend can find them
  contracts_build_directory: "./build/contracts",

  mocha: {
    // timeout: 100000
  },

  compilers: {
    solc: {
      version: "0.8.20",      // Use this exact version of Solidity
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
      },
    },
  },
};
