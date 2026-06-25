# Advanced Token RBAC

Advanced Token RBAC is a production-style ERC20 smart contract project built with Solidity, OpenZeppelin, and Hardhat. It demonstrates a modular token architecture with role-based permissions, capped supply, pausable transfers, burn support, and an optional basis-point transfer fee system.

## Features

- ERC20 token implementation
- Role-Based Access Control using OpenZeppelin `AccessControl`
- `MINTER_ROLE` for controlled token minting
- `PAUSER_ROLE` for emergency transfer pause/unpause
- Immutable maximum supply cap
- Burnable token support
- Optional transfer fee mechanism
- Fee collector wallet configuration
- Fee exclusion list
- Hardhat test suite
- Gas reporting and coverage support

## Tech Stack

- Solidity `0.8.24`
- OpenZeppelin Contracts `5.x`
- Hardhat
- Ethers.js v6
- Chai
- Solidity Coverage
- Hardhat Gas Reporter

## Project Structure

```text
advanced-token-rbac/
├── contracts/
│   └── AdvancedToken.sol
├── scripts/
│   └── deploy.js
├── test/
│   └── AdvancedToken.test.js
├── .env.example
├── .gitignore
├── hardhat.config.js
├── package.json
└── README.md
```

## Installation

```bash
git clone https://github.com/YOUR_USERNAME/advanced-token-rbac.git
cd advanced-token-rbac
npm install
```

## Compile

```bash
npm run compile
```

## Run Tests

```bash
npm test
```

## Gas Report

```bash
npm run test:gas
```

## Coverage

```bash
npm run coverage
```

## Local Deployment

```bash
npm run deploy
```

## Sepolia Deployment

Create a `.env` file based on `.env.example`, then run:

```bash
npm run deploy:sepolia
```

## Contract Constructor

```solidity
constructor(
    string memory name_,
    string memory symbol_,
    uint8 decimals_,
    uint256 cap_,
    address admin_
)
```

## Roles

| Role | Permission |
|---|---|
| `DEFAULT_ADMIN_ROLE` | Grant/revoke roles and configure fee settings |
| `MINTER_ROLE` | Mint new tokens within the supply cap |
| `PAUSER_ROLE` | Pause and unpause token transfers |

## Security Notes

This repository is designed as a developer portfolio project. Before using this contract in production or on mainnet, the code should go through a complete security review and independent audit.

## License

MIT
