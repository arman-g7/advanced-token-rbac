// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title AdvancedToken
/// @notice ERC20 token with role-based minting, pausable transfers, capped supply, burn support, and optional transfer fees.
contract AdvancedToken is ERC20, ERC20Burnable, ERC20Pausable, AccessControl, ReentrancyGuard {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    uint8 private immutable _customDecimals;
    uint256 private immutable _cap;

    bool public feeEnabled;
    uint256 public feePercent; // Basis points. 100 = 1%, 1000 = 10%.
    address public feeCollector;

    mapping(address => bool) public isExcludedFromFee;

    event FeeEnabled(bool enabled);
    event FeePercentUpdated(uint256 oldFee, uint256 newFee);
    event FeeCollectorUpdated(address indexed oldCollector, address indexed newCollector);
    event FeeExclusionUpdated(address indexed account, bool excluded);

    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_,
        uint256 cap_,
        address admin_
    ) ERC20(name_, symbol_) {
        require(admin_ != address(0), "AdvancedToken: invalid admin");
        require(cap_ > 0, "AdvancedToken: invalid cap");

        _customDecimals = decimals_;
        _cap = cap_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin_);
        _grantRole(MINTER_ROLE, admin_);
        _grantRole(PAUSER_ROLE, admin_);

        feeCollector = admin_;
        feePercent = 100; // Default 1% fee, disabled until feeEnabled is true.
        isExcludedFromFee[admin_] = true;
    }

    function decimals() public view override returns (uint8) {
        return _customDecimals;
    }

    function cap() external view returns (uint256) {
        return _cap;
    }

    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) nonReentrant {
        require(totalSupply() + amount <= _cap, "AdvancedToken: cap exceeded");
        _mint(to, amount);
    }

    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    function setFeeEnabled(bool enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        feeEnabled = enabled;
        emit FeeEnabled(enabled);
    }

    function setFeePercent(uint256 newFeePercent) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newFeePercent <= 1000, "AdvancedToken: max fee is 10%");

        uint256 oldFeePercent = feePercent;
        feePercent = newFeePercent;

        emit FeePercentUpdated(oldFeePercent, newFeePercent);
    }

    function setFeeCollector(address newFeeCollector) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newFeeCollector != address(0), "AdvancedToken: invalid collector");

        address oldFeeCollector = feeCollector;
        feeCollector = newFeeCollector;

        emit FeeCollectorUpdated(oldFeeCollector, newFeeCollector);
    }

    function setFeeExclusion(address account, bool excluded) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(account != address(0), "AdvancedToken: invalid account");

        isExcludedFromFee[account] = excluded;
        emit FeeExclusionUpdated(account, excluded);
    }

    function _update(address from, address to, uint256 amount) internal override(ERC20, ERC20Pausable) {
        if (
            feeEnabled &&
            from != address(0) &&
            to != address(0) &&
            !isExcludedFromFee[from] &&
            !isExcludedFromFee[to]
        ) {
            uint256 fee = (amount * feePercent) / 10_000;
            uint256 netAmount = amount - fee;

            if (fee > 0) {
                super._update(from, feeCollector, fee);
            }

            super._update(from, to, netAmount);
            return;
        }

        super._update(from, to, amount);
    }
}
